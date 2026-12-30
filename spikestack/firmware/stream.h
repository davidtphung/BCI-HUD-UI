/* SpikeStack simulated acquisition front end. No allocation, floating point or OS.
 * Single-owner state. Call ss_feed on each completed DMA frame and drain the
 * event ring from the same context before accepting another frame.
 */
#ifndef SPIKESTACK_STREAM_H
#define SPIKESTACK_STREAM_H
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>

enum {
    SS_CHANNELS = 1024, SS_RATE = 20000, SS_BIN = 300, SS_DMA = 8,
    SS_HISTORY = 32, SS_PRE = 8, SS_POST = 12, SS_BLANK = 24
};
_Static_assert((SS_HISTORY & (SS_HISTORY - 1)) == 0, "power of two ring");
_Static_assert(SS_HISTORY > SS_PRE + SS_POST && SS_POST >= SS_PRE, "history");
_Static_assert(SS_RATE * 15 == SS_BIN * 1000, "15 ms bin");

typedef struct {
    uint64_t sample;                 /* trough index, not emission time */
    uint16_t channel;
    int16_t a[3];                    /* high-pass counts */
    int8_t t[3];                     /* sample offsets relative to trough */
} ss_event;

typedef struct {
    uint64_t last;
    int32_t baseline;
    int16_t wave[SS_HISTORY];
} ss_channel;

typedef struct {
    uint64_t next;
    unsigned channels, threshold, head, used;
    ss_channel state[SS_CHANNELS];
    ss_event queue[SS_CHANNELS];
} ss_stream;

typedef enum { SS_OK, SS_INVALID, SS_BACKPRESSURE, SS_EXHAUSTED } ss_status;

static inline bool ss_init(ss_stream *s, unsigned channels, unsigned threshold) {
    if (!s || !channels || channels > SS_CHANNELS || !threshold || threshold > 1023)
        return false;
    memset(s, 0, sizeof(*s));
    s->channels = channels;
    s->threshold = threshold;
    for (unsigned c = 0; c < channels; ++c)
        s->state[c].last = UINT64_MAX;
    return true;
}

static inline int32_t ss_adc(const uint8_t *p) {
    const int32_t code = p[0] + 256L * p[1];
    return code < 32768 ? code : code - 65536;
}

/* Baseline in Q8, alpha=1/16. Residual uses the previous estimate.
 * Input [-512,511] bounds every Q8 difference within [-261888,261888].
 * Division deliberately uses C11 truncation toward zero for either sign.
 */
static inline void ss_filter(ss_channel *c, uint64_t n, int32_t x) {
    if (n == 0) c->baseline = x * 256;
    int32_t delta = x * 256 - c->baseline;
    c->baseline += delta / 16;
    c->wave[n & (SS_HISTORY - 1)] =
        (int16_t)((delta + (delta < 0 ? -128 : 128)) / 256);
}

static inline int16_t ss_at(const ss_channel *c, uint64_t i) {
    return c->wave[i & (SS_HISTORY - 1)];
}

/* Use only a complete window. Tied minima choose the earlier sample.
 * Tied flank maxima choose the closest sample to the trough.
 */
static inline bool ss_detect(ss_channel *c, uint64_t n, unsigned id,
                             unsigned threshold, ss_event *e) {
    if (n < SS_PRE + SS_POST) return false;
    const uint64_t i = n - SS_POST;
    const int16_t low = ss_at(c, i);
    if (low > -(int)threshold || (c->last != UINT64_MAX && i - c->last < SS_BLANK))
        return false;
    for (unsigned k = 1; k <= SS_PRE; ++k)
        if (ss_at(c, i - k) <= low || ss_at(c, i + k) < low) return false;

    int before = -1, after = 1;
    for (int k = 2; k <= SS_PRE; ++k)
        if (ss_at(c, i - k) > ss_at(c, i + before)) before = -k;
    for (int k = 2; k <= SS_POST; ++k)
        if (ss_at(c, i + k) > ss_at(c, i + after)) after = k;
    *e = (ss_event){
        .sample = i, .channel = (uint16_t)id,
        .a = {ss_at(c, i + before), low, ss_at(c, i + after)},
        .t = {(int8_t)before, 0, (int8_t)after}
    };
    c->last = i;
    return true;
}

static inline bool ss_pop(ss_stream *s, ss_event *e) {
    if (!s->used) return false;
    *e = s->queue[s->head];
    s->head = (s->head + 1) % SS_CHANNELS;
    --s->used;
    return true;
}

/* Reserve enough slots for the worst case before advancing the clock.
 * Every rejected frame can be retried without duplicating partial events.
 */
static inline ss_status ss_feed(ss_stream *s, const uint8_t *le, size_t size) {
    if (!s || !le || !s->channels || s->channels > SS_CHANNELS ||
        size != 2 * s->channels) return SS_INVALID;
    if (s->next == UINT64_MAX) return SS_EXHAUSTED;
    if (s->used > SS_CHANNELS - s->channels) return SS_BACKPRESSURE;
    for (unsigned i = 0; i < s->channels; ++i) {
        const int32_t x = ss_adc(le + 2*i);
        if (x < -512 || x > 511) return SS_INVALID;
    }
    for (unsigned i = 0; i < s->channels; ++i) {
        ss_channel *c = &s->state[i];
        ss_filter(c, s->next, ss_adc(le + 2*i));
        unsigned slot = (s->head + s->used) % SS_CHANNELS;
        if (ss_detect(c, s->next, i, s->threshold, &s->queue[slot])) ++s->used;
    }
    ++s->next;
    return SS_OK;
}
#endif
