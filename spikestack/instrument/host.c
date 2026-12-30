#define _POSIX_C_SOURCE 200809L
#include "probe.h"
#include <inttypes.h>
#include <stdio.h>
#include <time.h>

static ss_stream stream;
static uint8_t input[PROBE_BYTES];
static probe_result rows[PROBE_BINS];

static bool monotonic(void *ctx, uint64_t *ns) {
    struct timespec ts;
    if (!*(bool *)ctx || clock_gettime(CLOCK_MONOTONIC, &ts)) return false;
    *ns = (uint64_t)ts.tv_sec * 1000000000u + ts.tv_nsec;
    return true;
}

static void marker(void *ctx, bool high) { *(bool *)ctx = high; }

int main(void) {
    bool active = false;
    probe_hooks hooks = {&active, monotonic, marker};
    probe_result warm;
    probe_fill(input, 0);
    if (!ss_init(&stream, SS_CHANNELS, 50) ||
        !probe_run(&stream, input, sizeof input, NULL, &warm)) return 1;
    for (unsigned i = 0; i < PROBE_BINS; ++i) {
        probe_fill(input, i);
        if (!probe_run(&stream, input, sizeof input, &hooks, &rows[i]) || active)
            return 1;
    }
    printf("%zu,%zu,%zu\n", sizeof stream, sizeof input, sizeof rows);
    for (unsigned i = 0; i < PROBE_BINS; ++i) {
        const probe_result r = rows[i];
        if (r.end <= r.start) return 1;
        printf("%" PRIu64 ",%" PRIu32 ",%016" PRIx64 "\n",
               r.end - r.start, r.events, r.digest);
    }
    return fflush(stdout) ? 1 : 0;
}
