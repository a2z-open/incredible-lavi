# Color, type and attention

Use this guide to decide what people see first, to build a palette and to set type that reads well and looks deliberate. Each rule comes from perception research, checked in December 2026 and graded by strength. Popular claims that failed under testing are listed at the end so they do not creep back in.

People judge how a page looks in 17 to 50 ms, before reading a word, and those snap judgments mostly hold. The first viewport is seen as a picture first. Compose it like a poster: one focal point, a calm field around it, a clear order of type and an image worth looking at.

## Decide what is seen first

- **Difference pulls the eye.** Attention goes first to whatever differs from its neighbors in color, size, motion or orientation, and to faces and text. A unique word or icon shape does not stand out by itself.
- **Calm makes the difference work.** Salience is relative: the target has to differ from its neighbors, and the neighbors have to resemble each other. Every extra accent, badge or bold block takes attention from the main action. Highlight one item per group. Highlighting three of five pricing tiers highlights none.
- **Size is the surest lever.** It survives grayscale and color-vision deficiency. The largest type or object should be the thing you most want seen. A display size about 2.5 to 4 times the body size builds hierarchy faster than color changes.
- **Meaning comes before contrast.** In natural scenes, contrast alone predicts where people look only weakly. Put the headline, product or face where people expect it, then use contrast to confirm that order.
- **Know where eyes land.** The first glance at a newly shown screen lands near its center, so put the focal object or key line near the optical center of a hero or title screen. On left-to-right pages, 80 % of fixations fell on the left half in NN/g's 2017 eye tracking: start labels and scannable lines on the left, and never leave essential content only in a right rail.
- **Most reading happens early.** People read about 20 % of the words on an average page, and 57 % of viewing time falls in the first screenful. Put the claim and the main action in the first screen, and let the first screen show that more follows.
- **Gaze is contagious.** A person in the image who looks toward the headline or action steers the viewer's eyes there. Save direct eye contact for when the person is the point.
- **Motion that starts gets noticed; motion that loops does not.** Animate when something changes, then let it settle. Away from the point of gaze, a small movement is noticed far more reliably than a color change, so use motion, not color alone, for an alert outside the focus.
- **Ad-like things get skipped.** Anything boxed, animated or over-bright in a banner or side-rail position is ignored, whatever it says. Keep real messages in the content column and the type system.
- **Clutter is congestion.** Every extra color, border, texture or competing image lowers the salience of the main element. Cut accents before adding emphasis. At a glance, spacing limits what can be recognized more than size does.
- **Controls must look operable.** Weak, flat signifiers cost 22 % more time in NN/g's tests. A premium, minimal look must still show what can be pressed.

## Build the palette

- **Mood comes from lightness and chroma more than hue.** High chroma reads energetic. Light, low-chroma palettes read calm. Dark, low-chroma palettes read serious. Changing the hue alone rarely changes the feeling.
- **Take the colors from the subject.** Sample the interface colors from the hero image, as [the imagery guide](hero-imagery.md#design-each-key-screen-as-one-image-first) asks. That gives related hues, and related hues with clear lightness steps are what people judge harmonious. Color-wheel formulas such as complementary or triadic schemes are not supported as recipes.
- **One hue for the action.** No button hue converts best in controlled evidence. What decides is contrast with the page: give the main action the one hue used nowhere else, at least 3:1 against its surroundings and 4.5:1 for its label.
- **Saturation adds weight.** Saturated objects look larger and brighter than grays of equal luminance. Give full saturation to the one thing that should feel substantial, keep its surroundings lower in chroma, and balance accents by eye as well as by numbers.
- **Mind the large areas.** People like colors whose associated objects they like, so olive, khaki-yellow and muddy brown are disliked as large fields unless the product owns them, as coffee, leather or wood do. Preferences shift between cultures, so test a brand color with its audience.
- **Judge each color in place.** A color shifts toward the opposite of its surround, so a brand accent looks different on white, on a tinted card and in dark mode. Define tokens per surface.
- **Build scales in OKLCH.** HSL lightness is not perceived lightness: at the same HSL value, blue and yellow differ hugely. Step OKLCH lightness evenly at a fixed hue, then check text contrast with the WCAG luminance ratio.
- **Legibility rides on luminance, not hue.** Pure red on white is only 4.0:1 and pure blue on black 2.4:1, so both fail for body text however vivid they look. Pairs of similar lightness, such as red on green, are unreadable.
- **Never carry meaning by hue alone.** About 8 % of men of European descent have red-green color deficiency. Pair hue with lightness, an icon, a label or a pattern, and simulate the deficiency on charts, status chips and game cues. Use perceptually even color maps for data, never a rainbow.
- **Dark themes need their own tuning.** Most people read dark text on a light ground better, so default reading-heavy products to light and follow the system setting. In dark themes, avoid pure white on pure black, thin weights and small light text: use off-white on dark gray, a little larger or heavier. Never set body text or fine lines in saturated blue or violet on black, which is hard to focus. Retune the accent for dark rather than inverting it.

## Set type that reads and convinces

- **Size.** Body text reads at full speed from about 16 px, which sits at the lower edge. Reading-heavy pages are more comfortable at 17 to 20 px; one large study found gains stopped around 18 pt. Prefer a generous x-height when space is tight.
- **Measure and leading.** Keep body lines to about 60 to 75 characters (`max-width: 65ch` is a sound default), with line height 1.4 to 1.6. Headings can sit at 1.0 to 1.2. Layouts must survive a reader's override to 1.5 line height (WCAG 1.4.12).
- **Spacing.** Never tighten body or small text. Add a little tracking to small interface text and light-on-dark text. Tighten only large display type. All-caps labels take about 0.04 to 0.1 em of tracking, which is convention rather than tested fact.
- **Serif or sans does not decide legibility.** Choose body type for x-height, open shapes, spacing, rendering and voice.
- **Glanceable text needs open shapes.** For HUDs, dashboards and notifications, open humanist letterforms at normal width read faster than tight square grotesques. Avoid condensed, thin or "techy" faces there. Short labels can be capitals; paragraphs never are.
- **Type carries meaning.** Rounded, open and lowercase forms read friendly. Angular, condensed, heavy and uppercase forms read strong or edgy. A voice that fights the product makes the brand feel off.
- **Fluent type persuades.** Easy-to-read type makes content feel easier and truer, and hard-to-read fonts do not improve memory. Instructions, onboarding, prices and forms get the plainest type in the system. Expressive type belongs to titles.
- **Figures.** Use tabular figures for prices in lists, timers and live values, and proportional figures in running text.

## What a first impression is made of

- **Familiar structure, original surface.** Layouts close to their category's prototype, with low visual complexity, are judged most beautiful. Keep the expected skeleton (where the logo, navigation, product and price sit) and put the originality into the image, type, color and motion.
- **Space signals value.** Fewer items with generous space around them read as premium. Density reads as discount.
- **Curves are liked.** People prefer curved to sharp forms, reliably but modestly (a meta-analysis found g = 0.39). Use sharp angles where tension or precision is the message.
- **Beauty forgives small flaws, not broken flows.** Polish raises perceived quality and tolerance for small problems, and it is a trust signal: alignment, consistent spacing, real imagery and no broken states.
- **Real images get looked at.** Informative photographs of the actual product, place or people hold attention. Stock filler is ignored.
- **Speed is part of the look.** Feedback within 0.1 s feels instant, 1 s keeps flow, and past 10 s people need progress and a way to cancel. On the web, aim for an Interaction to Next Paint of 200 ms or less. A beautiful page that answers slowly feels cheap.

## Claims to drop

- Red creates urgency and blue calms. In meta-analyses these priming effects are small or vanish.
- A best-converting button color. Contrast with the page decides.
- Luxury colors and luxury type as proven levers. High-contrast serifs, spaced capitals and air are learned category conventions. Use them knowingly and back them with space, restraint and image quality.
- Fonts made for dyslexia. They showed no benefit. Let readers control size and spacing instead.
- The F-pattern as a law. It appears when a page gives no strong cues. Visible headings that front-load their key words replace it.

## Check

- **Grayscale.** Convert the first viewport to grayscale. The first, second and third things still read in the intended order.
- **Blur.** Blur a screenshot by about 8 px. The focal point and the main action remain the two strongest marks.
- **Accent count.** Each view spends its action color on one job.
- **Color vision.** Simulate red-green deficiency on charts, status and game cues.
- **Contrast in both themes.** Body text 4.5:1, large text and control boundaries 3:1.

Sources — [Wolfe and Horowitz on what guides attention](https://search.bwh.harvard.edu/new/pubs/FiveFactors_Wolfe-Horowitz_2017.pdf), [Cerf et al. on faces and text](https://authors.library.caltech.edu/40670), [NN/g: attention leans left](https://www.nngroup.com/articles/horizontal-attention-leans-left/), [NN/g: scrolling and attention](https://www.nngroup.com/articles/scrolling-and-attention/), [NN/g: how little users read](https://www.nngroup.com/articles/how-little-do-users-read/), [NN/g: banner blindness](https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/), [NN/g: flat UI](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/), [Bartram et al. on peripheral motion](https://www.interruptions.net/literature/Bartram-IJHCS03.pdf), [Rosenholtz et al. on clutter](https://europepmc.org/article/MED/18217832), [Palmer and Schloss on color preference](https://palmerlab.berkeley.edu/pdf/Palmer%26Schloss%282010%29.pdf), [Valdez and Mehrabian on color and emotion](https://europepmc.org/article/MED/7996122), [meta-analysis of red effects](https://europepmc.org/article/MED/30282470), [Schloss and Palmer on harmony](https://europepmc.org/article/MED/21264737), [Björn Ottosson on OKLab](https://bottosson.github.io/posts/oklab/), [Birch on color-vision deficiency](https://europepmc.org/article/MED/22472762), [Crameri et al. on color maps](https://europepmc.org/article/MED/33116149), [Legge and Bigelow on print size](https://europepmc.org/article/MED/21828237), [Dyson on line length](https://stu.westga.edu/~ssynan1/literacy/Dyson.pdf), [Chung on line spacing](https://europepmc.org/article/MED/15252352), [Arditi and Cho on letter case](https://europepmc.org/article/MED/17675131), [Reimer et al. on humanist faces](https://europepmc.org/article/MED/25075429), [Meyer et al. on disfluency](https://europepmc.org/article/MED/25844628), [Lindgaard et al. via Nature](https://www.nature.com/news/2006/060109/full/news060109-13.html), [Reinecke et al. on prototypical layouts](https://kgajos.seas.harvard.edu/papers/reinecke13aesthetics.pdf), [meta-analysis of curvature preference](https://europepmc.org/article/MED/36285721), [NN/g: photos as content](https://www.nngroup.com/articles/photos-as-web-content/), [NN/g: response times](https://www.nngroup.com/articles/response-times-3-important-limits/), [web.dev: INP](https://web.dev/articles/inp), [Wery and Diliberto on a dyslexia font](https://europepmc.org/article/MED/26993270).
