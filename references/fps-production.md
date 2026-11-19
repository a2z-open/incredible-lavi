# Substantial first-person shooters

Use this guide for a broad FPS build or a rebuild that the user rejected for feeling small, repetitive, or easy. Match the requested mode, perspective, and quality goals. Study ordinary gameplay from the named reference. Pull out the qualities that matter to this build and implement them with original maps, models, sound, and presentation.

## Commit to the playable scope

Before polishing, sketch the full session and the connected areas that support it. Mark spawns, landmarks, routes, elevation, cover, objectives, and where a fight can start from either direction. Write down how long it should take to reach first contact, cross the map using the normal routes, and finish the session. Choose targets from the requested feel and the measured walk or sprint speed. Compare them with the reference when you can inspect equivalent play. Treat reachable space and its gameplay as the measure of scale.

For a big-map brief, build several distinct places the player can enter and fight through. Give each a purpose and a different spatial problem. An open approach could reward long sightlines, a service interior could reward quick turns, and a raised crossing could offer a vulnerable shortcut. Make alternative paths useful for different reasons. Connect them with visible landmarks, playable transitions, and reasons to revisit areas from another angle. Keep the distant backdrop clearly beyond the play boundary.

Use the blockout to test routes from opposing spawns or directions. Confirm lanes lead somewhere useful, jumps and stairs are traversable, and sightlines break where cover promises. Expand the playable world and encounter plan before spending the remaining work on props or lighting. Carry the best scene's asset, sound, and animation quality through the areas players actually use. On the web, budget the busiest moment early and use spatial culling, instancing, level of detail, or staged loading as needed.

## Make a full match change the player's decisions

Choose a mode that serves the brief. If the brief is competitive, build its scoring, spawn or respawn rules, time pressure, and win condition. Use opponents that can contest space and objectives. If the brief calls for real online matches, include a real session and verify it from separate clients. Use clearly labeled bots when building solo play or practice.

Give the opening, middle, and ending different pressures. Make routes, cover, spawn angles, objectives, and enemy roles change what the player sees or does as the match progresses. In an authored mission, place encounters in spaces with distinct approaches and purposes. In a repeatable match, let objective control and spawn flow change the important fronts. Increasing enemy count, health, or speed at the same position is a difficulty adjustment. Add a new decision wherever the brief calls for deeper play.

## Build opponents that behave like opponents

Give bots a bounded model of what they can see or hear and what they last knew. Lose and reacquire targets through actual line of sight and evidence. Use warning cues, aim buildup, reaction time, bursts, and cover to give the player a readable chance to respond. Make pressure come from movement, positions, and decisions instead of permanent knowledge or perfect aim.

Give each important role an observable behavior. A defender can hold a sightline while an objective is active. A mobile opponent can break off and take another legal route when a lane is held. An exposed bot can retreat, reload from cover, or rejoin from a different angle. Change priorities when a player changes route, disengages, or starts taking the objective. Set navigation fallbacks and time limits for blocked routes so an enemy can recover on its own.

## Verify the scope before calling it finished

- **Scale.** Walk the main route and each intentional alternative with the actual player controller. Check cross-map travel time, playable interiors or elevation, route connections, and landmark visibility. Confirm the requested breadth from completed spaces and interactions.
- **Variety.** Play from the normal start to the finish and restart. Sample opening, middle, and late fights across different areas. Identify the decisions that changed. A victory screen, extra waves, or a polished screenshot alone gives no evidence about encounter variety.
- **Opponents.** Replay a direct push and a flank or retreat from the same starting state. Observe whether opponents search the last known area, reacquire after a visible cue, reposition around cover, and contest the objective as designed. Check that they neither get stuck nor shoot through blocked sightlines. Adjust one repeated or unfair response you find and replay it.
- **Feel and presentation.** Capture ordinary play in at least two distinct environments and during a contested moment. Inspect the camera, viewmodel, reload, impact, audio cues, collisions, and pacing from player height. Use REA for live browser evidence when requested or useful and retain the tool result that proves the capture. Replay with the intended input and display.

Keep verification proportional to the brief. Report the actual playable scope and evidence in a short handoff. If a requested area or mode has only reached blockout, implement it before completion or identify the concrete blocker.
