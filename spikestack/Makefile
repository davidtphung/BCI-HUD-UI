PYTHON ?= python3
export PYTHONDONTWRITEBYTECODE = 1
export OPENBLAS_NUM_THREADS = 1
export OMP_NUM_THREADS = 1

.PHONY: demo test sanitize profile benchmark browser video record public-test public-benchmark lab-test

demo: benchmark
	$(PYTHON) -IB viewer/build.py

benchmark:
	$(MAKE) -C firmware all
	$(PYTHON) -B benchmark.py --out build/synthetic.json

test:
	$(MAKE) -C firmware test
	$(PYTHON) -B -m unittest -v test_pipeline
	$(PYTHON) -IB watch/test_review.py
	$(PYTHON) -IB watch/test_cycle.py

sanitize:
	$(MAKE) -C firmware sanitize

profile:
	$(MAKE) -C firmware bench

lab-test:
	$(MAKE) -C instrument test
	node wireless/check.js
	$(PYTHON) -IB studies/test_study.py
	$(PYTHON) -IB extension/test_evaluate.py
	$(PYTHON) -IB calibration/test_challenge.py
	$(PYTHON) -IB watch/test_pulse.py

browser: build/SpikeStack.html
	$(PYTHON) -IB viewer/check.py
	$(PYTHON) -IB viewer/check_lab.py

video: build/SpikeStack.html
	$(PYTHON) -IB viewer/record_demo.py

build/SpikeStack.html:
	$(MAKE) demo

record: build/session.npz
	$(MAKE) -C firmware all
	@test -e build/record || $(PYTHON) -IB record/export.py $< build/record
	$(PYTHON) -IB record/export.py --check $< build/record
	$(PYTHON) -IB record/test_export.py -v

build/session.npz:
	$(MAKE) benchmark

public-test:
	$(PYTHON) -IB public/test_maze.py
	$(PYTHON) -IB public/test_benchmark.py

public-benchmark:
	mkdir -p build
	$(PYTHON) -B -m public.benchmark --out build/maze.json
