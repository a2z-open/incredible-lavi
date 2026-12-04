# Replay a browser experience

Use this checker when the important evidence is a sequence, such as an aperture changing, a puzzle resolving, or a booking surviving reload. Choose checkpoints that could reveal the wrong outcome. Use the project's existing browser tests or the host's normal browser and screenshots when they fit better. Native builds need the corresponding device, simulator, or engine player.

## Run

Run the checker from a project with Node.js 18.3+ and Playwright available.

```sh
LAVI="$HOME/.codex/skills/incredible-lavi"
node "$LAVI/scripts/check-experience.mjs" "$LAVI/assets/studies/proofroom/index.html" "$LAVI/assets/studies/proofroom/check.json" --out ./proofroom-shots --reduced
```

For a Claude installation set `LAVI` to `$HOME/.claude/skills/incredible-lavi`, or use the folder where this skill was extracted. The target can be a standalone HTML file, a file URL, or a running project address such as `http://localhost:5173`. Serve projects that rely on server routes, modules, fetch, or service workers through their ordinary development server. For a new project, `npm install -D playwright` and `npx playwright install chromium` provide the dependency and browser. With an existing Chrome install, use `--browser "/absolute/path/to/chrome"` and either `playwright` or `playwright-core`. The checker looks in the current project's Node resolution path and respects `NODE_PATH` for existing shared installations.

Chromium is the default. Use `--engine webkit` with Playwright’s installed WebKit build to check a second rendering engine. If needed, `npx playwright install webkit` installs it. When specifying `--browser`, supply a binary compatible with the selected engine; a system Safari application cannot substitute for Playwright’s WebKit build.

Use a separate output directory for each scenario and engine. The defaults are 1440 × 900 and 390 × 844 at device scale 1, with browser tap events on the phone profile. `--only desktop` or `--only phone` narrows the run. `--reduced` repeats each selected viewport with the reduced-motion preference. Each pass starts in a fresh context; a reload in the same pass keeps that context's data. `--timeout 12000` changes the default 8000 ms wait per operation.

## Describe a check

```json
{
  "steps": [
    {"name":"Opening", "expect":{"selector":"main h1","text":"Session"}},
    {"name":"Midway", "scroll":0.45, "expect":{"selector":"#current-chapter","attribute":"data-stage","value":"two"}},
    {"name":"Choose session", "click":"#choose-pm","expect":{"selector":"#review","text":"14:30"}},
    {"name":"Confirm by keyboard", "focus":"#confirm","press":"Enter","expect":{"selector":"#receipt","text":"Booked"}},
    {"name":"Keep the receipt", "reload":true,"expect":{"selector":"#receipt","text":"14:30"}}
  ]
}
```

To check an existing project, pick one task someone can finish, start its local server, and put a small JSON file beside its existing tests. Begin at the ordinary entry, operate the real controls, and place an expectation on the receipt, result or changed state. Add one alternate path in its own scenario when a fresh session matters. Pass the running URL and scenario filename to the same command.

The selectors and copy above illustrate a fictional workflow. Replace them with unique CSS selectors and the visible words or state of the actual build. Call browser-native controls through their ordinary input. A checkpoint can capture a starting frame with only a name, but a meaningful interaction should have a falsifiable expectation. For a scroll scene, assert a chapter, figure caption, control state, or another property tied to the scene. Review its pixels as well.

Within a step, the checker scrolls to the specified fraction of the document, hovers the `hover` selector with the pointer, clicks or taps, focuses the supplied control if present, presses the key, reloads, pauses for `wait` milliseconds when given (up to 10000, so the screenshot shows motion after it settles), and then waits for the outcome. Only the supplied operations run. A focused control must accept actual focus. The expected element must be painted and intersect the viewport. If supplied, its visible text must contain the chosen substring, and its named attribute must match the exact string. To check a later section, scroll to it or reach it through its ordinary control first. Assertions keep the camera where the scenario put it. Use separate named steps when two different outcomes must be checked. The visual viewport may legitimately move when a user activates a control. Fixed or inner scroll containers can be exercised with focused native keys or through the project's own browser tests.

## Sweep the whole page

Add `--sweep` to inspect the whole page after a pass completes its steps. The checker scrolls from top to bottom like a visitor, waits for each stop to settle, and inspects the text and surfaces in view.

| Finding | Level | What it means |
| --- | --- | --- |
| `contrast` | fail | Text measured against a solid background falls below 4.5:1, or 3:1 for large text. Text over images, gradients or media is not measured; see `over-media`. |
| `narrow-overflow` | fail | On the phone pass, a fresh load at 320 CSS px scrolls sideways. |
| `invisible-text` | warn | Text stays transparent after scrolling to it and waiting, often a reveal that never ran. |
| `tight-tracking` | warn | A heading is tracked tighter than −0.04 em. |
| `eyebrow` | warn | A short tracked uppercase label sits directly above a heading. |
| `gradient-text` | warn | Text is filled with a gradient. |
| `side-stripe` | warn | A rounded box has a thick border on one side only. |
| `long-measure` | warn | A paragraph runs past about 90 characters per line. |
| `tiny-text` | warn | A sentence of running text is set below 12 px. |
| `over-media` | check | Text sits over an image, gradient, video or canvas, so its contrast could not be measured. Read each one by eye at the busiest frame, and with glass or overlays at their most transparent. |

A failing finding fails the pass. Checks never fail it; the console counts them so they are not mistaken for a pass. Warnings point at [defaults](defaults-to-refuse.md) and [floor](craft-floor.md) items worth a look. A brief, brand or recorded exception can justify any of them. Findings appear in `report.json` under each run's `sweep`, and the first ten print to the console. Judge the screenshots before reading this list, as the [review guide](detail.md#judge-before-reading-the-tools) describes.

To confirm the sweep works in a new setup, run `node "$LAVI/scripts/test-sweep.mjs"` with the same `--browser` option you pass to the checker. It checks a page with known flaws and a clean page, including text over a canvas and an image.

## Read the evidence

A named screenshot is taken after every completed step and, when possible, at the first failure in each pass. Open the frames in order. Check subject framing, readable type, relevant action visibility, and the result of the final interaction. A passing selector does not establish that a design looks right, that motion feels smooth, that the reduced-motion composition is stationary, or that a real phone performs well.

Open `report.json` to identify the engine and browser version, pass, failed step, actual observed state, image, or runtime issue. Steps after the first broken action in that pass are skipped. Page exceptions, failed requests apart from ordinary browser cancellations, HTTP error responses, horizontal document overflow, and a desktop-sized layout viewport on the phone profile fail the pass. Use an isolated local or staging fixture when clicks or form submissions could change real data. Exit 0 means all selected passes passed, 1 means the experience failed verification, and 2 means the CLI, scenario or browser could not start.

### Check keyboard order and target geometry

From a fresh page, use a step such as `{"name":"Tab to search","press":"Tab","expect":{"selector":"#search","focused":true}}`. Omit the step's `focus` action to let native Tab navigation choose the next element. Repeat Tab or Shift+Tab for each relevant stop. The optional `focused` field accepts only `true` and checks the exact active element, following focus through open shadow roots. Review the focus indicator in the screenshot.

Use `{"name":"Search target","expect":{"selector":"#search","minTargetSize":32}}` to check a project-selected threshold. Supply a positive finite number in CSS pixels. Both dimensions of the viewport- and ancestor-clipped intersection rectangle must meet it. The center of that rectangle must hit the selected control or one of its composed descendants. Padding counts. A blocked center fails even when another part is clickable. A clear center does not establish that every pixel accepts input, especially for irregular shapes, fragmented inline elements or partial overlays. Inspect the icon at native scale for a distinguishable glyph and clear boundaries between adjacent actions. Choose a threshold for the control and context. These measurements alone cannot establish accessibility compliance.

For these optional assertions the step report includes `observed.focused` and/or `observed.target` with `width`, `height` and `centerHits` when the element was observed, including on a mismatch.

### Check heading tracking

For an individual heading with a specified tracking floor, use `{"selector":"h1","minTrackingEm":-0.06}` inside `expect`. The checker divides computed letter spacing by the selected element’s computed font size, treating `normal` as zero and allowing 0.001 em for rounding. The report records `observed.trackingEm`, or `null` when measurement is unavailable. Inspect the glyphs at the intended size to judge spacing, collisions and readability.
