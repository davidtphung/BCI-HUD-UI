#include "stream.h"
#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>

static ss_stream stream;
static uint8_t dma[2][SS_DMA * SS_CHANNELS * 2];

static unsigned parse(const char *p) {
    unsigned n = 0;
    for (; *p; ++p) {
        if (*p < '0' || *p > '9') return 0;
        n = n * 10 + (unsigned)(*p - '0');
        if (n > SS_CHANNELS) return 0;
    }
    return n;
}

int main(int argc, char **argv) {
    if (argc != 3 || !ss_init(&stream, parse(argv[1]), parse(argv[2]))) {
        fputs("usage: extract CHANNELS(1..1024) THRESHOLD(1..1023)\n", stderr);
        return EXIT_FAILURE;
    }
    const size_t stride = 2 * stream.channels;
    if (puts("sample,channel,a0,a1,a2,t0,t1,t2") == EOF) return EXIT_FAILURE;
    for (unsigned side = 0;; side ^= 1u) {
        size_t size = fread(dma[side], 1, SS_DMA * stride, stdin);
        if (ferror(stdin) || size % stride) {
            fputs("Unreadable or truncated ADC frame\n", stderr);
            return EXIT_FAILURE;
        }
        if (!size) break;
        for (size_t pos = 0; pos < size; pos += stride) {
            if (ss_feed(&stream, dma[side] + pos, stride) != SS_OK) {
                fprintf(stderr, "Rejected ADC frame %" PRIu64 "\n", stream.next);
                return EXIT_FAILURE;
            }
            ss_event e;
            while (ss_pop(&stream, &e)) {
                if (printf("%" PRIu64 ",%u,%d,%d,%d,%d,%d,%d\n", e.sample,
                           (unsigned)e.channel, e.a[0], e.a[1], e.a[2],
                           e.t[0], e.t[1], e.t[2]) < 0) return EXIT_FAILURE;
            }
        }
    }
    return fflush(stdout) ? EXIT_FAILURE : EXIT_SUCCESS;
}
