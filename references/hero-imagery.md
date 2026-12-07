# Make the picture first

The owner's verdict, December 2026: pages whose main picture was drawn in code read as AI slop. That covered an SVG mug and a canvas star field, however clever the interaction. Every reference the owner calls modern is carried by one art-directed image: a photograph, a 3D render or a painting. The type works with that image, and the layout around it stays simple. So for a new site, landing page, product page, campaign, image-led app screen or game, make the key images and a design of each key screen before writing layout code.

Use supplied photography when the brand has it. Generate when it does not. Skip this guide for working tools where the data or the document is the picture.

## Use the host's image generator

- **Claude Code with the `codex-image` skill.** Load the skill and follow it. It runs the Codex CLI with the built-in image tool on the user's ChatGPT login and saves a PNG into the folder you name. Allow up to three minutes per image. Add `-i <file>` to edit an existing image.
- **Codex.** Use the built-in image generation tool.
- **Another host.** Use the image tool it provides.

If no generator is available or it fails (for example, the workspace is out of credits), stop and tell the user. Ask for photographs, or for approval to use licensed stock. A labeled gray placeholder can hold the space while you wait. Never ship a code-drawn object, a flat vector stand-in or a decorative canvas as the main picture.

**What the generator does (checked December 2026 with `codex-image`):**

- **Sizes.** Asking for 3:2 returned 1536 × 1024, and 2:3 returned 1024 × 1536. Ask for 3:2, 2:3 or 1:1, and crop to 16:9 or 9:16 in the page. A 1,536 px image fills a 1440 px desktop only at 1×, so a full-width photograph looks soft on high-density screens. When one must fill the width, upscale it with a dedicated upscaler if the host has one and inspect the result at full size for invented detail; otherwise say at handover that it ships at 1×.
- **Transparency.** Asking it to "edit the attached image: isolate only the [object] … on a fully transparent background" gave RGBA cut-outs with clean edges. Their alpha peaked at 251 to 254, never fully opaque, and left a faint haze around the object, so set alpha below about 20 to zero and above about 238 to full before use. Ask for one object per image: on a sheet of several, each crop picked up pieces of its neighbours.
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

## Design each key screen as one image first

For a site's first screen, a key app screen, or a game's title and play frames, generate the finished design as one image before writing layout code: the picture, the real words in place, the character of the type, the interface and its colors. A design image settles composition, scale and color together. Those were exactly what the earlier test builds got wrong: a timid title, a pale panel that looked like another app, a muddy fade from photo to interface. This workflow was checked in December 2026 with `codex-image`:

1. **One screen per image, at full size.** Ask for a desktop first screen at 3:2 or one phone screen at 2:3, drawn flat and front-on, with no device frame, browser chrome or perspective. Give the real copy word for word, where each element sits, the character of each face ("a heavy condensed grotesk", "a light italic serif numeral"), and the palette rule "every interface color is sampled from the photograph". Headlines, navigation, a sentence and button labels came back crisp and correctly spelled. Make one image per screen or section. Never shrink a whole page onto one board, and never crop a section out of a board; generate that section again on its own. Make two or three designs with different compositions and choose with the [checks before handing over](modern-direction.md#check-before-handing-over).
2. **Make the plates from the chosen design.** Attach it with `-i` and ask for only the photograph, with no text, interface, frame or border. The plate kept the scene, light, grade and calm zones, with small changes to minor props. For a subject in front of type or a product on a stage, ask for each object alone as a transparent cut-out ("edit the attached image: isolate only the bottle …"), then clean its alpha as described above.
3. **Read the design like a specification.** Scale it to the target width and note each element's position and size, the text sizes and the gaps between groups. Sample colors from its pixels. For display type, set three to five candidate faces beside a crop of the design's lettering and keep the closest. In the test, the design's numeral matched a Garamond italic, not the Didone first guessed.
4. **Build it to match, in real text.** Use the plate as the image, set every word as live text and draw the interface in CSS. Screenshot at the same width, put the two side by side, and measure the text boxes in the browser against the design. Fix every difference you can see; two passes brought the test screen within a few pixels. The design's proportions are approximate (a phone screen asked for at 9:19.5 came back nearer 1:2), so match by width and let the height follow the device.
5. **Add what an image cannot hold.** States, motion, the other screen sizes, focus, real data and the [craft floor](craft-floor.md) still come from the product. The copy comes from the brief, so regenerate a design that misspells or invents words. Never ship the design image itself, or any image with words baked into it.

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

- Export WebP or AVIF at 1× and, where the source allows, 2×. Serve the desktop and phone crops through `<picture>` and set `object-position` to protect the subject.
- Preload the hero. Set `width` and `height` so nothing shifts. Show a dominant-color background while it loads.
- Write alt text that says what matters in the image, not "hero image".
- Read the type over the image by eye at the busiest crop; the sweep lists these spots as `over-media`. Add a scrim only behind the type zone, and only when the reserved zone was not calm enough.
- For subject-in-front-of-type, make the subject a transparent cut-out by editing the attached design or master image, as described above, and clean its alpha. Check the edge against both the type and the backdrop at 2×.

## Inspect for tells at full size

Zoom to 100 % before accepting an image. Regenerate, or edit with the attached image, when you find any of these:

- Hands with the wrong number of fingers or joints. Fused teeth, mismatched eyes.
- Letters or logos inside the picture, and warped geometry such as handles, rails, wheels and window frames.
- Waxy or plastic skin, identical faces in a crowd, and over-sharpened HDR halos.
- Generic "epic" light that could belong to any brief, and product details that change between variants.
- A yellow cast over the whole frame, which designers surveyed in 2026 named as a tell of generated images. Correct it to a neutral white point unless the scene's own light is warm, and match the white point across a set.

## Stay honest

- A generated image of a real business's product misrepresents it. Mark such images as concept placeholders, in the page source and in the handover, until real photographs replace them.
- Do not generate real, identifiable people, celebrities, or trademarked products and logos.
- Generated people are fictional. Never present them as customers, staff or testimonials.
