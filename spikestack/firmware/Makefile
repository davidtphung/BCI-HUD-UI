CC ?= cc
CFLAGS ?= -O2
WARN = -std=c11 -Wall -Wextra -Werror -pedantic
PROGRAMS = extract test_stream fuzz_stream profile
.PHONY: all test fuzz sanitize bench clean
all: extract

$(PROGRAMS): %: %.c stream.h
	$(CC) $(WARN) $(CFLAGS) $< -o $@

test: extract test_stream fuzz_stream
	./test_stream
	./fuzz_stream
	python3 -IB test_cli.py

fuzz: fuzz_stream
	./fuzz_stream

%_san: %.c stream.h
	$(CC) $(WARN) -O1 -g -fno-omit-frame-pointer -no-pie -fsanitize=address,undefined -fno-sanitize-recover=all $< -o $@

sanitize: test_stream_san fuzz_stream_san extract_san
	./test_stream_san
	./fuzz_stream_san
	python3 -IB test_cli.py ./extract_san

bench: profile
	./profile

clean:
	rm -f $(PROGRAMS) test_stream_san fuzz_stream_san extract_san
