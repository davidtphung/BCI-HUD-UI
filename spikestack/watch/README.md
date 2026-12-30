# Weekly metadata review

Run from the SpikeStack directory. Python 3.11+ is sufficient. The first command prints a dry plan without creating state. The tests use an in-memory HTTP stub.

~~~sh
python3 -IB watch/review.py
python3 -IB watch/test_review.py
~~~

For an authorized online check, choose one private owner-only directory outside the checkout. Reuse that directory on future calls. Run from the weekly controller or invoke the command once each week.

~~~sh
python3 -IB watch/review.py --store "$HOME/.local/state/spikestack" --online
~~~

The [registry](../docs/sources.json) records exact research inputs. Six hardcoded, public GitHub repositories are eligible for HEAD comparison. The request asks for a commit identifier only. The client sends no API token, follows no redirects, performs at most six requests with one second between responses and subsequent requests, and stops on a malformed response, HTTP error, low remaining request allowance or Retry-After. It never fetches weights, study assets or participant information.

A changed HEAD creates a **review lead**. It can result from an unrelated commit, including a documentation change in the same repository. It does not show a release, change to a particular file or gain in model performance. A matching HEAD gives no assurance about data hosted elsewhere. The script does not evaluate papers, approve a new pin, change a schema, schedule itself or publish anything.

## Receipt and recovery

The first online invocation exclusively reserves a JSON file per UTC ISO week before making any requests. It records observed commit IDs, timestamps and statuses. Its SHA-256 checks ordinary corruption. Preserve an independent copy to guard against replacement. Repeated invocations inspect the existing file. The stdout envelope reports `reused` and `requests_this_run` separately from the original receipt's `requests` total. A reused result is historical evidence.

- `DRY_RUN` lists planned checks. It provides no freshness claim.
- `CHECKED` means each requested repository returned a commit ID. Inspect the `review` array for differences.
- `HALTED` returns a nonzero status. Inspect the reason and skipped rows. A partial file, failed integrity check or changed registry also fails closed. Preserve the file and investigate before the next week. Do not evade the request cap with a new store.

For each lead, inspect the actual diff, license and data-access conditions. Keep the original baseline frozen. Evaluate an approved candidate on held-out trials with identical seeds and the same resource accounting. Record regressions, abstentions and the human decision before changing any pin.

## Weekly regression controller

Run on Linux with a C11 compiler accessible as `cc` in `/usr/bin` or `/bin`, Python 3.11+ and NumPy in the chosen interpreter. Use one dedicated owner-only private directory for the live worker. The UTC-week metadata file from a preceding `review.py` check can reside in that same directory. Keep offline rehearsals in a separate temporary directory.

~~~sh
python3 -IB watch/test_cycle.py
python3 -IB watch/cycle.py --store "$HOME/.local/state/spikestack" --online --weeks 4
~~~

The second command runs in the foreground. Its first cycle starts immediately. It holds an exclusive Linux directory lock. Each subsequent cycle waits seven days from the last finish, including after a restart. The budget of 1–4 includes previous cycles in this directory. The default is one. It needs a running machine. To stop between cycles, create `STOP` inside the store. Waiting polls it within 30 seconds. Allow a running cycle to finish. Inspect the last receipt and remaining budget before resuming.

1. Pin the reviewed input files and normalized benchmark to the witness in `cycle.py`. Unexpected changes halt before metadata requests. Check the weekly source heads or reuse this week's result. Without `--online` this stage is a dry plan only. **The regression still runs offline.**
2. Compile the C extractor in a temporary folder inside the private store. Run the copied benchmark with `run(None)`, single-thread math settings and seeds 11, 22, 33, 44 and 55. The source tree and existing recordings remain untouched.
3. Compare each seed and the full result with the [reviewed baseline](../results/synthetic.json). Only specific host execution durations, per-event timing and measured latency percentiles and their mean/SD are masked after validating nonnegative finite values. All deterministic metrics, simulated cursor duration, summary counts, and wire and raw hashes must agree exactly. Platform or library differences can cause real numerical mismatches. Inspect them before any rebaseline.
4. Write an exclusive, linked `cycle-0001.json` receipt through at most `cycle-0004.json`. A successful replay proposes a reversible experiment. A failed comparison, changed input or failed source check halts. A truncated receipt blocks another attempt. Keep the receipt digest independently to detect deletion of recent history. Hold the baseline for human review. The controller makes no code, model, permission or schema changes.

The regression detects change on known fixtures. Reusing the same seeds cannot demonstrate new biological evidence or an improvement in generalization. Treat proposed refinements as hypotheses requiring fresh held-out data.
