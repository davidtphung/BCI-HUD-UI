# Three defaults we dropped

These retrospective checks use simulated input and a Chromium viewport. They measure waiting time, target coverage and cursor motion. They cannot establish how a person experiences the controls.

| Rejected default | What happened                                                             | What changed                                                                                                         |
| ---------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Mandatory dwell  | Three accurate selections required **2.4 s** of waiting.                  | Dwell is optional in Spring Lab. A switch can confirm as soon as the target has focus.                               |
| Always-on traces | The open oscilloscope covered **6 of 6** target centers at 390 × 844.     | A compact strip shows signal status. Open the traces on demand and close them to resume aiming.                      |
| Bouncy cursor    | The cursor overshot by **37 px** at damping 8 and **5 px** at damping 18. | Damping 18 kept the cursor inside the target after entry in this test. Spring Lab uses it as the adjustable default. |

## Reproduce the checks

Use Node 22.12 or later. From the repository root, install dependencies, run the [simulator checks](../../tests/design.test.ts) and start the app.

```sh
npm ci
npx tsx --test tests/design.test.ts
npm run dev
```

In a second terminal, run the [mobile layout check](../../tests/occlusion.ts).

```sh
npx playwright install chromium
npx tsx tests/occlusion.ts
```

If Chromium is already installed, skip the browser installation and set `CHROMIUM_PATH` to its executable. The test opens `http://localhost:5173/` by default. Set `TEST_URL` to the app root if Vite prints a different address.

## What the tests count

### Dwell time

The [selection state machine](../../src/engine/CustomSpringAnimator.ts) receives uninterrupted focus on A, E and C in 5 ms steps. Each hold takes 800 ms. The sum excludes the two 250 ms gaps allowed for recovery. A simulated switch pulse at the start of each hold eliminates the dwell wait. Input and display latency are outside this check.

### Target coverage

The browser uses the [Spring Lab layout](../../src/eras/eras.ts) to locate each target center. At each point, `document.elementFromPoint` identifies which element would receive a tap. The canvas receives all six before opening the scope and again after closing it. While open, the scope receives all six.

### Cursor overshoot

The [spring engine](../../src/engine/SpringAndIntentEngine.ts) starts at rest and follows a 100 px step for two seconds at 200 Hz. Stiffness is 180 and mass is 1. The target radius is 27 px with 5 px of hit tolerance. At damping 8 the cursor crosses back out of that 32 px hit area at 205 ms. At 18 it stays inside after entry. The test rounds the largest excursion past the center to whole CSS pixels.

## Reading the live frame meter

The [meter](../../src/engine/FrameMeter.ts) measures time between browser animation callbacks. It reads the latest intervals covering one second, up to 240 samples, and resets when tab visibility changes. The simulator has a separate 200 Hz clock.

The unit test feeds the meter one 40 ms interval, one 20 ms interval and eighteen 10 ms intervals. The mean is 12 ms, equivalent to 83.33 frames per second. The 19th of 20 sorted intervals gives a 95th percentile of 20 ms. These synthetic values check the calculation. Live results depend on the browser and display.
