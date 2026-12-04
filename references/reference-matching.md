# Reference research and feature coverage

## Visit comparable products

Start with the user's links, builds, screenshots, and approved direction. For a site, app, or game covered by the [research requirement](../SKILL.md#research-and-plan-before-building), inspect at least two distinct relevant examples. Count a named benchmark as one and find a comparable peer. Prioritize the same audience, main task, platform, or gameplay loop. Use adjacent examples when they answer a specific design question or direct peers are scarce. When the user sets an exact visual target, secondary references can inform unresolved decisions within that target. Honor an explicit source limit.

Open the site, browser app, or playable browser game and use its normal navigation from entry to an observable outcome. This includes user-supplied builds that run in a browser. Explore later, repeat, and alternate states where they matter. Inspect desktop and phone states when both are target layouts. For a native or inaccessible surface, try another relevant product or an official interactive demo. Open first-party walkthroughs or use supplied recordings and screenshots for states that cannot be exercised through the browser. Use manuals, release notes, store listings, and firsthand reviews to find additional capabilities and friction worth checking. Record each reference, edition or plan, device, and the actual route, screen, mode, or timecode you inspected. Label each finding as observed in use, documented, or unverified. Keep blocked states visible even when evidence from a substitute lets production continue.

For live targets, follow the [browser evidence guide](browser-design-evidence.md). Count a live visit when you follow the normal flow through the visible, public or authorized interface and record what happens. Use search results for discovery and label static or recorded fallbacks with the access gap they cover.

## Inventory what users can do

Map the relevant navigation, screens, controls, and transitions for each reference. Follow the actions and changes in state hiding behind labels, including secondary navigation, settings, and contextual controls. Pin role, platform, plan, edition, or mode when it changes what people can do. Check the following areas wherever they fit the requested surface.

| Medium | Areas to inspect in use |
| --- | --- |
| Websites and stores | Navigation and links, listing and search, filter and detail, forms and calls to action, account or cart, checkout preview and subsequent states when available, phone layouts, and Back or return behavior. |
| Apps | Onboarding and permissions, primary workflows and saved results, secondary actions, settings and accessibility, empty and error states, recovery, sync, and repeat use. |
| Games | Start and tutorial, inputs and feedback, ordinary gameplay, a later encounter, modes, progression, settings and save state, win and loss, restart and replay. |

Keep a coverage table in the working brief or shared plan. Start a row for each user-requested outcome and each distinct discovered capability that could fit the brief. Merge duplicates that deliver the same outcome and keep meaningful differences in behavior, state, or device.

| Capability and variants | Source and evidence | Build decision and destination | Check and result |
| --- | --- | --- | --- |
| Return to filtered results from a detail page | Catalog peer, phone, apply a filter then open a card. Back restores the filter and result position. | Build in the list and detail routes. | Apply filter, open result, go Back, verify chip and scroll position. Pending until replayed in the delivered build. |

Give every row a decision. Build each distinct in-scope capability, including useful features found in one peer. Point equivalent behaviors to the implementation that already serves the outcome. Record the specific scope reason for each exclusion and the evidence or dependency for each blocked or unverified item. Preserve user requirements, target platforms, and deliverable boundaries when making those decisions. A full feature-parity request includes every applicable capability of the named benchmark by default, including relevant documented capabilities whose runtime details still need verification.

Before implementation, check that the required examples were inspected, each candidate has a decision, and each in-scope row has a destination and observable check. For a genuine access or tool limit, record what you tried, what evidence substitutes, and which states remain open. Proceed with the parts supported by evidence. When work is delegated, give each implementer the applicable rows, captures, and planned checks.

## Set the fidelity target

Treat a request to clone an element, event, style, or page as a request to match a specific experience. Pin the relevant route, viewport, and state. For a design the user owns or has permission to reproduce, aim for exact visual and behavioral parity within the requested scope. For a proprietary third-party interface, implement the requested functionality with an original visual identity. Match the benchmark's craft, responsiveness, and completeness while choosing distinguishable composition, typography, palette, icons, and assets. For a game benchmark, build an original game from the brief with its own maps, characters, copy, artwork, music, and assets.

## Combine multiple references

1. **Start with the person using it.** Set the product's purpose, audience, and main action. Identify what people expect to recognize or do and what should give this product its own character.
2. **Look for what each reference does well.** Identify the specific component, layout, image treatment, or interaction and the job it does. Compare candidates that do the same job using the project's real content, main action, and target screen size. Choose the one that reads and works best in context. Use a reference only when it contributes something. A striking component may lose its value when removed from its original content or surroundings.
3. **Choose a direction, then adapt the pieces.** Set a dominant visual idea and a shared grid, type scale, spacing, palette, and interaction style. Translate every selected pattern into that system. Keep the most distinctive detail where it supports the main task. When candidates conflict, favor legibility, fit, and coherent hierarchy across the whole screen. Follow the user's explicit picks and preserve approved work when they add a new reference. Apply new ideas to the parts they improve.
4. **Judge the result together.** Render the combined screen or flow with real content. Check the first view, the narrower layout, and a relevant interaction or detail state. Look for mismatched density, competing focal points, and controls that change behavior across screens. Fix what feels out of place and check the whole composition again. Keep source notes brief and tie each choice to the purpose it serves.

For example, a product catalog can take its scannable grid from one reference and its close-up material comparison from another. Put both on the same type and spacing system. Keep the catalog readable at a glance and bring the comparison into the material decision, where it helps someone choose.

## Capture the evidence

- Inspect supplied screenshots, design files, and project material first. For external examples, gather evidence from normal browsing and screenshots. Group screenshots that show different sizes or states of the same design. Infer only what the images support. For a live website, capture additional states or sizes when the choice depends on them. Record rendered measurements when fidelity requires them. Keep the browser, viewport, pixel ratio, fonts, scroll position, theme, and fixture data fixed when comparing captures.
- Collect actual in-use reference images or footage when accessible. Use official screenshots, supplied captures, or public gameplay and product demonstrations with source attribution. For important details, point to the relevant crop, screen state, timecode, or accessible asset path. For gear or 3D, inspect silhouette, materials, scale in context, and how it reads across normal use and motion. Treat visual evidence and permission to use assets in the final deliverable as distinct. Use original, user-supplied, or appropriately licensed production assets.
- For an interaction, record the trigger, the frames that communicate the change, timing and easing, the resting state, and what happens if the user repeats or interrupts it. Include keyboard, touch, reduced motion, and overflow where they affect the experience. Keep observed behavior distinct from inferred implementation details.

## Implement and compare

Build the chosen layout, type, assets, and state changes using the project's components and original, user-supplied, or appropriately licensed assets. Carry a selected component across its real states and responsive sizes. For an original interpretation, build a signature moment that pushes a named quality further and check it alongside the surrounding design. Compare task flow and craft while checking the rendered interface has its own visual identity.

Rerun the coverage table through the delivered product's normal entry points. For each in-scope row, observe the action, its outcome, and the applicable visual, device, or recovery behavior. Record the build location and result evidence. Recheck the references and their surrounding flows for missing rows, then implement and replay any recoverable in-scope gap. Report remaining exclusions, blocked states, and verification limits where they change what the user can expect.

For an authorized exact match, build responsive behavior from the measured rules. Capture the reference and result from matching viewport, scroll position, and interaction state, then align them side by side or use an overlay and image diff. Inspect large layout differences first, then type, edges, images, and close-up detail. Replay the interaction and compare timings and intermediate states before claiming parity.

When improvement is also requested, verify the matching baseline first. Change the parts the brief calls out and recheck the affected states. A screenshot covers the state it depicts. Report unexplained differences, inaccessible states, or missing assets that materially limit the result.
