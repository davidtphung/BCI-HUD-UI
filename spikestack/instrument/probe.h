/* One marker pulse per replay bin. The caller owns all memory and clocks. */
#ifndef SPIKESTACK_PROBE_H
#define SPIKESTACK_PROBE_H
#include "../firmware/stream.h"
#include <stdatomic.h>

enum { PROBE_BYTES = SS_CHANNELS * SS_BIN * 2, PROBE_BINS = 48 };

typedef struct {
    void *context;
    bool (*read)(void *context, uint64_t *ticks);
    void (*marker)(void *context, bool high);
} probe_hooks;

typedef struct {
    uint64_t start, end, digest;
    uint32_t events;
} probe_result;

/* Same synthetic, nonclinical fixture as firmware/profile.c. Preload outside
 * the marker window. The caller may instead replay these bytes from flash. */
static inline void probe_fill(uint8_t *dst, unsigned bin) {
    for (unsigned i = 0; i < SS_BIN; ++i) {
        for (unsigned c = 0; c < SS_CHANNELS; ++c) {
            int sample = (int)((i * 13 + c * 7) % 11) - 5;
            if (i == 31 + (c * 37) % 240 && (c + bin) % 2 == 0) sample -= 120;
            *dst++ = (uint8_t)sample;
            *dst++ = (uint8_t)((uint16_t)sample >> 8);
        }
    }
}

static inline bool probe_run(ss_stream *s, const uint8_t *input, size_t size,
                             const probe_hooks *hooks, probe_result *out) {
    if (!s || s->channels != SS_CHANNELS || s->threshold != 50 || s->used ||
        !input || size != PROBE_BYTES || !out ||
        (hooks && (!hooks->read || !hooks->marker))) return false;
    probe_result r = {0};
    bool ok = true;
    if (hooks) {
        hooks->marker(hooks->context, true);
        ok = hooks->read(hooks->context, &r.start);
    }
    atomic_signal_fence(memory_order_seq_cst);
    for (unsigned i = 0; ok && i < SS_BIN; ++i) {
        if (ss_feed(s, input + i * 2 * SS_CHANNELS, 2 * SS_CHANNELS) != SS_OK) {
            ok = false;
            break;
        }
        ss_event e;
        while (ss_pop(s, &e)) {
            ++r.events;
            r.digest = r.digest * 31 + e.sample * 1024 + e.channel;
            for (int j = 0; j < 3; ++j)
                r.digest = r.digest * 31 + (uint16_t)e.a[j] * 256u + (uint8_t)e.t[j];
        }
    }
    atomic_signal_fence(memory_order_seq_cst);
    if (hooks) {
        if (ok) ok = hooks->read(hooks->context, &r.end);
        hooks->marker(hooks->context, false);
    }
    if (!ok || r.events != SS_CHANNELS / 2) return false;
    *out = r;
    return true;
}
#endif
