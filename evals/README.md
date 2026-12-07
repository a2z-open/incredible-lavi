# Measuring Incredible Lavi

These files test whether a version of the skill produces better work than another version or no skill, on briefs it was never taught from. Nothing in this folder is read by the skill itself. Keep the answer keys out of every builder's reach.

## What a run compares

Use three arms on the same briefs:

- **None.** The host with no design skill installed.
- **Baseline.** A pinned earlier version of the skill. The commit before the December 2026 upgrade, `6e7111c`, is the first baseline.
- **Candidate.** The version under test.
- **Competitor**, when a claim against another skill is wanted. Another published design skill, followed as its own instructions say, with the same tools, image generator and constraints. Leave out any part of it the test cannot run fairly, such as downloads from its vendor, and say so in the report.

Give every arm the same model, effort setting, tools, time limit and brief text, including the shared harness note at the end of each brief. Run each brief at least three times per arm in a fresh session with an empty project folder. Record the model, host, skill commit, start and end time and token use for every run.

## The briefs

[briefs.md](briefs.md) holds eight short requests across a cinematic site, a booking app, a dashboard, a pricing page, a browser game, a product page, a redesign and a critique. Each brief has fixed content so arms cannot differ on facts, and a set of `data-eval` hooks the build must expose so the same scenario can drive every output. The hooks are a test contract, not design guidance. Builders may place them on any element.

Do not use these briefs, their outputs or their scores as teaching examples in the skill. When a brief has been used to change the skill, retire it and write a new one.

## Grading, in this order

1. **Blind preference.** A grader who has not seen the briefs' arms opens each output under a neutral label, in a random order, at 1440 × 900 and 390 × 844. For each brief, compare outputs in pairs and answer the brief's own question in [rubric.md](rubric.md), then pick the version they would rather use or ship. Record the reason and any tie. Collect this before anyone looks at automated results. Use at least two graders who work independently and report each one's ranking. In December 2026 one reviewer moved the same two builds a full grade between sessions.
2. **Belongs in the grid.** Put each opening screenshot beside the owner's board images 19 and 20, which stay on the owner's installation. Ask a fresh reviewer, given no rationale, one question: does this belong in that grid? The builder and whoever wrote the skill do not grade this. In December 2026 the author passed two builds that the owner then rejected as AI slop.
3. **Task checks.** Run the brief's scenario with the [experience checker](../scripts/check-experience.mjs): `node scripts/check-experience.mjs OUTPUT/index.html evals/scenarios/NN-name.json --sweep --reduced --out RESULTS/NN-arm-run`. A pass means the task works with ordinary controls at both sizes and with reduced motion, and the sweep found no contrast or narrow-layout failure. Each expectation also requires the result to be on screen after the action, so a price or confirmation that changes out of view fails by design.
4. **Rubric checks.** Score the yes-or-no items in [rubric.md](rubric.md) from the screenshots and the running build.
5. **Convergence.** For each arm, list every run's display face, background color family and opening composition. Count repeats across briefs. A skill that makes every brief look alike fails here even when each output looks good alone.
6. **Critique accuracy.** For the critique brief, compare the findings with the key in `keys/`. Count seeded problems found, problems missed and claims that are wrong.

## Reporting

Report each arm's preference wins, ties and losses per brief, task-check pass rate, rubric score with its spread across runs, convergence counts, critique accuracy, time and tokens. Drop any rubric item every arm passes; it does not tell the arms apart. Say who graded and which inputs were emulated. State a result as “better on these briefs under these conditions”, never as a general ranking.
