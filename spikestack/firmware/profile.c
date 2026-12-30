/* SIMULATED input, MEASURED host latency and optional x86 reference ticks.
 * The memory-only playback fixture and timing arrays are host-only.
 */
#define _POSIX_C_SOURCE 200809L
#include "stream.h"
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#if defined(__x86_64__) && defined(__SSE2__)
#include <x86intrin.h>
#define SS_TSC 1
#else
#define SS_TSC 0
#endif

enum { TRIALS = 32, STAGES = 5 };
static ss_stream split, fused;
static uint8_t input[SS_BIN][SS_CHANNELS*2];
static int16_t frame[SS_CHANNELS];
typedef struct { uint64_t ns, ticks; } mark;
static mark results[STAGES][TRIALS];

static mark stamp(void) {
    struct timespec tp;
    if (clock_gettime(CLOCK_MONOTONIC, &tp)) exit(EXIT_FAILURE);
    uint64_t tsc = 0;
#if SS_TSC
    _mm_lfence();
    tsc = __rdtsc();
    _mm_lfence();
#endif
    return (mark){(uint64_t)tp.tv_sec * 1000000000 + tp.tv_nsec, tsc};
}

static void add(int stage, int trial, mark a, mark b) {
    results[stage][trial].ns += b.ns - a.ns;
    results[stage][trial].ticks += b.ticks - a.ticks;
}

/* Include every emitted field in a witness so that dropped work is visible. */
static unsigned drain(ss_stream *s, uint64_t *digest) {
    ss_event e;
    unsigned count = 0;
    while (ss_pop(s, &e)) {
        ++count;
        *digest = *digest * 31 + e.sample * 1024 + e.channel;
        for (int j = 0; j < 3; ++j)
            *digest = *digest * 31 + (uint16_t)e.a[j] * 256u + (uint8_t)e.t[j];
    }
    return count;
}

static void profile(int trial) {
    const size_t stride = sizeof input[0];
    for (unsigned i = 0; i < SS_BIN; ++i) {
        for (unsigned c = 0; c < SS_CHANNELS; ++c) {
            int sample = (int)((i * 13 + c * 7) % 11) - 5;
            if (i == 31 + (c * 37) % 240 && (c + trial) % 2 == 0) sample -= 120;
            input[i][2*c] = (uint8_t)sample;
            input[i][2*c+1] = (uint8_t)((uint16_t)sample >> 8);
        }
    }
    uint64_t first = 0, second = 0;
    unsigned count = 0;
    for (unsigned i = 0; i < SS_BIN; ++i) {
        mark a = stamp();
        for (unsigned c = 0; c < SS_CHANNELS; ++c) {
            int32_t x = ss_adc(input[i] + 2*c);
            if (x < -512 || x > 511) exit(EXIT_FAILURE);
            frame[c] = (int16_t)x;
        }
        mark b = stamp();
        for (unsigned c = 0; c < SS_CHANNELS; ++c)
            ss_filter(&split.state[c], split.next, frame[c]);
        mark d = stamp();
        for (unsigned c = 0; c < SS_CHANNELS; ++c) {
            unsigned pos = (split.head + split.used) % SS_CHANNELS;
            if (ss_detect(&split.state[c], split.next, c, split.threshold,
                          &split.queue[pos])) ++split.used;
        }
        ++split.next;
        mark e = stamp();
        count += drain(&split, &first);
        mark f = stamp();
        add(0, trial, a, b);
        add(1, trial, b, d);
        add(2, trial, d, e);
        add(3, trial, e, f);
    }
    mark start = stamp();
    for (unsigned i = 0; i < SS_BIN; ++i) {
        if (ss_feed(&fused, input[i], stride) != SS_OK) exit(EXIT_FAILURE);
        drain(&fused, &second);
    }
    add(4, trial, start, stamp());
    if (count != SS_CHANNELS/2 || first != second) exit(EXIT_FAILURE);
}

static int compare(const void *a, const void *b) {
    const uint64_t x = *(const uint64_t *)a;
    const uint64_t y = *(const uint64_t *)b;
    return (x > y) - (x < y);
}

int main(void) {
    if (!ss_init(&split, SS_CHANNELS, 50) || !ss_init(&fused, SS_CHANNELS, 50))
        return EXIT_FAILURE;
    profile(0);                            /* untimed warm-up block */
    memset(results, 0, sizeof results);
    for (int i = 0; i < TRIALS; ++i) profile(i);
    printf("{\"scope\":\"MEASURED host on SIMULATED input\","
           "\"channels\":%u,\"scans_per_bin\":%u,\"bins\":%u,"
           "\"events_per_bin\":%u,\n", SS_CHANNELS, SS_BIN, TRIALS, SS_CHANNELS/2);
    printf(" \"bytes\":{\"stream\":%zu,\"lane\":%zu,\"event\":%zu,"
           "\"dma\":%zu},\n \"elapsed\":{\n",
           sizeof fused, sizeof(ss_channel), sizeof(ss_event),
           (size_t)2*SS_DMA*SS_CHANNELS*2);
    const char *name[] = {"validate_decode", "highpass", "detect_enqueue",
                          "drain_checksum", "fused_total"};
    for (int j = 0; j < STAGES; ++j) {
        uint64_t ns[TRIALS], ticks[TRIALS];
        for (int i = 0; i < TRIALS; ++i) {
            ns[i] = results[j][i].ns;
            ticks[i] = results[j][i].ticks;
        }
        qsort(ns, TRIALS, sizeof *ns, compare);
        qsort(ticks, TRIALS, sizeof *ticks, compare);
        printf(" \"%s\":{\"p50_us\":%.3f,\"p95_us\":%.3f,\"max_us\":%.3f,"
               "\"p50_reference_ticks_per_sample\":", name[j],
               ns[15]/1000.0, ns[30]/1000.0, ns[31]/1000.0);
        if (SS_TSC) printf("%.4f", ticks[15]/(double)(SS_CHANNELS * SS_BIN));
        else printf("null");
        printf("}%s\n", j + 1 == STAGES ? "" : ",");
    }
    puts(" }}");
    return 0;
}
