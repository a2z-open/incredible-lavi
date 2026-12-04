# Make the picture first

The owner's verdict, December 2026: pages whose main picture was drawn in code read as AI slop. That covered an SVG mug and a canvas star field, however clever the interaction. Every reference the owner calls modern is carried by one art-directed image: a photograph, a 3D render or a painting. The type works with that image, and the layout around it stays simple. So for a new site, landing page, product page, campaign or image-led app screen, make the key images before designing the layout.

Use supplied photography when the brand has it. Generate when it does not. Skip this guide for working tools where the data or the document is the picture.

## Use the host's image generator

- **Claude Code with the `codex-image` skill.** Load the skill and follow it. It runs the Codex CLI with the built-in image tool on the user's ChatGPT login and saves a PNG into the folder you name. Allow up to three minutes per image. Add `-i <file>` to edit an existing image.
- **Codex.** Use the built-in image generation tool.
- **Another host.** Use the image tool it provides.

If no generator is available or it fails (for example, the workspace is out of credits), stop and tell the user. Ask for photographs, or for approval to use licensed stock. A labeled gray placeholder can hold the space while you wait. Never ship a code-drawn object, a flat vector stand-in or a decorative canvas as the main picture.

**What the generator does (checked December 2026 with `codex-image`):**

- **Sizes.** Asking for 3:2 returned 1536 × 1024, and 2:3 returned 1024 × 1536. Ask for 3:2, 2:3 or 1:1, and crop to 16:9 or 9:16 in the page.
- **Transparency.** Asking it to "edit the attached image: isolate only the [object] … on a fully transparent background" gave clean RGBA cut-outs. Confirm the alpha channel before using one.
- **Consistency.** Attach the chosen master image with `-i <file>`, placed after the prompt (before it, the flag swallows the prompt), and begin with "Using the attached photograph as the reference for the same [objects, setting] …". The objects stayed identical across new framings, a phone crop and the cut-outs.
- **Speed.** Each image took one to three minutes. Several runs can go in parallel in the background.
- **Credits.** If the account runs out, every call fails with "out of credits". Tell the user and wait; do not draw the subject in code instead.

## Write the prompt like a shot list

Name each part, in this order:

1. **Subject and moment.** The exact thing happening, ideally the signature mechanic caught mid-action: "a cyclist's front wheel slicing through a puddle, spray caught mid-air".
2. **Camera.** Lens, angle and distance: "50 mm at eye level", "overhead flat-lay", "telephoto from across the valley".
3. **Light.** Source, direction and time of day: "north-window daylight from the left", "low golden sun behind the ridge", "a single hard spotlight".
4. **Material.** The surface detail the visitor should almost feel: oil on a chain, skin with pores and chalk on the knuckles, brushed steel, wet stone.
5. **Palette.** Colors taken from the subject. Name what to avoid: "not oversaturated", "no teal-and-orange grade".
6. **Composition with a type zone.** Say where the headline will sit and what is behind it: "the left third is calm, out-of-focus warm-grey wall for white type".
7. **Aspect ratio for each crop.** 16:9 or 3:2 for desktop, 4:5 or 9:16 for phone. Generate the phone version separately when its crop would lose the subject.
8. **Exclusions.** No text, letters, logos or watermarks. No extra fingers, plastic skin or duplicated faces.

Generate three or four variants with different framings. Choose by putting the real headline and action over each one at both sizes, not by judging the bare image. Record the final prompts in `DESIGN.md` so later images match the set.

## Hero patterns from the owner's board

Images 19 to 21 in the [screen reference collection](screen-reference-collection.md#image-led-heroes-and-app-cards) show these patterns.

| Pattern | Image to make | How the page uses it |
| --- | --- | --- |
| **Full-bleed scene with the task on it** | A landscape or interior photograph with real depth, such as a train crossing a viaduct at golden hour. | A short headline in a reserved corner. A booking bar, search field or product card sits on the photo as the first action. |
| **Subject in front of giant type** | A cut-out portrait or object on a transparent or plain background, plus an optional back plate. | Huge letters sit behind the subject and the subject breaks them. Stack three layers: background, type, subject. |
| **One glossy object on a color field** | A rendered product or symbolic object with real material: a marbled sphere, a capsule cut away to show its contents, a jar, a card. | A saturated or deep field color pulled from the object. The object overlaps the headline. A grotesk headline with an italic serif second line. |
| **Material over a portrait** | A clean, well-lit portrait. | CSS or SVG adds the material in the browser, such as fluted glass slats, halftone dots or cross-stitch pixels, revealing part of the face. |
| **Painted world** | A painterly scene with atmosphere, such as temples above clouds, a classical sky with doves or an enchanted forest. | For culture, games and storytelling. Bold uppercase or classical serif type in the calm quarter. |
| **Landform carrying data** | A sculpted 3D landscape, such as a grassy hill or eroded stone. | Three glass stat cards float on it with real figures and units. |
| **Photo cards in an app** | Saturated editorial photographs of people and places, one per post. | Large squircle cards, story avatars in pill frames, and a floating pill tab bar on a dark shell. |

## Put it in the page

A blind reviewer compared the first image-led test builds with board images 19 and 20 and rated them from "belongs in the grid, only just" to "borderline". These were the weaknesses it named, written as rules:

- **Fill the calm zone with type.** A modest headline over a strong photograph read as timid, and the empty dark third as dead space. Set the headline two to three times a default page title, in a display face with character, until it owns the zone the image left for it.
- **Give the first screen to the image and one statement.** The headline or the single reading shares the screen with the picture and one action. Lists, timelines and secondary cards start below the fold or only peek at the bottom edge.
- **Join photo and interface with a clean edge.** A deliberate panel or a hard crop works. A muddy gradient from the photograph into a flat background color does not.

Then prepare the files and check the result:

- Export WebP or AVIF at 1× and 2×. Serve the desktop and phone crops through `<picture>` and set `object-position` to protect the subject.
- Preload the hero. Set `width` and `height` so nothing shifts. Show a dominant-color background while it loads.
- Write alt text that says what matters in the image, not "hero image".
- Read the type over the image by eye at the busiest crop; the sweep lists these spots as `over-media`. Add a scrim only behind the type zone, and only when the reserved zone was not calm enough.
- For subject-in-front-of-type, make the subject a transparent cut-out by editing the attached master image, as described above, and confirm the alpha channel. Check the edge against both the type and the backdrop at 2×.

## Inspect for tells at full size

Zoom to 100 % before accepting an image. Regenerate, or edit with the attached image, when you find any of these:

- Hands with the wrong number of fingers or joints. Fused teeth, mismatched eyes.
- Letters or logos inside the picture, and warped geometry such as handles, rails, wheels and window frames.
- Waxy or plastic skin, identical faces in a crowd, and over-sharpened HDR halos.
- Generic "epic" light that could belong to any brief, and product details that change between variants.

## Stay honest

- A generated image of a real business's product misrepresents it. Mark such images as concept placeholders, in the page source and in the handover, until real photographs replace them.
- Do not generate real, identifiable people, celebrities, or trademarked products and logos.
- Generated people are fictional. Never present them as customers, staff or testimonials.
