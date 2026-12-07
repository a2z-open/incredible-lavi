# Scope, depth, and review

## Establish the minimum scope

Write short working notes. One line per material outcome is enough. Name the user action or decision, where it happens, what quality means there, and the check that proves it. Include real content and the intended environment. Keep the criteria stable through implementation and record why they change if evidence or the brief changes. A larger assignment can keep the notes and verification status in its existing plan so another agent or resumed session can pick up where it left off.

When a brief names a benchmark, sample the parts that explain the user's taste. For a game, inspect ordinary play and a later or repeat encounter. For a site or app, follow the reference through a meaningful decision and what happens afterward. For a publication, read a representative spread and supporting material. Compare the dimensions that matter, such as decision variety, legibility, speed, feel, or image quality. Give each relevant observation an implementation decision and evidence. Name the limitation if you cannot inspect a relevant part.

Choose coverage that delivers what the user values about the experience. Check what someone would miss even if every planned feature worked. Separate required outcomes, inferred expectations for the category, and optional expansions in your working notes. Use inferred expectations to keep the scope credible. Preserve the explicit brief when expectations conflict. In an existing artifact, record how the starting path behaves before changing it. For a new artifact, preview the central idea with real content early enough to change it.

## Define depth for the medium

| Medium | What to build and exercise |
| --- | --- |
| Sites and stores | Follow discovery through supporting detail, comparison, and the promised action. Use concrete content, meaningful differences, context for scale, and functioning destinations. Exercise a deep link, Back, refresh, and recovery when the flow depends on state. |
| Apps, tools, and dashboards | Carry representative data through the actual task, saved result, and return visit. Check realistic inputs, state changes, repeat use, and a failed or interrupted action through recovery. Check that filters, calculations, saved data, and exports agree. |
| Games and simulations | Give the opening, middle, and ending different decisions. Verify ordinary traversal, meaningful variation or consequences on replay, and the requested outcomes. Inspect input, animation, sound, and visuals during representative use. |
| 3D, graphic, and brand work | Check hero and ordinary views, small and close viewing sizes, and relevant formats. Verify proportions, lighting, material behavior, legibility, and continuity across outputs. Exercise the interaction or production use the design promises. |
| Decks, editorial, and documents | Trace the audience's decision through the full argument. Verify material claims, figures, units, permissions, and supporting evidence against sources or supplied truth. Complete requested supporting pages and appendices. Open the real export and inspect layout, legibility, links, or navigation as appropriate. |
| Data, research, and other technical deliverables | Carry inputs through analysis or operation to the actual decision or output. Verify provenance, assumptions, difficult representative cases, accuracy, and reproducibility. Check the artifact through the entry point and format people actually use. |

For unfamiliar media, map the work to its audience, purpose, material transitions, and failure cases. Prove the central claim through a real action, accurate content, or trustworthy evidence.

## Review the first working slice

Use the earliest playable, usable, or readable version with representative content. Run these checks while changes are cheap and before dependent work scales up.

1. **Compare one consequential choice.** Build two distinct treatments of the decision named in the plan. Hold the task, content, starting state, and viewing or use conditions constant. Render, play, or read each at the intended size. Judge both against the same success criterion and note the tradeoff. On a departures board, try a persistent disruption notice and an explanation in the affected row using the same cancellation. Can a passenger identify their next valid sailing and explain what changed? Choose a treatment for each materially different context if the evidence warrants it. For a tightly prescribed edit, verify the requested direction directly.
2. **Watch a first attempt.** Give an unfamiliar reviewer the normal entry point and a concrete audience goal. Say “You’re at Pier 1. Which boat can you take next?” Keep the plan, expected answer, control hints, and internal state out of their brief. Let them use ordinary controls and accessibility features. Record what they actually did, where they hesitated or inferred the wrong thing, and the answer or outcome they reached. A fresh agent can exercise the task when delegation is available. Label that evidence as a simulated first use. When working alone, attempt the task from the normal entry point with diagnostics closed and label it a familiar self-check.
3. **Challenge the scope.** After recording the attempt, share the original request and its benchmark or researched examples. Ask “What would this audience miss most in the slice, and what in the brief, reference, or task makes it matter?” Then show the plan and compare the observed flows with the [coverage table](reference-matching.md#inventory-what-users-can-do). Add any missing in-scope capability or variant and give it an acceptance check. Do the comparison yourself if independent review is unavailable.

Carry the selected treatment, material gaps, owners, and revised acceptance checks into the shared plan. Fix the observed failures and replay the task. For a first-use claim after a fix, use another unfamiliar reviewer when available. Confirm the selected treatment still works in the integrated result.

## Review in use

Make two checks against each material outcome. Coverage asks whether the intended action, content, or result is reachable. Craft asks whether someone can follow it, trust it, and use it at the quality the brief calls for. Use a screenshot, replay, inspected export, relevant measurement, or source where it can answer the question. Open later and difficult parts through normal navigation. Review the actual output before reading automated scores or interpreting proxy metrics.

Inspect across the experience early enough to change core choices. Compare ordinary work with the intended level, including long content, varied states, repetition, interrupted interactions, and the actual device where applicable. Give secondary parts a reason to exist and refine their weakest material details. For screen work with a visual reference, use the [rendered comparison](visual-board.md#compare-the-rendered-result) to check the decisions still read in ordinary use.

Treat an unresolved material outcome as open even when a nearby case passes. Order concrete defects by user impact, repair the important ones, and rerun the failing path and any path that depends on it. Repeat if another material gap remains. If evidence is unavailable for a specific claim, state the limitation alongside the result. Keep minor polish proportional to its effect.

## Judge before reading the tools

Form the design judgment from the render before opening any automated report. Detector output anchors attention on what it can measure. Start with one question: could an unrelated product use this screen unchanged? Then look for the [defaults](defaults-to-refuse.md) the plan meant to refuse, and compare the build with its written direction. Only then read the checker, the [sweep](browser-checks.md#sweep-the-whole-page) and other scores, and add their findings to the same list.

Let motion settle before taking a screenshot as evidence. Wait for entrances to finish and for media to load, then check that each frame shows what its name claims. Recapture a blank, mid-transition or mislabeled frame before judging it.

Give each finding an ID, the state or screenshot where it shows, what it costs the person using it, and the fix.

| Severity | Meaning |
| --- | --- |
| P0 | Someone cannot finish the core task, loses data, or cannot read or reach a control. |
| P1 | Someone can finish but hesitates, errs or loses trust, or the work reads as a generic default. |
| P2 | A visible flaw in craft that a careful viewer notices. |
| P3 | Polish. |

Drop personal preference, deliberate choices that are working, and anything the [design memory](planning.md#keep-a-design-memory) already ratified. If you cannot say what a finding costs the user, cut it.

Close each review with one verdict. **Recapture** when the evidence is invalid. **Rebuild** when the composition or flow is wrong at the root. **Fix** when specific findings need repair. **Ship** when no P0 or P1 remains in the reviewed scope. State the scope the verdict covers. “Three fixes verified” is not the same as “no issues remain”.

Plan for up to three fix-and-replay rounds on the same findings. If a P0 or P1 survives the third round, stop polishing around it, report it as open with its evidence, and change the underlying decision or ask the user. Record any accepted exception to a check in the plan, with the reason and who accepted it, so later reviews do not reopen it.

## Score with two judges

When a visual pass has to clear a bar, give two fresh judges the same anonymised captures at the same framing and a scale with written anchors, such as what a 4, a 6 and an 8 look like. They score independently, and the lower score counts. Each names the biggest fault and the one change that would help most. Check each claim on the full-size frame before acting on it. Keep a revision only when it wins or ties a shuffled before-and-after comparison; otherwise revert it. A builder's score of its own work is never the verdict. When the host allows no other agents, score against the same anchors anyway, label it as the builder's own score and say that no independent judge has seen the work. In December 2026 one reviewer moved the same two builds a full grade between sessions, so one opinion is not a measurement.

## Critique on request

When someone asks for a critique, review or audit rather than a build, deliver the review as the artifact. Open the real thing at its intended sizes and use it through its normal entry point. Lead with the specificity question and the three findings that matter most. Follow with the ranked list, each finding tied to a screenshot or state, and end with the verdict. Keep the existing design system unless the finding is about the system itself. If the user then asks for fixes, repair the findings in severity order and replay each one. A scored heuristic review is useful when the user wants a number to track. Score only the heuristics that apply, mark the rest not applicable, and for each heuristic below full marks, name the finding that would earn the next point.

## Compare against a named benchmark

If the user asks to surpass an existing design or skill, write a short unfamiliar brief before either version is built. Give both the same content, target devices, available tools and core action. Select criteria the audience can discriminate, such as whether a reader can identify which ink changed in a print, whether the switch setting predicts the train's route, or whether a corrected booking survives return. If testing skill instructions, use independent runs and keep their output separate from the examples that were used to teach the skill.

Give a fresh reviewer the normal entry points under neutral labels and an audience task. Inspect the pivotal frame and the ordinary action on each target size. Record the strongest choice and any failure of each version, with an actual state or screenshot. Treat ties and differing strengths as meaningful. If a reference wins something important, change the responsible asset, decision or interaction in the candidate and rerun the affected check on another brief when making a general claim. Report the result with the conditions under which it was observed.

For a market comparison, match each peer to a job it claims to do well. Pin the skill versions, keep initial entries intact and use equivalent source material and runtime conditions. Compare preference separately from independently observed behavior. Record who judged, what they tried and which inputs were emulated. With more than one reviewer, vary the order and preserve disagreements. Retest a revised skill in a fresh build without telling its builder the previous verdict. A polished revision of the same demo and a result on a new brief answer different questions.

Sources — [Anthropic's long-running harness study](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), [Impeccable Critique](https://github.com/pbakaus/impeccable/blob/main/skill/reference/critique.md), [Interface Design review](https://github.com/Dammyjay93/interface-design/blob/main/.claude/commands/design-review.md), [Emil review-animations](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/SKILL.md).
