CC ?= cc
PYTHON ?= python3
CFLAGS ?= -O2
WARN = -std=c11 -Wall -Wextra -Werror -pedantic
.PHONY: test run clean

host test_probe: %: %.c probe.h ../firmware/stream.h
	$(CC) $(CFLAGS) $(WARN) $< -o $@

run: host
	$(PYTHON) -IB analyze.py host

test: test_probe host
	./test_probe
	$(PYTHON) -IB test_instrument.py

clean:
	rm -f host test_probe
