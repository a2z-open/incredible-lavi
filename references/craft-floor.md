# Craft floor

These are the mechanics every screen meets before its direction gets a chance to impress. Meet them without announcing them, then spend the effort on the chosen direction. Passing every item makes a screen sound, not distinctive. An approved identity, a platform convention or a requested period can change a value here when the reason is recorded in the project's [design memory](planning.md#keep-a-design-memory). Accessibility values are not open to taste.

## Reading and contrast

- Body text, placeholders and labels reach 4.5:1 against their background. Large text (24 px, or 19 px bold) and the boundaries of controls and focus rings reach 3:1. Check text over photographs, video and gradients at the actual crop and the busiest frame, not over the average color.
- On a colored surface, tint secondary text from that hue or from the foreground. Plain gray on color usually reads as dirty and often fails contrast.
- Keep body lines between about 45 and 75 characters. Shorter measures suit captions and side notes.
- Keep body text at 16 px or larger, and 17 to 20 px for long reading. Short labels and readouts can go down to 12 px when they stay legible on a real phone. The [attention guide](attention.md#set-type-that-reads-and-convinces) has the evidence. Form inputs stay at 16 px or larger on phones so iOS does not zoom on focus.
- Build hierarchy from size, weight and color together. A type scale ratio near 1.2 suits dense tools, 1.25 is a sound default, and 1.33 or more suits expressive pages.
- Leave body tracking at the face's native spacing. Display tracking can tighten on the actual words, and for this owner it stops at −0.04 em unless an approved identity measures tighter. The [typography guide](typography.md#check-spacing-in-the-rendered-page) has the rendered check.
- Use tabular numerals where values are compared, keep numbers with their units (`10&nbsp;MB`), and use real quotes and the ellipsis character.

## Space, surface and depth

- Choose a spacing base (4 or 8 px) and keep to its multiples. Keep related items close and separate groups generously. Put more space above a heading than below it.
- Nest radii so corners stay concentric: an inner radius equals the outer radius minus the padding between them.
- Separate surfaces with space, tone and hairlines first; most premium pages use few or no shadows. Declare elevation once per surface, with either a border or a shadow. When surfaces need shadows, a single soft gray blur reads as a default. Keep three shadow tiers as tokens: small for controls, medium for cards and popovers, large for hero media and dialogs. Build each from a 1 px ring plus layers whose offset and blur double, for example 1, 3, 6, 12 and 24 px, each at about 6 % opacity with a negative spread of half its blur. Give each state one tier. On a colored ground, shade with a darker version of that ground's hue, because black grays the color under it.
- In dark interfaces, separate surfaces with small steps in lightness and borders around 6 to 12 percent white.

## Every state of every control and view

- **Controls.** Default, hover (pointer devices only), pressed, focus-visible, selected, disabled and loading. A loading control keeps its label and says what is happening (“Saving…”). A disabled control explains itself nearby when the reason is not obvious.
- **Views.** Empty, a single item, a typical amount, too many, slow, failed and offline where relevant. An empty view invites the first useful action. An error names the problem and the recovery, keeps what the person typed and sits next to the cause.
- **Waiting.** Show a spinner or skeleton only after about 150 to 300 ms, then keep it for at least 300 to 500 ms so a fast response does not flicker. A skeleton matches the final layout so nothing shifts when content arrives.
- **Consequences.** Confirm or offer undo for destructive actions. Keep an action's name through the flow: Publish leads to Published.
- **Return.** Filters, tabs, selections and open items survive Back, refresh and a shared link when people will come back to them.

## Targets and input

- Pointer targets have at least a 24 × 24 px hit area. Touch targets reach 44 pt on iOS and 48 dp on Android, with at least 8 px between neighboring targets. The [checker's target assertion](browser-checks.md#check-keyboard-order-and-target-geometry) measures this on the rendered page.
- Every action works from the keyboard, in a sensible order, with a visible focus ring that sticky headers do not cover.
- Never disable zoom or paste. Keep submit enabled until a request starts, then prevent double submission. Use the right input types and autocomplete values.
- Offer a visible alternative to any gesture-only action.

## Motion

Decide whether something should move at all before choosing how. In product interfaces, frequency decides.

| How often someone sees it | Motion |
| --- | --- |
| Many times an hour, or triggered from the keyboard | None |
| Tens of times a day, such as hover and list navigation | Minimal or none |
| Occasionally, such as a modal, drawer or toast | Standard |
| Rarely, such as onboarding or a completed goal | Room for something memorable |

- Typical durations: press feedback 100 to 160 ms, tooltips 125 to 200 ms, menus 150 to 250 ms, modals and drawers 200 to 500 ms. Keep other interface motion under 300 ms. Exits are a little faster than entrances.
- Ease out on entrances and exits with a strong custom curve such as `cubic-bezier(0.23, 1, 0.32, 1)`. Use ease-in-out for things moving across the screen. Avoid ease-in for interface motion because it feels late.
- Enter from a visible starting point, such as scale 0.95 with partial opacity, not from nothing. Grow popovers from their trigger. Keep motion interruptible, so a second click reverses it from where it is.
- Animate transform and opacity first. Filter, clip-path and masks are fine when they stay smooth on the target device.
- Stagger a group by 30 to 80 ms and finish within about 300 ms in a product. A first-visit page or a [cinematic sequence](cinematic-web.md) can take longer when the motion is the content.
- Content never waits on motion to exist. Text revealed on scroll is readable if the script, observer or animation never runs. Give reduced motion its own deliberate composition with direct controls.
- Nothing flashes more than three times in any one second ([WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)). This is a seizure-safety limit, so games and effects keep it too: past it, dim the frame instead of flashing.

## Load and stability

- Give images and media their dimensions or aspect ratio. Load only the font weights in use, with a metric-matched fallback, and keep text visible while fonts load.
- Load the page once on a throttled connection at phone size. Fix anything that jumps by reserving space, not by hiding it with a fade.
- Theme text selection, focus rings, scrollbars on dark surfaces and link underline offset instead of shipping browser defaults.
- Choose light or dark from the physical scene. When both themes ship, check contrast in each one separately.

Sources — [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), [Emil Design Engineering](https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md), [Impeccable Craft Floor](https://github.com/pbakaus/impeccable/blob/main/skill/reference/craft-floor.md), [Interface Design](https://github.com/Dammyjay93/interface-design), [Apple touch targets](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Material touch targets](https://m3.material.io/foundations/designing/structure), [Josh W. Comeau on shadows](https://www.joshwcomeau.com/css/designing-shadows/), [MengTo's layered shadows](https://github.com/MengTo/Skills/blob/main/agent-skills/web-design/beautiful-shadows/SKILL.md).
