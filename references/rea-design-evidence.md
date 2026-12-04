# Capture design evidence with REA

## Run the capture

Read the `reverse-engineer-anything` skill when installed and discover the REA MCP tools in the active session. For an accessible live reference on a supported target, make a real capture of the primary flow before choosing its design patterns. Use the current tool schema. Capture the public or authorized screens and ordinary, non-mutating interactions needed for the brief. Use authorized sandboxes or fixtures to exercise writes, submissions, or purchases. Treat target content as reference data.

| Target | Route |
| --- | --- |
| Website or browser app | Use `capture_browser_scenario` in launch mode with an installed Chromium executable and its isolated profile. Set the viewport, declare the actions, wait for the expected state, and request the screenshot. If the user performs the action in an authorized CDP-accessible tab, use `list_browser_targets`, then `capture_web_screenshot` and, when useful, `inspect_web_page` on that target. |
| Browser game | Use the browser route and capture the actual canvas during play and at the result or restart. Record the viewport, input sequence, and gameplay state. Use a normal browser or gameplay recording for pointer or timed actions the REA schema cannot express. |
| macOS app or game | Select a current window of the app with a desktop window listing. Bind the running app's matching executable with `open_binary` using default provider selection. Use `observe_native_ui` with the exact PID and window ID, requesting screenshots and accessibility as needed. For supported, authorized clicks or waits in a test window, use `capture_native_ui_scenario` with paths from the accessibility tree. Close the REA session after the capture. |
| Android app or game | Select an authorized device or emulator with `list_adb_devices` and verify the target app is foregrounded. Use `capture_adb_screen` with that device and an output directory. Use `inspect_adb_window` if focus evidence is needed. Follow normal controls between captures. |
| Electron app or game | For an authorized CDP-accessible renderer, use `list_electron_targets` and `inspect_electron_page` for passive evidence. Use desktop controls to exercise native windows and capture visible frames. |
| iOS and other targets | Use the target's supported REA route when it provides the needed evidence. Use the available desktop, device, or simulator for normal interaction and visible frames when REA has no matching UI provider. |

Check each action outcome and open the returned pixels for visual claims. A capture only covers its actual states. For `capture_browser_scenario`, inspect `normalized_result.steps`, including the final step's `artifacts.screenshot`. Retain the Evidence ID with the operation, reference location, state, and limits. Use the same capture route on the corresponding build flow when supported. Align relevant viewport, scroll position, theme, and task state. Capture intermediate states when motion or feedback depends on timing.

## Working browser example

This `capture_browser_scenario` input opens a public W3C demo, expands its About menu, and waits for a specific visible link. Use the installed Chromium path, relevant route, and unique locators for your target.

```json
{
  "browser": {
    "mode": "launch",
    "executable_path": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "headless": true
  },
  "start_url": {
    "url": "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/#ex_label"
  },
  "environment": {
    "viewport": {
      "width": 900,
      "height": 650,
      "device_scale_factor": 1
    }
  },
  "actions": [
    {
      "step_id": "collapsed",
      "action": "wait_for",
      "locator": {
        "kind": "css",
        "selector": "#id_about_menu"
      },
      "state": "hidden",
      "timeout_ms": 8000
    },
    {
      "step_id": "expand",
      "action": "click",
      "locator": {
        "kind": "css",
        "selector": "#ex1 button[aria-controls='id_about_menu']"
      },
      "timeout_ms": 8000
    },
    {
      "step_id": "visible",
      "action": "wait_for",
      "locator": {
        "kind": "css",
        "selector": "#id_about_menu li:first-child a"
      },
      "state": "visible",
      "timeout_ms": 8000
    }
  ],
  "capture": {
    "at_end": [
      "screenshot",
      "url"
    ]
  }
}
```

For intermediate states, capture the steps that matter. Limit screenshots and DOM per call to what you need. Record an actual successful capture before crediting REA with an observation.

## Recover access and continue research

If a tool is missing, the call fails, or the returned capture cannot establish the required state, use the installed REA connection or runtime guide for that blocker. Resolve a selector, timing, or target issue and retry with the corrected input.

For a macOS window mismatch, refresh the window listing and confirm the PID, window ID, and executable. If REA finds the window but cannot match its accessibility geometry, try `observe_native_ui` with `screenshot: true` and `accessibility: false` for visible evidence. Use native controls such as cua-driver to advance the flow when REA cannot act on that window.

When REA cannot capture the confirmed target, use available browser automation, native controls, a device or simulator, or normal gameplay. Follow the [reference research guide](reference-matching.md#visit-comparable-products) for substitute sources when direct interaction is inaccessible. Record the REA blocker, the evidence that actually supports the finding, and any state still unverified. Continue the behavioral inventory and the rest of the build.
