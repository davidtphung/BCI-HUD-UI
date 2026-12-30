#include "probe.h"
#include <assert.h>
#include <stdio.h>

static uint8_t input[PROBE_BYTES];
static ss_stream stream;
typedef struct { bool high; unsigned edges, reads, fail; } io;
static void gate(void *ctx, bool high) {
    io *port = ctx;
    assert(high != port->high);
    ++port->edges;
    port->high = high;
}
static bool counter(void *ctx, uint64_t *v) {
    io *port = ctx;
    assert(port->high);
    *v = port->reads == 0 ? UINT32_MAX - 4 : 10;
    return ++port->reads != port->fail;
}
int main(void) {
    for (unsigned fail = 0; fail <= 3; ++fail) {
        io port = {.fail = fail};
        probe_hooks h = {&port, counter, gate};
        probe_result r = {.digest = 7};
        assert(ss_init(&stream, SS_CHANNELS, 50));
        probe_fill(input, 0);
        assert(!probe_run(&stream, input, sizeof input - 1, &h, &r));
        assert(!port.edges);
        if (fail == 3) input[1] = 64;   /* out-of-range sample */
        assert(probe_run(&stream, input, sizeof input, &h, &r) == !fail);
        assert(!port.high && port.edges == 2);
        if (fail) assert(r.digest == 7);
        else {
            assert(r.events == 512 && port.reads == 2);
            assert((uint32_t)(r.end - r.start) == 15);
        }
    }
    puts("PASS marker order, short input, invalid ADC, failed start/end counter, wrap");
}
