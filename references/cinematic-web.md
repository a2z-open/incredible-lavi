# Direct a cinematic website

Start with the thing the visitor came to see. Write one sentence in which their action changes that thing. Turning an aperture ring changes the opening between the blades and the light reaching the image. That sentence gives the artist, engineer, and reviewer the same shot to work on.

## Direct the opening

Build the opening without interface copy first. Pick the instant at which a viewer can see something happening. In [Kīlauea](../assets/studies/kilauea/index.html), molten droplets break from a crest, a cut finds the geologist watching, and a later wide shot reveals where the bright seam sits in the lake. The time and place belong to the [source footage](../assets/studies/kilauea/source.md). Frame each shot for the phone around the same action. Play through the cut in both aspects.

For a visitor-operated scene, identify the gesture that changes the subject and make it available in the opening. Try the actual light control in [Lightfold](../assets/studies/lightfold/index.html). For a film already in motion, a pause control is useful. For a piece that needs sound to begin, “Listen” can start the recording directly. Traverse the gallery and the work in order on a phone. One clean opening should carry the visitor into the experience.

Set the real title as a credit outside the image and try another treatment integrated into a meaningful part of the shot. Compare the native spacing, weight and size against the same moving material, including its brightest moment. Keep the treatment that draws the eye to the intended event. Use first, middle and final frames as a contact sheet, then watch the uninterrupted passage with sound off. Hold a shot long enough to read the action before cutting. On reduced motion, let the viewer select those authored frames or start the film deliberately.

Open the local [Aperture study](../assets/studies/aperture/index.html) in a browser. Follow the lens from the opening into the iris, reverse partway, then operate the last control. Inspect its source when the brief needs that behavior. For another subject, choose the discovery afresh. A continuous push into a lens makes sense because the significant part is inside it. A garment might earn a turn that reveals how the back fastens. A quiet photographic essay might earn a cut.

## Compose the pivotal shot first

Sketch what can be seen before the change, at its most revealing point, and after control passes back to the visitor. For each frame mark the subject, a landmark that carries across the cut or move, the light, the edge where words can sit, and what becomes newly legible. Give copy enough time and space to be read while the camera is at rest. Compare a continuous move with a deliberately composed cut using the same material. Choose the one that explains the subject at its actual screen size.

Decide how the camera and artwork behave in portrait while acquiring the assets. A dark recess for type in a landscape photograph may disappear in a center crop. Move type outside the picture, render a portrait plate, or change the camera path when the landmark would slip out of frame. Check a short landscape window as well as a narrow phone if a scene is pinned. Keep the exit, next section and first usable control in the storyboard.

## Use a medium the material supports

| What the visitor needs to see | A suitable implementation and its cost |
| --- | --- |
| Hold on several precise moments in a filmed or rendered move | A frame sequence gives direct access to each image. Compose the holds and both aspects before export. Load the poster and nearest useful frames first. Budget transfer and decoded memory separately, and handle a missing intermediate frame. |
| Read depth in one illustration | Use a few aligned layers with extra painted material beyond moving edges. Preserve a common origin, stage crop and occlusion order. Check the furthest separation for holes. |
| Inspect a mechanism or change it continuously | Use a live model or a procedural drawing with an actual state variable. Share it between the object, readout, and control. Give expensive 3D scenes a same-subject still or illustrated fallback for an unavailable context. |
| Watch a shot at its intended pace | Use video with a poster, an appropriate crop and a visible playback choice where needed. For seeking, measure the real encoded file on a representative browser before committing the central move to it. |
| Follow position, order or comparison | An annotated map, SVG path, or typographic change can carry the sequence. Place labels at the decision and test their position after reflow. |

Give each property one owner. For a scroll-bound shot, derive the frame, physical pose and accompanying labels from the current scroll position within the scene. Anchor holds and cuts to meaningful points on that timeline. Reading scroll once per frame or using a native scroll timeline keeps the result reproducible after a jump, reverse, resize or restored scroll position. Time-based ambient movement can run separately when it contributes information. Use the project's existing scroll implementation when it already owns the page.

For a scene that hands control to the visitor, inspect [Paper Sky](../assets/studies/paper-sky/index.html). The scroll composition and the playable landscape share a subject. Establish which input moves the camera in each state, and how to pause, exit or resume without an accidental jump. This technique also fits a tour that opens a map or a product film that hands over to direct inspection.

When the brief invites both watching and experimenting, let a first-time visitor find the direct control from the opening. Try one operable control beside the subject and a clearly named shortcut to the full instrument. Compare how quickly someone changes the subject and whether the guided sequence is still easy to follow. The phase captions should direct the eye to what changed in the artwork. A fixed exhibit title can stay small enough to leave that space to the current discovery.

When explaining a real signal or physical change, choose a visual that can show the claimed difference. A waveform can show a sound getting quieter. A shared frequency scale can show its higher tones dying away. Derive the evidence from the actual material and use comparable axes, lighting, framing or normalization. On a phone, keep the two decisive views near enough to compare, or allow a direct switch in the same frame. Carry a visible landmark through the transition from the object to its evidence.

For an experience with excerpts, use one playback state across all of its controls. Each visible trigger should communicate which excerpt is active and let the user repeat or interrupt it as the brief promises. On the real asset, measure the start and end of a short excerpt, follow it immediately with another, then return to the first. Check silent reading and reduced motion separately. A meter animation and a correctly changed button label provide visual evidence, while the media clock establishes what actually played.

Keep normal scrolling, links, focus and selectable text usable through the scene. Render important copy in the document so it can be read during asset loading and in browsers with limited graphics. For reduced motion, offer composed stills, direct state changes or a user-operated control that communicates the same discovery. A slower camera flight can still cause discomfort. [W3C guidance on interaction-triggered animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

## Build the scroll so it cannot stall

- Run one animation loop for the page. Each scene reads its own progress and writes styles directly. Nothing goes through framework state while the page scrolls.
- Write each scene's choreography as windows of progress at the top of the file, one per beat, and ease inside each window. Never put a CSS transition on a property the loop writes; the two fight and the motion lags.
- Pin with `position: sticky` and size stages in `svh`, so mobile browser bars do not change their length mid-scroll. An ancestor with `overflow: hidden` or a transform breaks the pin. Stop sideways scrolling with `overflow-x: clip` on `html` and `body` instead.
- To let the visitor scrub a film, draw an image sequence to a canvas rather than seeking a video. Setting `currentTime` on every tick triggers seeks that lag and drop frames under fast scrolling. Load the poster, then every 32nd frame, then fill in, so a fast scroll always finds a frame nearby. Mind decoded memory: an `ImageBitmap` keeps its pixels, about 5.8 MB at 1600 × 900. Lift the loading screen once a spread of frames has decoded, and stop waiting after a few seconds.
- Map scroll to film time through a monotone curve with flat stretches, so the film holds still while copy is on screen and travels between holds.
- Cut a layered scene from one render, with every layer at the same canvas size, so the layers stay registered at every viewport. Place the title between the middle and near layers so the foreground passes in front of it. Move far layers slowly and near layers fast.
- End a pinned stage with a solid band of the next section's color, so the page continues without a seam.
- A smooth-scrolling library is optional, and belongs in a cinematic piece rather than a product or business site. If you use one, keep the native scrollbar, keyboard, anchors and find-in-page working, and switch it off under reduced motion. Never take over the scroll position or snap the page section by section; that reads as dated and fights the reader.
- When an effect touches the interface, such as rain hitting a button, light sweeping a panel or glass bending the scene behind it, measure the real controls after layout, font loading and every resize, and attach the effect to that geometry. Labels, focus and hit areas stay in the document above the effect. Drive the subject, the light and the reveal from one clock so nothing ends out of step. Check that end states settle exactly at 30, 60 and 120 fps, and that the controls still work by keyboard with WebGL off.

Adapted from the scroll patterns in [Scrolltide AI Studio](https://github.com/scrolltide/ai-studio-skill) and the [Exuvia interaction skills](https://github.com/MengTo/Skills#exuvia-interaction-skills).

## Verify the transition itself

Open [Aftertone](../assets/studies/aftertone/index.html) on a phone-sized screen. Compare the attack and fade at the same frequency scale. Start the first second at the listening station, then try the same excerpt from its field note. The visitor is listening to one bell in both places. When the subject is different, decide which observation should survive that change in view.

Capture the establishing view, either side of the important change, the hold and the handoff at desktop and phone sizes. Add checkpoints around a short event instead of relying on five equally spaced screenshots. Scrub slowly, move quickly past the middle, reverse to a previously seen frame, and change the viewport while partway through. Verify visual alignment, readable copy, the changed property of the subject, and access to the next action. Compare pixels for composition and a subject-specific result for behavior. A moving clock can change every screenshot of a stuck scene.

When a performance claim matters, profile the heaviest visible shot with the device, viewport and capture conditions recorded. Separate a slow first useful image from dropped frames after loading. The fixes differ. Check mobile input on available hardware and label emulation accurately. The bundled [browser checker](browser-checks.md) can replay scripted checkpoints, save their frames and verify visible states.
