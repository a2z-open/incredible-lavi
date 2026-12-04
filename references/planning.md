# Plan before implementation

Use this workflow for a substantial build, redesign, or benchmark-led request. For focused edits, a short plan can name the outcome, intended change, and check. For a small new site, app, or game, keep the required reference evidence and coverage table in that short plan. Keep the full plan in an existing work plan or notes accessible to the team. Present the useful decisions in concise progress updates. Continue under the brief unless an unresolved decision genuinely needs the user.

## Research the experience

Apply the [reference research guide](reference-matching.md) and put its source evidence, coverage table, and access gaps in the plan before implementation. When a terse brief names a franchise or product family, choose a representative version and experience that suit the request and state the assumption. Use disagreements and gaps in evidence to decide what to inspect next.

Prepare a short visual reference index for the plan. Include only evidence that answers a design question. Give each item an ID, a link or shared image location, its state or frame, the detail to inspect, and the decision it supports. Ensure the eventual agents can open the material. Use one frame for a static quality and a sequence or timed clip where behavior matters. Label third-party material for reference use and track build assets separately. Preserve provenance and permissions.

## Write the shared plan

Settle these points before dispatching implementation. Put the detail where a worker will act on it.

1. **Outcome and scope.** State the audience, their primary job, target platform or format, what must ship, and significant assumptions. List important features or content across the full experience, with dependencies and meaningful variants or difficult cases. Record material choices about exclusions.
2. **Direction and evidence.** Explain what the benchmark does well, what users value, and where this work can improve. Link findings and visual references to individual decisions. For a new visual direction, write it in about 150 words: the one idea this work owns and the [default](defaults-to-refuse.md) it refuses; the palette, type and component language, specific enough to recognize with the content removed; the first screen, with what sits where at what scale and where the main action is; the signature and where it recurs; and what finished looks like. If a part reads like a mood, decide it before building. Reviewers check the build against this statement. Set the visual and interaction rules, original assets or content needed, and the shared signature. For screen work, pass the chosen composition and its phone adaptation to implementers. State what earns the theme and where color conveys meaning. Name the open decision most likely to change what someone can understand, feel, or do. Specify a realistic task and observable success criterion for comparing two treatments. Preserve choices the user already made. For faithful reproductions the user is authorized to request, record the specific states and scale to match.
3. **Build order and owners.** Name the shared contracts for data, layout, behavior, or asset formats. Choose the first usable slice and identify which downstream work depends on its design. Schedule the first-use and scope reviews before committing those owners to it. Identify what independent work can run in parallel, who owns shared boundaries, how results will be merged, and the dependencies that hold work back.
4. **Acceptance in use.** For each material outcome and in-scope coverage row, define an observable function and craft check at the target size, device, or output. Name the paths, frames, test inputs, and reference qualities needed to verify what the user experiences. Record the actual result in the same row after replay. Identify where evidence or a real dependency may constrain what can be claimed.

Ask whether an implementer who sees only this plan could explain the overall experience, identify what to build first, find the visual evidence, and tell whether the result is good enough. Resolve unclear boundaries before implementation. Update the shared plan and notify dependent owners when evidence changes a decision.

## Keep a design memory

A project remembers its design decisions in two plain files at its root. Read them before planning, and treat what they record as decided, not as defects to fix. They are the project's files: edit the relevant section, keep the owner's wording, and never replace a file wholesale.

- **`PRODUCT.md`** holds facts: who uses the product, the job they do, where and on what device, brand commitments, and the evidence on hand. Include a short list of things that must not be invented, such as prices, customer names, results or quotes.
- **`DESIGN.md`** holds the visual system as built. Start with the tokens actually in use: color roles with values, type roles with family, size, weight and tracking, the spacing base, radii, elevation and motion durations and curves. Follow with named rules in the form “**The one-accent rule.** Color marks the selected route and nothing else.”, each with its reason. End with a decisions table (date, decision, reason, source) and a short recent-work list of the palette, display face and opening composition of the last few pieces.

Write `DESIGN.md` after the first slice passes review, from what was built rather than what was planned, so it describes the real system. Update it when a later change alters a token or rule. A focused edit only adds what it changes.

Corrections are taste the skill lacked. When the user corrects something a fresh session would repeat on another screen, such as “the labels are too small” or “stop centering everything”, record it in `DESIGN.md` as a rule with the date and the user's words. Mark any reason the user did not give as inferred. Where a correction can be checked, add an assertion to the project's [experience check](browser-checks.md) as well.

When the host has its own memory, such as `CLAUDE.md` or `AGENTS.md`, add one line there pointing to `DESIGN.md` so later sessions find it. Ask before creating these files in a repository that has none and where the user only asked for a small change.

## Example translation for an arcade FPS

Outline the session from setup and first contact through a contested middle, outcome, and replay. Observe which map and equipment choices change what players do. Use ordinary gameplay frames showing scale, readable positions, and the first-person gear presentation. Use sequences for transitions, feedback, and animation. Assign original level design, gear art and feedback, opponent behavior, and integration based on observed qualities and distinct acceptance checks. For example, verify that a later objective makes a different route valuable, and that two original equipment profiles reward distinct choices while remaining readable in motion.

For a full sales site, the same method maps discovery, product detail, comparison, and the action. It ties example screen states, copy evidence, product images, and reviews to the pages and interactions a visitor will actually use.
