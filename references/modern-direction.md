# Modern direction

Use this guide when the owner asks for modern work, for an open visual brief, and for any piece that has to still look current in 2027. Here, modern does not mean a particular look. A modern piece shows one specific subject, gives the visitor one thing to do to it, and is crafted in every ordinary state. Looks that rely on effects with no subject behind them age within a season.

The evidence comes from what the owner sent and what curated galleries featured in late 2026: the owner's [screen reference board](screen-reference-collection.md), a prompt library of premium sites that publishes daily, the recent.design and Awwwards feeds, and campaign sites such as Shopify Editions. One pattern stood out. In that library, the oldest entries are named by category and look ("AI hero, dark, glass, video"). The newest are named by brand, a single object or scene, and the one mechanic it performs. The first kind already reads as a template. The second kind does not.

**Start from the picture.** The owner rejected test pages whose main pictures were drawn in code, an SVG mug and a canvas star field, as AI slop. Every opening the owner calls modern (board images [19 to 21](screen-reference-collection.md#image-led-heroes-and-app-cards)) is carried by one art-directed image, and the type does one bold thing with it. Make that image first with the host's image generator or supplied photography, as [Make the picture first](hero-imagery.md) describes, then design the page around it. The mechanic and the craft below build on the image. They cannot replace it.

## Name the piece in one line

Before choosing colors or type, write a signature line: **name — subject — mechanic.** For example, "Tidemark — a ferry ticket you tear along its perforation to board", "Kiln — a glaze that shifts from raw to fired as you scroll through the firing", "Ledger — a balance that stacks as coins when you save". These examples show the form only; do not reuse them. Put the line at the top of the [direction statement](planning.md#write-the-shared-plan).

Test the line twice. Swap in another subject: if the mechanic still fits, it is decoration, so find one that belongs to this subject's material, process or use. Remove the mechanic: the page should still name and show the subject clearly. Both tests must pass before building.

## Moves that read as current

Choose one lead move and at most two supporting ones. Each must come from the subject or from a change of state.

| Move | What it looks like | Use it when | Keep it honest |
| --- | --- | --- | --- |
| Art-directed image | One photograph, render or painting at full bleed, made for this brief: a scene with depth, a portrait, a world. The headline sits in a zone the image was composed to leave calm. | Almost every site, campaign and image-led app screen. | Generate or supply it following [the imagery guide](hero-imagery.md). Inspect it at 100 % for tells. Serve phone and desktop crops. |
| Object stage | One rendered or photographed object with real material: glass that refracts, glaze lit from inside, brushed chrome. It sits on a lit stage, and selecting it carries the same object into a product view. | The product has a physical presence worth inspecting. | Without a photograph, generate a product shot with a transparent background following [the imagery guide](hero-imagery.md), or render it in real 3D with the [3D guide](realistic-3d.md) when visitors must turn it. A drawn vector stand-in reads as slop. Judge the material at final size. Keep a still in the same crop for low-end devices and reduced motion. Price, variant and add-to-bag stay readable beside the object. |
| Scroll film | Scrolling scrubs a frame sequence or moves a camera through one scene, in named chapters. | A place, process or journey unfolds in order. | A poster frame first. Chapter stills when motion is reduced. A chapter list that jumps directly. A preload budget. |
| Material cut | The subject's own material makes the transition: paper tears, slats split an image into lines, ink soaks, fog lifts, a print burns off. | The material is the brand's own, such as a paper studio, a lodge built from slats or a print shop. | Never borrow a material the subject lacks. The cut lasts under a second unless it is the story. |
| Type in the scene | The subject crosses giant letters, a title is masked by the scene, a dot-matrix or pixel numeral, a grotesk line with one italic serif word. | The words are short and the subject has a strong silhouette. | Real text in the page. Check readability by eye where it overlaps imagery (the sweep lists these spots). At most one italic accent per screen. |
| Instrument | One reading drawn as a dial, arc, ring, fill level, ruler or dot-matrix numeral, with its unit, status and next step. | A phone or widget screen exists to show one value: recovery, balance, temperature, time left, battery. | The number is the subject, so give it the size. Explain it in plain words underneath ("Steady — a light run is fine"). Draw the instrument crisply in code, but set it on an image-led screen: a generated scene, a rendered object or a portrait behind or beside it (board images 06, 14 and 21). The screen's atmosphere is never a code pattern. |
| Living control | Indicators that bend toward the target, buttons that stretch like liquid, a stepper that swells, a carousel that folds into the navigation, shared-element transitions between views. | The motion explains where something went or what it became. | Spring physics, interruptible by the next input, and the [timing floor](craft-floor.md#motion). The same outcome with motion off. |
| Agent presence | A character or soft blob with states (idle, working, waiting for you, done, stuck), a task list that ticks off, a visible Stop control, a record of what it remembered. | Software acts on the person's behalf. | Always show what it is doing, what it needs and how to stop or undo it. Ask for a deliberate hold or confirm before anything consequential. |
| Feeling in a rare moment | Deleting crumples a receipt, closing an account burns a card, a coupon dissolves to dust, a password-strength character relaxes as the password improves. | An emotional, infrequent moment such as saving, deleting, finishing or first use. | Never on frequent actions. Undo stays available. Use it once per product. |
| Concept edition | A whole campaign carried by one idea or pun into every section: construction lines, artwork, numerals and the navigation all serve it. | A launch, edition, annual report or event. | The idea has to say something about the content. Use licensed or public-domain artwork. |
| Play | A small game in a footer or a 404 page, a dial that spins to reveal, a puzzle in place of a dull wait. | The brand can afford a smile and the visitor is waiting anyway. | Easy to skip, never on the path to the main action. |
| Quality you can choose | Before a heavy scene, the page estimates the device and offers lighter or richer presets. Component studies show their tuning controls. | WebGL, particles or video carry the experience. | The light preset is designed, not degraded. Remember the choice. |

## Recipes

Each recipe names the first screen, the move, the state after the first action and what to check. Adapt it to the subject. Do not reuse its specifics.

- **Brand or landing page.** Generate or choose the hero image first, composed with a calm zone for the headline. Open on it at full bleed, with the mechanic available immediately: tear, scrub, turn or pull it. Size the title to fill the calm zone the image was composed to leave, in a display face with character. A modest title over a strong photograph reads as timid next to board images 19 and 20. The second screen proves a claim with the product itself, such as a live sample, the real interface or an actual output, rather than three icon cards. Check that the subject is clear with the title covered, the action is visible on a phone, and the page reads in order with motion off.
- **Product or shop page.** Make a matched set of product shots, one per variant, with the same light and angle on transparent backgrounds. Show a row of objects on one stage. Selecting one carries it forward into a large view with its name, material story, swatches, a size dial or segmented control, price and add-to-bag. Changing color updates the object, the swatch, the name line and stock together. Check that an out-of-stock combination is marked before it is chosen, and that the bag count changes in view.
- **App home screen.** Make the screen's image first: a lit scene, a rendered object or a portrait that belongs to the product, like the glowing sleep panel and cookware stage in 06 or the photograph-led direction in 14. On the first screen, the image and one dominant reading fill the view, set large in a face with character. The day's list starts below the fold or peeks at the bottom edge. A plain-language status sits under it, then the next actions as a short timeline with right-aligned values. Try three directions on the same data before choosing, for example a warm full-bleed color, a dark instrument and a photograph-led version (board image 14). Where the app shows people, places or products, fill it with art-directed photography in large rounded cards (board image 21), not gray boxes or drawn stand-ins. Check the screen with long names, an empty day and a bad reading.
- **Onboarding.** A recurring character or object, generated or rendered as a finished asset, one question per screen, a progress bar and large selectable rows. The welcome may be loud, with saturated color and floating words, while the questions stay calm. Check that Back keeps answers and that Skip works.
- **Widgets and Live Activities.** Pick one encoding per job: bars for history, a ring for a dose or goal, a countdown for transit, a dial for climate, fill for battery. Show the value, unit, time and state at a glance in both the compact and expanded sizes. Check it in light and dark, tinted and clear system styles, and with the largest text size.
- **Component study.** Build the component together with the controls that tune it, such as stiffness, blur, radius and count, so the right values are found by eye and then written down. Ship the chosen values, not the panel. Check keyboard, touch, reduced motion and a long label.
- **Poster or social asset.** One object or one word, short punchy copy, a strong figure-ground relationship and a grid that a series can repeat. Check legibility at thumbnail size and that the series still varies.

## Build it to last

These rules hold regardless of which looks come and go.

1. **Meaning over fashion.** An effect tied to the subject or to a change of state keeps its value after the style moves on. An effect added for mood dates the work.
2. **Platform first, then enhance.** Use native controls and system materials in apps. On the web, write the complete page in plain HTML and CSS, then add each newer feature inside `@supports` or a feature check, so older browsers still get a whole page.
3. **Survive the user's settings.** People can now set system glass anywhere from clear to heavily tinted, reduce transparency and motion, increase contrast, force colors, choose light or dark, and enlarge text. Test each material at both ends. Glass has to read when nearly clear and when nearly opaque.
4. **Springs, not timelines.** Motion that responds to input, can be interrupted and settles physically feels current on every platform. Keep the [craft floor's](craft-floor.md#motion) durations for anything that does not follow a gesture.
5. **Color in a modern space.** Define tokens in OKLCH, use wide gamut where screens support it, keep an sRGB fallback, and check contrast in both.
6. **Type with real axes.** Use variable fonts with optical size and weight. Pair one expressive voice with one workhorse, and choose the voice by [specimen](typography.md#choose-on-real-content).
7. **Budget for the slow device.** Show a poster frame first, cap particles and texture sizes, and offer a lighter preset. Measure on a mid-range phone, not only the development machine.
8. **Readable by people, assistive tech and agents.** Real text, semantic structure and labelled controls let screen readers, translation and AI agents use the page. That structure lasts longer than any visual trend.
9. **Ordinary states get the same care.** Empty, loading, error, full, long text and the hundredth visit are where modern work usually falls apart.

## Platform facts as of December 2026

These change quickly. Recheck each against MDN, caniuse or the platform's own documentation at build time, and treat this table as a starting list.

| Feature | Status when written | How to use it |
| --- | --- | --- |
| View transitions | Same-document transitions are Baseline. Cross-document transitions are an Interop 2026 focus. | Use for shared-element moves between views. Without support, the change happens instantly. |
| Scroll-driven animations (`animation-timeline`) | Interop 2026 focus area. | Wrap in `@supports (animation-timeline: view())`. Give a static or script-driven fallback and honor reduced motion. |
| Anchor positioning | Interop 2026 focus area, carried over from 2025. | Use for tooltips and menus tied to their trigger, with a positioned fallback. |
| `contrast-color()`, `shape()`, `attr()`, container style queries, popovers and dialogs, scroll snap | Interop 2026 focus areas. A focus area does not mean every browser has shipped it. | Feature-check each one before relying on it. |
| `corner-shape` (squircle, superellipse) | Chromium 139 and later only. | Set `border-radius` first, then add `corner-shape` inside `@supports`. |
| `prefers-reduced-transparency` | Chromium and recent Firefox. Not Safari. | Use it as an enhancement that makes glass opaque. On Safari, also give glass enough tint to stand alone. |
| Apple Liquid Glass | iOS 26 introduced it. iOS 27 coverage reports a slider from clear to tinted, alongside Reduce Transparency and Increase Contrast. | Native apps should use system materials. Web imitations must be tested at the clear and tinted ends. |
| Material 3 Expressive | Android and Wear OS use shape morphing and spring motion for expressive moments. | Use the platform components and their motion tokens. Do not hand-copy values from secondary sources. |

## What reads as slop

The owner named these in December 2026. Replace each one with a real image or with real product content.

- The main picture drawn in code: CSS or SVG products, a canvas star field, particle clouds or blobs standing in for a subject.
- Flat vector illustrations where a photograph or render belongs.
- Gray or gradient boxes in place of the photography an app or shop would really show.
- An interaction carrying a page that has no image worth looking at.

## Check before handing over

- The main picture is a photograph, render or painting made for this brief and inspected at full size, or real product content.

- The signature line passes the subject swap and the effect removal tests.
- With the title covered, the subject and the first action are still clear at desktop and phone size.
- Text over imagery has been read by eye. The sweep lists those spots as `over-media`.
- Each material reads at both ends of the user's settings: clear and tinted glass, motion on and off, light and dark, normal and enlarged text.
- The light preset or reduced-motion version is designed in its own right.
- One later, ordinary state is as considered as the opening.
- Compared with the last similar piece in the project's [design memory](planning.md#keep-a-design-memory), the subject, mechanic and palette are different unless the brand requires them to match.

Sources — [Movento](https://movento.dev/) (watched public previews and tags), [recent.design](https://recent.design/), [Awwwards Sites of the Day](https://www.awwwards.com/websites/sites_of_the_day/), [Shopify Editions Winter ’26](https://www.shopify.com/editions/winter2026), [Nothing to Watch](https://nothing-to-watch.port80.ch/), [Interop 2026](https://web.dev/blog/interop-2026), [MDN prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency), [corner-shape on caniuse](https://caniuse.com/mdn-css_properties_corner-shape_squircle), [Apple: Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass), [MacRumors on Liquid Glass in iOS 27](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27), [Material 3 Expressive on Wear OS](https://developer.android.com/design/ui/wear/guides/get-started).
