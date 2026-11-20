# Incredible Lavi

An Agent Skill for building ambitious, reference-driven products across websites, apps, games, 3D and other media. The workflow challenges scope on the first usable build, compares two treatments of an important choice and checks what a new user can accomplish.

[Browse the live before-and-after examples](https://a2z-open.github.io/incredible-lavi-examples/) · [Download the skill](docs/assets/incredible-lavi.zip) · [Read the skill](SKILL.md)

## One-prompt design brief

> $incredible-lavi Build [product] for [audience] so they can [main action]. Use my colorful design references. Pick the composition and interaction that fit, carry them through the full experience, and test the result on phone and desktop. Use a swarm for independent work where it helps.

The [visual reference board](references/visual-board.md) includes the ten reference notes. On short briefs the skill can choose a direction without the full prompt.

## Examples

| Example | Try this in both versions |
| --- | --- |
| [Switchyard](docs/examples/switchyard) · Game | Dispatch a car, recover a misroute and play a second shift. |
| [Contour](docs/examples/contour) · Website | Compare pack sizes, check availability and edit a simulated bag. |
| [Relay](docs/examples/relay) · App interface | Triage the urgent unassigned incident, leave a handoff and reload. |
| [Ferry Dispatch](docs/examples/ferry) · Transit website | Filter to Pier 1, find the next sailing and explain a cancellation. |

All four pairs are curated redesign examples with common scenarios and data. Ferry Dispatch began as an independent paired audit. Its [original skill-guided version](docs/examples/ferry/audit-after.html) is archived alongside the current redesign. Its original brief is [included here](docs/examples/ferry/brief.txt). The examples support direct comparison of the displayed workflows. A controlled study would be needed to measure the skill's effect on an unfamiliar task.

The example products and data are fictional. Contour uses an original generated pack photograph. [Rail Route](https://store.steampowered.com/app/1124180/Rail_Route) informed route feedback, [Osprey's Talon product page](https://www.osprey.com/gb/osprey-talon-26-s25) informed fit and specifications, and [Atlassian's incident workflow](https://support.atlassian.com/jira-service-management-cloud/docs/the-incident-management-workflow-for-service-projects/) informed triage and ownership.

## Install

Download the archive and extract the whole `incredible-lavi` folder, including its references.

- **Codex** · Put the folder in `~/.agents/skills/` and use `$incredible-lavi`.
- **Claude Code** · Put the folder in `~/.claude/skills/` and use `/incredible-lavi`.
- **Other Agent Skills hosts** · Put the folder in the host's documented skills directory.

## Run the gallery locally

```sh
python3 -m http.server 8080 --directory docs
```

Open [http://localhost:8080](http://localhost:8080). The gallery and demos are static and need no runtime dependencies.
