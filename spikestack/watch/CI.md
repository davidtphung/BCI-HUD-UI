# Independent scheduled replay

A weekly Linux job can replay the host and wireless checks even when the development computer sleeps. [Check the workflow history](https://github.com/davidtphung/BCI-HUD-UI/actions/workflows/spikestack-pulse.yml) to verify installation and the latest actual execution. This recipe alone has no schedule. Each successful run has an independent summary. The runner uses a fresh temporary store, no access tokens beyond a read-only checkout and no automatic changes to the software or website.

The schedule targets Monday at 12:17 UTC. GitHub can delay scheduled work or pause inactive repositories. This independent run cannot replace the [daily receipt chain](PULSE.md) or the separate [weekly source audit](README.md). A new runner can have different CPU timing and math libraries. Keep discrepancies visible and inspect them before updating any pins.

## .github/workflows/spikestack-pulse.yml

~~~yaml
name: SpikeStack regression
on:
  schedule:
    - cron: '17 12 * * 1'
  workflow_dispatch:
  push:
    paths:
      - .github/workflows/spikestack-pulse.yml
permissions:
  contents: read
concurrency:
  group: spikestack-regression
  cancel-in-progress: false
jobs:
  benchmark:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    defaults:
      run:
        working-directory: spikestack
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683
        with:
          persist-credentials: false
          sparse-checkout: spikestack
      - name: Prepare benchmark environment
        run: |
          /usr/bin/python3 -m venv "$RUNNER_TEMP/pulse-env"
          "$RUNNER_TEMP/pulse-env/bin/python" -m pip install --only-binary=:all: --no-deps numpy==2.3.5
          node --version
      - name: Rebuild host probe and replay five wireless seeds
        run: |
          set -eu
          store="$RUNNER_TEMP/spikestack-pulse"
          "$RUNNER_TEMP/pulse-env/bin/python" -IB watch/pulse.py --store "$store" --cycles 1
          {
            echo '## SpikeStack · Simulated link and measured host timing'
            echo 'Fresh runner, one isolated cycle. No board or power measurement.'
            echo '~~~json'
            cat "$store/pulse-0001.json"
            echo '~~~'
          } >> "$GITHUB_STEP_SUMMARY"
~~~
