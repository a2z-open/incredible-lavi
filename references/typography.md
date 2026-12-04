# Typography

## Set the hierarchy

Start with the real title, explanation, controls, and data. Name the roles the design needs, such as screen title, section title, body, label, and value. Give each role a repeatable family, size, weight, line height, and tracking. Use weight and spacing to distinguish related roles. Keep menus, settings, dense views, and HUDs predictable. Let display type change size with the composition when the project calls for it. Keep the reading line comfortable for the language and width.

For this owner's open briefs, start with a legible contemporary face for controls and reading. For display, set the real title against its subject and compare a neutral treatment with a subject-led one. An italic, a change of width or a deliberately placed line break can lead the eye through a scene. Keep the treatment when it reveals something particular about the work. Try a single family across display and interface roles when its range is sufficient. Use the actual film frame, dense record or playfield as the background when judging the type. Keep an established brand or platform face when it fits. Give a second face or expressive treatment a distinct job grounded in the subject or the chosen [visual reference](visual-board.md). A serif can carry an editorial headline, condensed lettering can connect a shop to its packaging, and dot-matrix numerals can give a time or weather readout a signature. Keep labels and critical values readable, and test phrase breaks and contrast at target sizes.

For a film or an expressive site, make a small specimen using the project's real title, its longest control and a frame from the work. Compare two typefaces with visibly different proportions in that composition. Inspect the actual glyphs, including diacritics and punctuation, at phone size. Try the title beside the controls or in the credits when the image already establishes the subject. Keep the face whose shapes and scale do the job. A passing letter-spacing measurement establishes only spacing.

## Choose on real content

Set the same title, body text, control, and longest plausible label or value in two candidates. Start with the narrow view, then compare at the wider target size. Inspect at the delivered sizes. Begin with the face’s native spacing. Adjust tracking optically on the actual words, particularly at the weight used in buttons and titles. Check for colliding letters, muddy counters, awkward line breaks and labels too small to scan. Keep the face whose roles read clearly together. When typography can carry the signature, give it one job grounded in the subject. A camera catalog might give focal lengths a distinct width and weight beside the images and use the same treatment in specifications.

| Role | Faces to try |
| --- | --- |
| Small labels and paragraphs | [Mozilla Text](https://github.com/mozilla/mozilla-text-type) for a sturdy sans with consistent widths across weights. |
| Dense product interfaces | [Stack Sans Text](https://stackoverflow.design/brand/typography) for compact rows and clear labels. Compare it with the platform face. |
| Product and brand with one family | [Mona Sans 2](https://github.com/github/mona-sans/releases) for different widths and optical sizes within the same typographic voice. |
| Bold, clean headlines | [Zalando Sans Expanded](https://github.com/zalando/sans) for short wide headlines. Try standard width in supporting text. |
| Interface text across scripts | [Onest](https://github.com/google/fonts/blob/main/ofl/onest/METADATA.pb) for Latin, Cyrillic, and Vietnamese text. Check the project's actual strings. |

## Check spacing in the rendered page

For a new identity or a screen described as dated, check the computed tracking at desktop and phone sizes. Start bold titles near normal tracking and tune the actual words. Treat display tracking tighter than −0.04 em as a repair item for this user. Open it toward zero and look at the gaps between letters again. A measured match to an approved identity can justify an exception. Check adjacent controls and swatch labels at the longest title width.

For a browser surface, evaluate this on the displayed page, including inside the relevant preview frame. It returns visible headings and controls outside that range.

```js
Array.from(document.querySelectorAll('h1, h2, h3, [role="heading"], button, [role="button"]'))
  .filter(el => el.getBoundingClientRect().width > 0)
  .map(el => {
    const style = getComputedStyle(el);
    const em = (parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize);
    return { text: el.textContent.trim().slice(0, 48), em };
  })
  .filter(item => item.em < -0.041)
```

## Fit, load, and verify

- Tune line height and measure against real paragraphs. Balance short web headings when it improves phrase breaks. Use tabular numerals where values must align, and keep numbers with their units where space allows. Check optical alignment beside icons and graphics.
- Load only licensed styles, weights, and scripts actually in use. Verify the face and weights rendered at runtime, and avoid synthetic styles where the design relies on a real weight or italic. Use a metric-compatible fallback and keep text visible while fonts load.
- Inspect a representative dense state and a prominent title or product detail at narrow and wide sizes. Test enlarged text or native scaling, long or translated content, and a failed font load when applicable. Fix clipping, collisions, weak contrast, and major layout shifts. Judge hierarchy from the rendered screen before checking automated results.

Sources — [Impeccable Typeset](https://github.com/pbakaus/impeccable/blob/main/skill/reference/typeset.md), [Hallmark Fonts](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/fonts.md), [Anthropic Frontend Design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines).
