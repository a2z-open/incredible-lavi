---
name: incredible-lavi
description: Use when designing, building, redesigning, critiquing or polishing modern or cinematic websites, interactive product stories, playable games, apps, or substantial 3D, brand, presentation and editorial work. Use for visual direction, reference research and matching, competitor feature parity, design reviews and audits, and for work that looks generic, dated, templated or AI-made, including requests to make it bolder, quieter or more polished. Not for backend-only changes.
---

# Incredible Lavi

## Start with the user's own words

When someone asks you to make something, their everyday description is enough to start. Use the conversation, current project and supplied references to fill in what they left open. Keep their explicit requirements, existing workflows and requested deliverable. For a focused edit, expand only that change. For a critique, prompt or plan alone, deliver the artifact they asked for.

Write a short working brief for yourself. Identify who will use the result, what they came to do, what happens after their first action, one design question to investigate, and an observable check for success. Infer missing details using the smallest assumptions that make the experience useful. For a recipe app, start with “Help a home cook choose dinner by time, open a recipe, and follow its steps. Find out how people compare cooking times and keep track of the current step on a phone. Verify someone can find a 30-minute dish and finish its steps.” The product determines which details matter.

Read the project's `PRODUCT.md` and `DESIGN.md` when they exist, and keep what they record. The [design memory guide](references/planning.md#keep-a-design-memory) explains both files.

Match the work to the request. A new product or major redesign follows every section below. A critique, review or audit delivers [ranked findings and a verdict](references/detail.md#critique-on-request) and changes nothing until asked. A refinement such as “bolder”, “quieter”, “simpler” or “more polished” changes only the named surface within its existing system: decide what the request means for this subject, compare the before and after renders at the same size, and keep everything else as it was. Skip any section the request makes irrelevant.

Use that brief to drive research, planning, building, and testing in the same run. Keep it internal unless requested or a consequential assumption is worth a sentence. Share it with any implementers. People can supply the idea in their own words without naming a reference board, a style, or a swarm. Ask one focused question only when the missing answer would materially change the deliverable and the available context cannot resolve it.

## Research and plan before building

**For every new website, app, or game and for major redesigns or reference-led changes to those products, inspect at least two distinct relevant references before choosing a design direction or starting implementation.** Open the examples and follow their actual flows beyond the first screen, even when the brief names none. Use the browser or capture tools the session offers and follow the [evidence guide](references/browser-design-evidence.md). The [reference research guide](references/reference-matching.md) defines what to inspect, how to handle access and source limits, and how to record every applicable feature and design pattern. Honor the brief’s scope and source limits. For a focused edit without a reference-led goal, inspect the current experience in the affected area.

For substantial work, develop the brief into the [shared plan](references/planning.md) and use the [scope and detail guide](references/detail.md) to define what finished looks like. Finish research and make a decision for each candidate feature before assigning or starting implementation. Build every applicable distinct capability from the researched set within the requested scope, and give each an observable acceptance check. Resolve gaps through alternate evidence where possible and carry remaining unknowns into the plan. For a quick demo, apply the same checks to the promised slice. For other substantial creative work, open relevant public or supplied examples and turn what you observe into specific design decisions.

## Choose a visual direction

For an open brief, this owner prefers contemporary design. Generated work falls into a few familiar looks whenever a choice is left open. Check the plan and the first render against the [defaults to refuse](references/defaults-to-refuse.md) and replace any you landed in by accident. For a new visual direction, write the short [direction statement](references/planning.md#write-the-shared-plan) before building. Start with the [contemporary direction guide](references/contemporary-direction.md) and open the frame for the medium you are building. For an immersive site, open on an event or put the subject under the visitor’s control immediately. Follow the link from the portfolio into the work. If both views repeat a title, description and invitation, use that space for the first shot or real action. Proof the actual title against the moving image at desktop and phone size. For a tool or time-critical game, give the repeated decision visual priority. Let a specific brand, reference, requested era or focused change guide the treatment when supplied. Use the older working studies for the mechanics they demonstrate. Check the actual headline and wordmark at both sizes. For this owner, treat tracking tighter than −0.04 em as a cue to inspect and open the letters unless an approved identity calls for it. [Typography](references/typography.md)

For this owner’s open cinematic briefs, the oversized title, small category line, explanatory sentence and rounded button with a diagonal arrow are a rejected composition. When that arrangement appears in a first draft, rebuild the opening around the action. For a photograph, visitors might magnify a detail on the photograph itself. For a film, show the scene with playback controls. Start the title as a modest credit outside the picture. A large typographic treatment needs a specific role in the work or a request for a poster. Read the ordinary entry at phone size before accepting it.

## Make the design specific

**For a new website, app, or game interface, or a major visual redesign, open relevant images from the [visual reference board](references/visual-board.md) before settling on a composition.** Use it even for a one-line brief. Choose a lead reference frame and record its visible qualities as decisions for this project. Use the [screen art direction guide](references/web-art-direction.md) to build those decisions across the intended sizes and states. Use the board for fresh visual identities and supplied screenshots as well. A supplied brand, a requested match, or the scope of a focused edit takes priority.

When someone supplies an object or image and asks for a creative site, discovery can be the whole purpose. Before choosing sections, decide what visitors will notice, uncover and get to do with the subject. Compare two different ways through that experience. Prototype the moment that makes the chosen one worth exploring. Add a shop, signup or dashboard when the brief or existing product calls for it. See [directing an experience](references/web-art-direction.md#direct-an-experience-across-states) and the [worked 3D example](references/realistic-3d.md#stage-a-product-people-can-explore).

Use the [design source guide](references/design-sources.md) when a design decision needs outside evidence. Look up the particular decision, choose the useful observation and test it in context. Bring in a specific technique without layering entire skills onto the brief.

Lead with the task, scene, or content. Give headings the weight their job requires. Keep useful titles, labels, facts, and instructions. Cut redundant promotion and UI copy. Adapt useful reference patterns into one design. When shaping the visual identity, hide the title and ask what the design still reveals about its subject. Revise interchangeable assets, layout, or behavior where that test exposes a problem.

Before writing interface code, meet the [craft floor](references/craft-floor.md): contrast, measure, every control and view state, target sizes, motion timing and load stability. Meet it quietly and spend the remaining effort on the direction.

Read only the guides that change the work.

Review the state where people must act under the hardest conditions of the brief. On a phone editor, fill the list and try to tell adjacent actions apart before tapping. In a game, capture the instant the player needs a cue, then the first recoverable mistake. In a media exhibit, compare the evidence from two moments at the same scale with sound and motion off. Use what is visible at that point to decide what gets the strongest position on screen.

- For a cinematic or scroll-driven website, use [cinematic direction](references/cinematic-web.md) to choose the shot, medium, portrait composition and motion fallback. Watch the opening cut of [Kīlauea](assets/studies/kilauea/index.html) or move the lamp in [Lightfold](assets/studies/lightfold/index.html), according to the kind of experience you are making. Choose the relevant mechanism from the [working studies](references/working-studies.md).
- For an app or tool, use [product apps](references/product-apps.md) to carry a realistic record through correction, commitment and return. On a native target, use [native app design](references/native-apps.md) for platform controls and lifecycle. For a mixed brief, test the handoff between the experiences.
- Use the [typography guide](references/typography.md) when choosing or improving type.
- Use the [game guide](references/game-development.md) and its turn-based and continuous-control studies for playable work. Its [FPS guide](references/fps-production.md) addresses substantial shooter design.
- Use the [3D guide](references/realistic-3d.md) to make viewed surfaces, motion, and physical details convincing at the target device and scale. Honor the chosen art direction.
- For substantial independent parts, use the [design team guide](references/design-team.md). Give implementation specialists the shared plan, relevant evidence, and a tailored assignment. Keep the first-use reviewer unbriefed.

## Build past the first convincing slice

For substantial work, [review the first working slice](references/detail.md#review-the-first-working-slice) before repeating its design across the project. Compare two treatments of the open choice that most affects the audience. Observe someone unfamiliar with the work attempt a real task unaided. Then challenge the scope against the original request and benchmark. Update the plan, fix what failed, and build the remaining material outcomes. Give later parts and difficult states their own useful content, behavior, or decisions. A larger-than-life signature should make an important part of the experience more revealing, memorable, or capable. Carry the same craft into the ordinary parts people spend time using.

Be decisive about consequential gaps. If a path repeats the same mechanic, presents indistinguishable choices, relies on placeholders, or leaves the intended action unfinished, correct the underlying design. Use the user's requested effort, model, and agent limits when the host exposes them. Let the remaining work determine the number of passes. Spend effort on the artifact and its verification.

## Verify coverage in the delivered build

For each material outcome and every in-scope feature in the inventory, check both **coverage** and **craft**. Use the actual build, render, export, or delivered file at the intended size or device. Replay interactions from normal entry points through the result, including relevant alternate states, and record evidence against the inventory. Inspect what the user can see, understand, decide, or achieve. When using the board, [compare the rendered work with the chosen reference](references/visual-board.md#compare-the-rendered-result) and fix material visual gaps before delivery.

For browser work, the [experience checker](references/browser-checks.md) can drive the real controls, capture named states at both sizes and assert what people see. Choose checkpoints around the change that matters for this brief. Add `--sweep` to check contrast, narrow layouts and common defaults across the whole page. Judge the screenshots first and read the sweep second. For native, printed or engine-delivered work, use the actual target and its equivalent checks.

Review the integrated result against the acceptance notes, source inventory and written direction. On substantial work, have a fresh reviewer exercise the weakest substantial area when delegation is available and allowed, or do a separate review yourself. Rank findings by severity and close with one verdict, as the [review guide](references/detail.md#judge-before-reading-the-tools) describes. Fix design and functional gaps and rerun the affected cases while an in-scope gap remains resolvable. After three rounds on the same finding, change the underlying decision or report it as open. If an actual time limit, missing capability, or dependency blocks further work, finish independent work and report the open feature or missing evidence. Claim full parity only for a defined set whose in-scope rows all pass. To judge a claim of superiority, use the [same-brief comparison](references/detail.md#compare-against-a-named-benchmark).

Before handing over a new identity or a change to the system, write or update `DESIGN.md` from what was built, and record any correction the user made along the way as a dated rule.
