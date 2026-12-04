# Incredible Lavi

An Agent Skill for building ambitious, reference-driven products across websites, apps, games, 3D and other media. The workflow challenges scope on the first usable build, compares two treatments of an important choice and checks what a new user can accomplish.

It also reviews and refines existing work. Ask for a critique and it returns ranked findings with a verdict. Ask for something bolder, quieter or more polished and it changes only that surface.

[Browse the live before-and-after examples](https://a2z-open.github.io/incredible-lavi-examples/) · [Download the skill](docs/assets/incredible-lavi.zip) · [Read the skill](SKILL.md)

## Use it

> $incredible-lavi Make me a recipe app.

Describe the idea in your own words. The skill fills in a practical design brief from the project and your request, then builds and checks the result. Include any details you already care about. The skill chooses relevant [visual references](references/visual-board.md) and brings in specialists when the work calls for them.

## Examples

| Example | Try this in both versions |
| --- | --- |
| [Switchyard](docs/examples/switchyard) · Game | Dispatch a car, recover a misroute and play a second shift. |
| [Contour](docs/examples/contour) · Website | Compare pack sizes, check availability and edit a simulated bag. |
| [Relay](docs/examples/relay) · App interface | Triage the urgent unassigned incident, leave a handoff and reload. |
| [Ferry Dispatch](docs/examples/ferry) · Transit website | Filter to Pier 1, find the next sailing and explain a cancellation. |

All four pairs are curated redesign examples with common scenarios and data. Ferry Dispatch began as an independent paired audit. Its [original skill-guided version](docs/examples/ferry/audit-after.html) is archived alongside the current redesign. Its original brief is [included here](docs/examples/ferry/brief.txt). The examples support direct comparison of the displayed workflows. A controlled study would be needed to measure the skill's effect on an unfamiliar task.

The example products and data are fictional. Contour uses an original generated pack photograph. [Rail Route](https://store.steampowered.com/app/1124180/Rail_Route) informed route feedback, [Osprey's Talon product page](https://www.osprey.com/gb/osprey-talon-26-s25) informed fit and specifications, and [Atlassian's incident workflow](https://support.atlassian.com/jira-service-management-cloud/docs/the-incident-management-workflow-for-service-projects/) informed triage and ownership.

## What it brings

- **A working brief from everyday words.** It fills in who the work is for, what they came to do and how to check it worked, then researches, plans, builds and verifies in one run.
- **Real references.** It opens at least two comparable products in a browser and follows their flows beyond the first screen before choosing a direction.
- **Defaults it refuses.** It names the looks generated design falls into when a choice is left open (cream paper and serif, neon on black, the SaaS card kit, template eyebrows) and replaces them with decisions taken from the subject. [Read the list](references/defaults-to-refuse.md).
- **The picture first.** For sites, shops, campaigns and image-led app screens it makes the hero and product images before the layout, with your image generator (the `codex-image` skill in Claude Code, built-in image generation in Codex), written like a shot list and checked at full size for tells. It never draws the subject in code. [Read the guide](references/hero-imagery.md).
- **Modern work that lasts.** Each piece gets a one-line signature (name, subject, mechanic), moves that read as current in 2027, recipes for landing pages, shops, app screens, onboarding, widgets, component studies and posters, and rules that keep it working under the user's settings and on older devices. [Read the guide](references/modern-direction.md).
- **A craft floor.** Contrast, measure, every control and view state, target sizes, motion timing and load stability are met before the direction takes over. [Read the floor](references/craft-floor.md).
- **Design memory.** It reads and writes `PRODUCT.md` and `DESIGN.md` in your project, and records your corrections as dated rules so the next session does not repeat them.
- **Evidence from the running build.** A browser checker drives the real controls at desktop and phone sizes, and `--sweep` checks contrast, 320 px reflow and common defaults across the whole page. Reviews judge the render first, rank findings by severity and end with one verdict.
- **Guides for each medium.** Cinematic sites, product and native apps, games and shooters, realistic 3D, typography and team-based builds, with working studies to learn from.

## Install

Download the archive and extract the whole `incredible-lavi` folder, including its references, scripts and studies (about 20 MB).

- **Codex** · Put the folder in `~/.agents/skills/` and use `$incredible-lavi`.
- **Claude Code** · Put the folder in `~/.claude/skills/` and use `/incredible-lavi`.
- **Other Agent Skills hosts** · Put the folder in the host's documented skills directory.

## Check a build

The checker needs Node.js 18.3 or later and Playwright in the project being checked.

```sh
node ~/.claude/skills/incredible-lavi/scripts/check-experience.mjs http://localhost:5173 checks/booking.json --sweep --reduced --out shots
```

See the [browser check guide](references/browser-checks.md) for scenario files, assertions and the sweep. `scripts/test-sweep.mjs` confirms the sweep works on your machine.

## Measure it

The [eval kit](evals/README.md) compares the skill against an earlier version and against no skill on eight held-out briefs, with blind preference first and automated checks second. It is not part of the installed skill, so its answer keys stay out of a builder's reach.

## Run the gallery locally

```sh
python3 -m http.server 8080 --directory docs
```

Open [http://localhost:8080](http://localhost:8080). The gallery and demos are static and need no runtime dependencies.
