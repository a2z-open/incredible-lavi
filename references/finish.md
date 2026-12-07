# Finish: what reads as expensive

An expensive-looking piece comes mostly from restraint and finish, not from effects. In December 2026, eleven pages held up as premium were measured in the browser: Aesop, Hermès, Loewe, Rimowa, Leica, Porsche, Teenage Engineering, Apple, Linear, Stripe and Lusion's Oryzo. Award criteria, jury scores and studio write-ups were read alongside them. They share one idea, a small system applied without exceptions, and care in the parts nobody photographs. Use this guide once the direction and key images are set, and again before handover. It refines the work; it never stands in for the image or the idea.

## Keep the system small

Each figure comes from one page per brand at 1440 × 900, so read it as a sample, not as the brand's whole system.

| Count | What the premium pages showed | Rule |
| --- | --- | --- |
| Families | The luxury pages used one to three. Rimowa set all 3,381 characters in one family at one weight, and Porsche set 10,901. One display face carried about 92 % of Oryzo's characters. | One family with character. Add a second only for a real job, such as a serif voice or a mono for data. |
| Type sizes | Six to nine on brand pages. Linear and Stripe used 14 to 17, because their pages show product interfaces. | Give every size a role you can name. Merge sizes a pixel or two apart. |
| Text colors | One to six on brand pages. Porsche built its text hierarchy from one near-black at 60 % and 70 % opacity, and Apple from white at 56, 80 and 92 %. | Build text hierarchy from one ink at a few strengths, not from many grays. |
| Radii | One or two values plus circles: Aesop 4 px, Hermès 2 px, Teenage Engineering one radius on every rounded element, Loewe none. | One radius, plus a pill or circle, nested concentrically. |
| Shadows | Seven of the eleven pages used none or shadowed three elements or fewer. Stripe's signature shadow is two layers tinted toward its blue. | Separate surfaces with space, tone and hairlines first. When a shadow is part of the look, use the [tiers](craft-floor.md#space-surface-and-depth). |
| Motion | Most pages ran one duration and curve. Porsche used one pair for all 88 transitions; Rimowa used 0.3 s ease for 392 of 394. | One motion signature for the interface. The signature moment can have its own. |
| Spacing | Loewe used 9 distinct values and Teenage Engineering 4. Most pages kept 64 to 98 % of their spacing to multiples of 4. | A short spacing scale, then optical adjustments by eye. |
| Grounds | Award palettes used warm near-blacks such as #111112 and #100904 and off-whites such as #F9F4EB, never pure black as a ground. Hermès and Loewe do set pure black text. | Tint the ground from the subject. |
| Cursor and scroll | None of the eleven used a custom cursor or a detectable smooth-scroll library, Oryzo included. | Keep the native cursor. Keep smooth scrolling for [cinematic pieces](cinematic-web.md#build-the-scroll-so-it-cannot-stall). |

## One idea, one peak

- **Decide the one idea and the one moment that carries it.** Lusion kept Oryzo's page order conventional: hero, benefit, use, specs, reviews, comparison, buy. They cut text styles and kept the interface quiet so renders and copy led, and spent one deliberately rule-breaking transition as the peak. An abstract award-style hero they tried first felt lifeless, and they replaced it with a lived-in scene.
- **Every element justifies itself.** Studios describe most of their work as leaving things out. Locomotive's own site uses two typefaces and four styles. Obys began its redesign with typography and let one set of principles run through type, motion and layout. Stacked effects read as a lack of control.
- **A remedy becomes a default once everyone uses it.** Staggered fade-and-slide reveals on every section, hover motion on every card and layered gradients were advice in 2025 and sit on avoid lists in 2026. Faked analogue texture is heading the same way. Use an effect because this subject needs it.

## Finish what people touch and what they never photograph

- **Images.** They are sharp at the display's density: serve at least twice the displayed width on high-density screens (Loewe served about 3.75 times). Generated images stop near 1,536 px, so read the [size limit](hero-imagery.md#use-the-hosts-image-generator) before planning a full-width photograph. They have a neutral white point and matched light across a set.
- **Headlines.** Lines are balanced (`text-wrap: balance`, which Porsche set on 22 of 32 headings and Stripe on 20 of 32), the last line is never a single word, and tracking is checked in the render.
- **Numbers and punctuation.** Use tabular figures for prices and live values, and join units with a no-break space. Look at the tabular figures in the render: when a face swaps in a slashed or dotted zero, keep its proportional figures and right-align the column instead. Use real quotes, dashes and ellipses.
- **Optical alignment.** Nudge icons and round letters by a pixel where box alignment looks off, and keep nested radii concentric.
- **States.** Design hover, pressed, focus-visible and selected states without layout shift between them. Press feedback starts within 100 ms; a scale around 0.97 suits most buttons.
- **Content.** Show the facts a buyer needs at full quality: large, clear photographs, measurements, materials and the price in view. In NN/g's luxury tests, thin product information, typos and broken details damaged trust, and light-gray all-caps text was hard to scan.
- **The unseen parts.** The 404, empty, loading and error states, the focus ring and selection color, the favicon, the social preview image and alt text. Defaults here give a template away.

## Where winners lose points

On the twelve most recent Awwwards Site of the Month and Site of the Year pages, usability was the lowest of the four jury scores every time. The developer jury's accessibility score was lowest or tied lowest on eleven of them, and the winners' totals sat in the high 7s and low 8s. Work that already looks expensive pulls ahead when a visitor can tell what it is within seconds, it holds a steady frame rate on a phone, it honors reduced motion and it shows focus.

Speed is judged with the look. A branded intro of about two seconds can set the tone, while a progress bar that runs for several seconds costs points. Aim for the main image to paint within 2.5 s on a throttled phone, and for 60 frames per second on a mid-range phone rather than a workstation. For WebGL, cap the pixel ratio at 2 and pause rendering while the canvas is off screen.

## Games and apps

- **Games.** Make each menu clear and usable first, then push it until it is also stylish, as Atlus describes for Persona and Metaphor. Give each motif a meaning. Show one HUD message at a time and let text scale: God of War Ragnarök added text up to XX-Large after complaints about couch-distance text. A restricted palette reads professional, and animation synced to sound feels made. Players flagged AI-looking art in a full-price 2025 shooter, and one awards body withdrew a game's awards over undisclosed generative AI. Inspect every generated asset at full size and disclose its use.
- **Apps.** Apple's 2026 award for visuals and graphics went to striking imagery, skillfully drawn interfaces, high-quality animation and a distinctive, cohesive theme. The winner, Tide Guide, lets its palette follow the sky through the day. Give an app one theme that comes from its subject and carry it through every screen.

## Run the finish census

Paste this into the browser console, or run it through Playwright's `evaluate`, on the rendered page. It is an audit, not a score. A page with many sizes can pass if each has a role, as product pages that show their interface do, and a page with few can still fail.

```js
(() => {
  const cs = el => getComputedStyle(el);
  const seen = el => { const r = el.getBoundingClientRect(), s = cs(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0; };
  const all = [...document.querySelectorAll('body *')].filter(seen);
  const text = all.filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  const tally = (list, f) => { const m = new Map(); for (const el of list) { const v = f(el); if (v) m.set(v, (m.get(v) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).map(([v, n]) => `${v} ×${n}`); };
  const dpr = devicePixelRatio || 1;
  return {
    sizes: tally(text, el => cs(el).fontSize),
    families: tally(text, el => cs(el).fontFamily.split(',')[0].replace(/["']/g, '').trim()),
    textColors: tally(text, el => cs(el).color),
    radii: tally(all, el => cs(el).borderRadius !== '0px' && cs(el).borderRadius),
    shadows: tally(all, el => cs(el).boxShadow !== 'none' && cs(el).boxShadow),
    motion: tally(all, el => cs(el).transitionDuration !== '0s' && `${cs(el).transitionDuration.split(',')[0]} ${cs(el).transitionTimingFunction.split(',')[0]}`),
    transitionAll: all.filter(el => cs(el).transitionProperty.split(',').some(p => p.trim() === 'all') && cs(el).transitionDuration.split(',').some(d => parseFloat(d) > 0)).length,
    capsTracking: text.filter(el => cs(el).textTransform === 'uppercase').map(el => `${el.textContent.trim().slice(0, 20)}: ${((parseFloat(cs(el).letterSpacing) || 0) / parseFloat(cs(el).fontSize)).toFixed(2)} em`),
    upscaledImages: [...document.images].filter(seen).filter(i => i.naturalWidth && i.getBoundingClientRect().width * dpr > i.naturalWidth * 1.15)
      .map(i => `${(i.currentSrc || i.src).split('/').pop()}: shown ${Math.round(i.getBoundingClientRect().width * dpr)} px, has ${i.naturalWidth} px`)
  };
})()
```

Read the result for sizes without a role, near-duplicate sizes, more text colors or radii than the [design memory](planning.md#keep-a-design-memory) lists, shadows on many elements, mixed transition curves, any element that transitions `all` instead of naming its properties, untracked all-caps labels and any image shown larger than its pixels. Fix the finding, then look at the page again: the census confirms what the eye found and never replaces it.

Sources — [Awwwards evaluation](https://www.awwwards.com/about-evaluation/), [Awwwards Sites of the Month](https://www.awwwards.com/inspiration_search/sites_of_the_month/), [Lusion on Oryzo's interface](https://blog.lusion.co/oryzo-bts-part-3-7-website-ux-ui-and-illustrations), [Lusion on Oryzo's concept](https://blog.lusion.co/oryzo-bts-part-1-7-concept-and-creative-direction), [Obys redesign](https://www.awwwards.com/the-new-obys.html), [Locomotive case study](https://www.awwwards.com/case-study-reinventing-locomotive-r.html), [basement.studio](https://basement.studio/post/whatever-it-takes-to-craft-a-brand-even-a-long-flight.md), [Anthropic Frontend Design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), [Elizabeth Goodspeed on analogue signals](https://www.itsnicethat.com/articles/elizabeth-goodspeed-on-analogue-creative-industry-290126), [NN/g luxury principles](https://www.nngroup.com/articles/luxury-principles-ecommerce-design/), [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines), [Hon Tran on Site of the Day polish](https://www.hontran.dev/blog/how-to-win-an-awwwards-site-of-the-day), [web.dev: LCP](https://web.dev/articles/lcp), [Matt Strom-Awn on polish](https://buttondown.com/mattstromawn/archive/the-paradox-of-polish/), [Jony Ive at Stripe Sessions](https://stripe.com/sessions/2025/a-conversation-with-sir-jony-ive), [Apple Design Awards](https://developer.apple.com/design/awards/), [80.lv on Persona menus](https://80.lv/articles/persona-director-says-making-stylish-ui-is-really-annoying/), [80.lv on God of War Ragnarök's interface](https://80.lv/articles/a-deep-dive-into-god-of-war-ragnar-k-s-user-interface), [VGC on AI-looking game art](https://www.videogameschronicle.com/news/it-honestly-sucks-fans-think-call-of-duty-black-ops-7-is-filled-with-generative-ai-art), [VGC on a withdrawn award](https://www.videogameschronicle.com/news/clair-obscur-expedition-33-game-of-the-year-award-pulled-after-admitting-to-generative-ai-use).
