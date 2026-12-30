#include "stream.h"
#include <assert.h>
#include <stdio.h>

static ss_stream s;
static uint8_t le[2 * SS_CHANNELS];

static void test_adc(void) {
    assert(!ss_init(NULL, 1, 1));
    assert(!ss_init(&s, 0, 1));
    assert(!ss_init(&s, 1025, 1));
    assert(!ss_init(&s, 1, 0));
    assert(!ss_init(&s, 1, 1024));
    assert(ss_init(&s, 1, 1023));
    assert(ss_feed(&s, NULL, 2) == SS_INVALID);
    assert(ss_feed(&s, le, 1) == SS_INVALID);
    assert(ss_feed(&s, le, 3) == SS_INVALID);
    for (int32_t i = -32768; i <= 32767; ++i) {
        le[0] = (uint8_t)i;
        le[1] = (uint8_t)((uint16_t)i >> 8);
        assert(ss_adc(le) == i);
        assert(ss_feed(&s, le, 2) == ((i < -512 || i > 511) ? SS_INVALID : SS_OK));
    }
    assert(s.next == 1024);
    s.next = UINT64_MAX;
    assert(ss_feed(&s, le, 2) == SS_EXHAUSTED);
    assert(s.next == UINT64_MAX);
}

static void test_dc(void) {
    ss_channel c = {0};
    for (uint64_t i = 0; i < 10000; ++i) {
        ss_filter(&c, i, -512);
        assert(ss_at(&c, i) == 0);
    }
    ss_filter(&c, 10000, 511);
    assert(ss_at(&c, 10000) == 1023);
    for (uint64_t i = 10001; i < 11000; ++i) ss_filter(&c, i, 511);
    assert(ss_at(&c, 10999) == 0);
    ss_filter(&c, 11000, -512);
    assert(ss_at(&c, 11000) == -1023);
}

/* Inject directly into the filtered ring to distinguish tie and blanking
 * semantics from the intentional effects of the high-pass filter. */
static void test_extrema(void) {
    ss_channel c = {.last = UINT64_MAX};
    ss_event e;
    c.wave[0] = 5;
    c.wave[8] = -40;
    c.wave[9] = -40;
    c.wave[12] = 14;
    c.wave[13] = 14;
    assert(!ss_detect(&c, 19, 7, 40, &e));
    assert(!ss_detect(&c, 20, 7, 41, &e));
    assert(ss_detect(&c, 20, 7, 40, &e));
    assert(e.channel == 7 && e.sample == 8);
    assert(e.a[0] == 5 && e.a[1] == -40 && e.a[2] == 14);
    assert(e.t[0] == -8 && e.t[1] == 0 && e.t[2] == 4);
    c.last = UINT64_MAX;
    assert(!ss_detect(&c, 21, 7, 40, &e));
    c.last = 8;
    memset(c.wave, 0, sizeof(c.wave));
    c.wave[31] = -50;
    assert(!ss_detect(&c, 31 + SS_POST, 7, 40, &e));
    c.wave[31] = 0;
    c.wave[0] = -50;
    c.wave[12] = 15;
    assert(ss_detect(&c, 32 + SS_POST, 7, 40, &e));
    assert(e.t[0] == -1 && e.t[2] == SS_POST);
    assert(ss_detect(&c, (UINT64_C(1) << 32) + SS_POST, 7, 40, &e));
    assert(e.sample == (UINT64_C(1) << 32));
}

static void test_burst(void) {
    ss_event e;
    assert(ss_init(&s, SS_CHANNELS, 100));
    memset(le, 0, sizeof(le));
    le[sizeof(le) - 1] = 2;          /* +512 in last lane */
    assert(ss_feed(&s, le, sizeof(le)) == SS_INVALID);
    assert(s.next == 0 && s.used == 0);
    for (unsigned i = 0; i < SS_BIN + SS_POST; ++i) {
        assert(!s.used);
        for (unsigned j = 0; j < SS_CHANNELS; ++j) {
            le[2*j] = 0;
            le[2*j + 1] = (i == SS_BIN - 1) ? 255 : 0;
        }
        assert(ss_feed(&s, le, sizeof(le)) == SS_OK);
    }
    assert(s.used == SS_CHANNELS && s.next == SS_BIN + SS_POST);
    assert(ss_feed(&s, le, sizeof(le)) == SS_BACKPRESSURE);
    assert(s.next == SS_BIN + SS_POST && s.used == SS_CHANNELS);
    for (unsigned j = 0; j < SS_CHANNELS; ++j) {
        assert(ss_pop(&s, &e));
        assert(e.channel == j && e.sample == SS_BIN - 1 && e.a[1] == -256);
        assert(e.sample / SS_BIN == 0 && (s.next - 1) / SS_BIN == 1);
        if (!j) assert(ss_feed(&s, le, sizeof(le)) == SS_BACKPRESSURE);
    }
    assert(!ss_pop(&s, &e));
    assert(ss_feed(&s, le, sizeof(le)) == SS_OK);
    assert(s.next == SS_BIN + SS_POST + 1);
}

int main(void) {
    test_adc();
    test_dc();
    test_extrema();
    test_burst();
    puts("PASS ADC domain, Q8 steps, ties, 64-bit clock, 1024-lane burst and retry");
    return 0;
}
