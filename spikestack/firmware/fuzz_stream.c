/* Deterministic stream/property fuzzer, also run by the sanitizer target. */
#include "stream.h"
#include <assert.h>
#include <stdio.h>

static uint32_t rng = UINT32_C(0x14eb4b7);
static uint32_t draw(void) {
    rng ^= rng << 13;
    rng ^= rng >> 17;
    rng ^= rng << 5;
    return rng;
}

int main(void) {
    static ss_stream s;
    static uint8_t raw[2 * SS_CHANNELS];
    uint64_t prev[SS_CHANNELS] = {0};
    uint32_t events = 0, rejected = 0;
    for (int trial = 0; trial < 64; ++trial) {
        const unsigned count = trial ? draw() % 64 + 1 : SS_CHANNELS;
        const unsigned threshold = (trial % 2) ? 1 : 1 + draw() % 1023;
        assert(ss_init(&s, count, threshold));
        memset(prev, 0, sizeof(prev));
        for (unsigned i = 0; i < 1024; ++i) {
            for (unsigned c = 0; c < count; ++c) {
                uint16_t adc = (uint16_t)((int)(draw() % 1024) - 512);
                raw[2*c] = (uint8_t)adc;
                raw[2*c+1] = (uint8_t)(adc >> 8);
            }
            size_t len = 2 * count;
            switch (draw() % 17) {
                case 1: len = draw() % len; break;
                case 2: raw[2*(draw() % count)+1] = 128; break;
                case 3: len = SIZE_MAX; break;
                default: break;
            }
            uint64_t n = s.next;
            ss_status rc = ss_feed(&s, raw, len);
            if (rc == SS_INVALID) {
                ++rejected;
                assert(s.next == n && !s.used);
                continue;
            }
            assert(rc == SS_OK && s.next == n + 1 && s.used <= count);
            ss_event e;
            int previous_lane = -1;
            while (ss_pop(&s, &e)) {
                ++events;
                assert(e.sample >= SS_PRE && e.sample + SS_POST == n);
                assert(e.channel < count && e.channel > previous_lane);
                previous_lane = e.channel;
                assert(!prev[e.channel] || e.sample - prev[e.channel] >= SS_BLANK);
                prev[e.channel] = e.sample;
                assert(e.t[0] >= -SS_PRE && e.t[0] < 0 && !e.t[1]);
                assert(e.t[2] > 0 && e.t[2] <= SS_POST);
                assert(e.a[1] <= -(int)threshold && e.a[1] < e.a[0]);
                for (unsigned j = 0; j < 3; ++j) {
                    int16_t x = e.a[j];
                    assert(x >= -1023 && x <= 1023);
                    assert(ss_at(&s.state[e.channel], e.sample + e.t[j]) == x);
                }
            }
        }
    }
    assert(events > 1000 && rejected > 1000);
    printf("PASS seed 0x14eb4b7, 65536 frames, %u events, %u malformed frames rejected\n",
           (unsigned)events, (unsigned)rejected);
    return 0;
}
