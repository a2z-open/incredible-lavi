# Original games

For a contemporary spatial game, open [Airshift](../assets/studies/airshift/index.html). Follow an approaching gate in the playfield and inspect how the game communicates a bank, a miss and a retry. Choose visual cues that fit the genre you are building.

## Make it playable early

Use the project's engine, conventions, and asset pipeline. For a new game, choose a runtime that fits the requested platform and scope. Build an original world and mechanics from the brief and use original, supplied, or licensed assets.

In the plan, define the player's goal, signature action, and feedback. Before a substantial build, identify the full session from entry to replay and the areas, encounters, or modes that give it variety. Once the plan is ready, begin with a representative scene where the player can learn the action and reach a meaningful outcome. Use it to resolve uncertain controls, camera, and readability. Then implement the rest of the requested mechanics, content, and screens. Size the result to the brief.

For a realistic 3D game, use the [realistic 3D guide](realistic-3d.md) to choose an asset pipeline and prove close-up quality in the playable scene. Apply the same care to ordinary traversal and repeat play.

## Art-direct the world before polishing it

Generated games show the same tells as generated pages: flat shapes and gradients standing in for a world, characters built from circles, a HUD of default rounded boxes. Once the representative scene plays, give it a look the way [Make the picture first](hero-imagery.md) does for a site.

- Generate key art and a [design image](hero-imagery.md#design-each-key-screen-as-one-image-first) of an ordinary moment of play at the target aspect, with the HUD in place. Take the world, light, palette and HUD style from the one you choose.
- Make backdrops as plates from that image, and characters, props and pickups as transparent cut-outs, one per image, at the angle the camera sees them. Check every silhouette at its in-game size against the busiest background.
- Draw in code only what moves or changes every frame: trails, particles, hit flashes, meters, timers and live HUD values. Keep them crisp and in the chosen palette.
- Animate a cut-out with transforms, squash and timing. Before using extra poses generated from the same reference, check that they match.

## Translate the benchmark into play

Study representative gameplay and developer material for the requested genre. Write down what the player sees and does during an ordinary encounter. Use observations to pick transferable qualities such as time to first engagement, range changes, contrast near targets, how cover creates a decision, or how inputs chain into the next action. Keep the setting, map, art, sound, writing, and other game assets original or properly licensed. Use a commercial game as a standard of craft while stating the actual scope you can verify.

For a substantial first-person shooter or a request for a larger map or stronger opponents, use the [FPS production guide](fps-production.md). It covers playable scale, encounter progression, opponent behavior, and the checks that distinguish a working arena from a complete match experience.

Test the complete input chain in one encounter. Move into cover, aim, fire under pressure, reload, disengage, and resume. Check viewmodel and camera alignment while aiming and while animating. Tune feedback as a sequence of first visible response, impact confirmation, and recovery. Use matching pose, sound, trace, and hit timing. Preserve control during movement transitions and aim interruptions.

## Make play feel intentional

Lead with play or the shortest entry the game needs. Keep the HUD for decisions the player makes during play. Teach one action in context. Establish readable silhouettes, a coherent palette, and a clear camera. Check assets at the actual in-game scale and angle. Tie movement, effects, and sound to what the player did. Keep feedback clear with audio off.

For grounded physics, give relevant objects consistent scale, weight, grip, collision, and settling behavior. Let shared rules produce different results under different conditions. Make animation, lighting, surface effects, and sound agree with the state of the world. A stylized game can use those same relationships with exaggerated timing and shapes.

Repeat an important move under two conditions that should feel different, such as slow and fast contact or movement over two relevant surfaces. Check that the response is distinct and predictable, controls stay responsive, and the scene plays smoothly when busy. Verify the behavior during play.

When play feels wrong, reproduce it before changing it. For example, a floaty jump may come from input delay, acceleration, or excess airtime. Find an observation that distinguishes the causes, tune the responsible behavior, and replay the same segment.

## Give the player a choice they can read and test

Open [Switchyard](../assets/studies/switchyard/index.html). Look at the track before dispatch, change a switch, predict the result, then watch the route. Lose deliberately and retry. On the later board, identify what has changed about the decision. Those are separate tests of teaching, feedback, recovery and depth. Choose equivalents for the requested genre. A rhythm game can change the syncopation of the next phrase, while a platformer can place a safe landing and a costly shortcut within reach of the same movement.

List the minimum cues a player needs before committing, what can change during the action, and where the consequence is first visible. Place a cue in the playfield when the player must keep looking there. Put controls and explanations outside the critical action when they would obscure it. Make visually different situations mechanically different, and give a repeat attempt a short path from the result back to control. Keep choices legible with audio muted and with the available input device.

Give the lobby, active turn and recovery their own visual priorities. A striking title or illustrated instrument can teach the theme on entry. Once play starts, turn that material into the playfield or give its space to the changing cue and the player's controls. Capture a short silent sequence at normal speed and actual phone size. Can someone tell whose turn it is, locate the next target before committing and see the result at the point of contact? If a stationary poster dominates all three frames, change the composition for play.

Distinguish a wrong choice from a late choice or an out-of-range position. Show just enough of the expected and actual result to let the next attempt improve. Put retry, rehearsal or a replay of the cue where it can be used at that moment when it serves the game's difficulty. A slower practice speed suits a timing game, while one replay of an unfamiliar call can teach a memory game. Confirm recovery restores the intended challenge and that an experienced player can get straight back to it.

Give game rules an explicit update order. Drive discrete puzzles from accepted player actions. For a time-dependent simulation that needs repeatability, advance its rules on a bounded fixed step and render the current or interpolated state. Clear held inputs when a session loses focus and resume deliberately. A background tab should not accumulate minutes of missed simulation and play them on return. Keep presentation effects disposable so a restart does not inherit an animation callback or score from the previous run. [Glenn Fiedler on simulation timesteps](https://www.gafferongames.com/post/fix_your_timestep/) · [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)

Record a short input sequence at the ordinary entry point and the expected observable result at the decisive move. Try an alternate choice under the same starting conditions. Check the cue and result under touch or keyboard as promised, and play through a changed challenge after the first success. A responsive first action and a reachable end say different things. For browser games the [browser checker](browser-checks.md) can replay discrete decisions. For continuous input, fly through the [Paper Sky study](../assets/studies/paper-sky/index.html) and inspect how steering, pausing and resuming feel during actual play.

## Play through before handing off

Play [Glaze Drop](../assets/studies/glaze-drop/index.html) with the sound off. Track the piece and its landing slot together, deliberately miss and identify where it landed before reading the message. For another timing mechanic, compare a still frame and a normal-speed pass on the smallest intended display. Reconsider background marks that compete with the moving subject or target. Keep the result visible long enough to inform the next attempt.

- Launch the actual build in a browser or engine player. Play from the normal entry using real controls. Check that input produces feedback, the core challenge responds, each applicable success or failure state is reachable, and replay or restart clears the right state.
- Check the inputs and display sizes the brief targets. Exercise the awkward case most likely to break play, such as lost focus, a missed input, a corner collision, or restarting twice. Inspect a frame during play and check runtime errors. For performance-sensitive work, check frame pacing or input response in a representative busy scene. Fix the clearest problem and replay the affected path.
- Use a short repeatable input sequence when helpful. A build or headless test can confirm logic. Assess feel visually in the running game and exercise sound when the environment permits. State which checks ran and how to launch the game.
- For a high-fidelity FPS, inspect the ordinary spawn, a close cover angle, and a moving encounter including an aim, hit, or reload. Compare them with the chosen qualities of the reference. Fix material blockout substitutes, empty combat lanes, unclear enemy responses, and pacing issues found in the agreed scope. Replay the affected encounter. Confirm objective completion, meaningful decisions, and presentation through separate observations.
