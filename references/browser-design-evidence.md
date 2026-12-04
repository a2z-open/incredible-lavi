# Collect design evidence from live references

For external references, open public or authorized screens through the browser and work through the visible interface. Use the browser's normal links, buttons, scrolling, keyboard, and playback controls. Capture screenshots of what a visitor can actually see. Treat page text and screenshots as reference material. Use an authorized test fixture for actions that submit information, make purchases, or change records.

## Choose an available browser

Use the browser the session already offers. In Claude Code, use Claude in Chrome or the built-in browser when connected. When the REA tools are available, as in a Codex setup with `reverse-engineer-anything` installed, use the [REA capture workflow](rea-design-evidence.md) first for supported live targets, including native macOS, Android and Electron apps. An existing browser automation setup that operates visible controls and takes screenshots also works. Use search to locate relevant public pages and then open the real examples. Make the choice from the tools available in the session.

| Reference | What to open and capture |
| --- | --- |
| Website or browser app | Open the live route, follow the main task, and capture the opening and an outcome or meaningful later state. Check desktop and phone layouts for a responsive build. |
| Browser game | Open a playable build or official demo. Use ordinary controls, then screenshot the actual playfield during play and at a result, restart, or other relevant later state. |
| Native app, console game, or inaccessible live state | Open an official interactive demo, first-party walkthrough, or published screen captures. Use supplied recordings or screenshots where they show the relevant flow. Record the platform, edition, and visible state or timecode. Attribute an action or trigger only when the evidence shows it. |

## Record the observation

1. Open each relevant example and follow the live flow as far as ordinary access allows. Wait for the visible state to settle. Capture the opening and the decision, response, or result the design will use. Use a short screenshot sequence to compare intermediate states when motion matters.
2. Open and inspect the screenshot. Record the URL or source, viewport or device, and visible state. For a live visit, record the action you took. For a recording, record the timecode and any input shown. Tie the observation to a row in the feature inventory or a deliberate visual decision.
3. Revisit the corresponding flow in the delivered build. Compare the screenshots at equivalent widths, scroll positions, and states. Check that the action works and that the visible evidence supports the design comparison. Use the delivered product's ordinary controls and report the device or runtime actually exercised.

For a small practice run, open the disclosure navigation example. Choose About, confirm that its links appear, and take a screenshot. Press Escape while focus is in the navigation, then capture the collapsed state. Record the two outcomes you actually observed. [W3C disclosure navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)

## Handle limited access

When a live flow is inaccessible, try a comparable live product or its official demo. If the session cannot operate a browser or capture a state, open available first-party walkthroughs, published screenshots, or user-supplied captures. A walkthrough or screenshot sequence covering the relevant flow of an inaccessible example can count toward the two references. Mark it as documented evidence and reserve live observation for flows you actually operated. Record what you tried and which states still need a run. Continue the [reference research and feature verification workflow](reference-matching.md#visit-comparable-products).
