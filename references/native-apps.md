# Design a desktop app in its native window

[Margin](../assets/studies/margin/Margin.swift) is a small macOS proofing desk built with SwiftUI and AppKit. The sidebar keeps the issue's galleys visible while the reader works on a print-sized page. Selection, saved correction and proof status all refer to the same folio. The print specimen uses cream stock, serif type and original linework. Window chrome, status controls, field editing, selection and keyboard focus use the system appearance.

## Run the study

From the skill directory, on a Mac with an installed Swift toolchain and macOS 14 or later, use an isolated folder for the executable and sample data.

```sh
study_run="$(mktemp -d)"
xcrun swiftc -parse-as-library assets/studies/margin/Margin.swift -o "$study_run/Margin"
MARGIN_STORE="$study_run/issue.json" "$study_run/Margin"
```

Relaunch the last command with the same folder to reopen the marks. If `MARGIN_STORE` is omitted, the app keeps its issue inside the user's Application Support directory. The sample issue is fictional and contains three original galleys. The source ships without external packages or a compiled app.

## Work a real folio

Select the second galley. Type a correction, save it, move it to Ready and leave that tray. Return to Ready and check the same folio and note. Quit, reopen and check them again. Return the folio to proof to correct its status. Test an unsaved change by switching between two galleys in the same window. Each draft belongs to its own folio. Saving or changing status commits the current note. A failed write leaves the draft in place.

| Action | Shortcut |
| --- | --- |
| Show In proof / Ready | Command–1 / Command–2 |
| Previous / next galley | Command–Option–Up / Down |
| Focus correction field | Command–Option–E |
| Save note | Command–S |
| Move the current folio between trays | Command–Shift–R |

## Adapt the decisions

A substantial desktop tool needs a meaningful unit of work. In this desk it is the folio. In an audio editor it might be a take, and in a project planner it might be the selected milestone. Give the user a stable way to return to that unit when a filter changes or the app reopens. Distinguish current selection, uncommitted edits and durable state. Exercise failure by pointing a test instance at an unwritable location and confirm its draft survives.

Use a split view when the neighboring list aids navigation during editing. For a focused editing task, try a single document with an inspector and compare the time spent returning to the same selection. Represent meaningful commands in the native menu system and try completing a task without a pointer. Check keyboard focus after switching documents, resizing and opening an empty filter. Keep content and controls in the accessibility tree. Use a genuine native launch and native input for any claim about platform interaction. State checks by themselves cover the model. [Apple sidebar guidance](https://developer.apple.com/design/human-interface-guidelines/sidebars) · [Apple keyboard guidance](https://developer.apple.com/design/human-interface-guidelines/keyboards)

On a native phone app, translate the same record and task to the platform’s navigation. Choose where system Back returns, how editing works with the software keyboard covering the lower view, and what the visitor finds after leaving the app. On Android, exercise activity recreation and distinguish restoration of an active selection from storage of a committed edit. On iOS, exercise the system back gesture, Dynamic Type in the critical screen and re-entry through the normal app launch. Verify those behaviors on the targeted device or simulator. [Android guidance on saving UI state](https://developer.android.com/topic/libraries/architecture/saving-states) · [Apple typography guidance](https://developer.apple.com/design/human-interface-guidelines/typography)
