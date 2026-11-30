# cofr

**Status: a super rough paper prototype.** Nothing here runs yet. It is a set of files that shows what the pieces would be and what they would write, so the design can be tried out before any code exists.

The name comes from NASA's Certification of Flight Readiness (CoFR). Say "coffer".

## The idea

Quality standards are written down ahead of time. Gates check code against them, and a certificate records what was found, for exactly the content that was checked. A policy then decides whether that is good enough for a given need, such as a merge to `develop` or a release.

The same certificate should work in an AI agent's loop before a commit, in CI, and at a merge or release. Nothing is tied to one language, one AI tool or one hosting platform.

## The pieces

| Piece | What it is |
|---|---|
| **Standard** | One quality topic. A **rulebook** (docs an agent reads to write code that meets the standard in the first place) and one or more **gates** (what checks it). Each rule has an id and a severity: critical, important or minor. |
| **Self-test** | Every standard ships files that break its rules on purpose, and what each gate must find in them. A runner must pass it, per gate and per setup (agent, model, tool version), before its results count. It tests the runner, not the code. |
| **Gate type** | `agent-skill` (an AI agent checks), `command` (the gate's own commands run a tool and write findings), or `manual` (a person checks). The gate says what to run and what it needs (tools, secrets, what the agent must be able to do), never which agent or model; the runner picks from its own. |
| **Bundle** | The exact set of files being certified. Its digest identifies the content. |
| **Runner** | Runs the gates whose types it has handlers for, and writes one result file per gate. It knows nothing of other gates, so several runners can work separately, including a person running a manual check. |
| **FRR** (Flight Readiness Review) | Ties the gate results together, checks they all belong to this content and this version of each standard, gives findings their severities, evaluates every policy, and issues the certificate. |
| **Clearance** | The go / no-go for one need, read from the certificate. |

## The prototype

[prototype/](prototype/README.md) has one tiny project, one standard with two gates (an AI review, and a Markdown linter the standard brings with it), and worked examples of the files each step writes, with real digests:

* `repo/`: a small Python word-count tool whose README has two planted defects, plus its cofr configuration and results.
* `readme-accuracy/`: a standard saying the README must match what the code does, with a rulebook that nests, one folder per gate, and a self-test.
* `runner/`, `frr/`, `clearance/`: what each step would do, step by step.

The outcome: the certificate clears the tool for `develop` (no critical findings) but not for `main` (an undocumented option is an important finding).

## Notes

* References such as "decision #33" point to a design log that is not published yet.
* Everything is open to change, including the names.
