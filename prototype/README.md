# Paper prototype (2026-11-30)

The smallest complete loop: one repository, one standard with two very different gates, a runner, the FRR and clearance. The three tools are described, not built. The result files are worked examples with real digests; the lint result comes from really running the lint gate.

```
prototype/
  repo/                        the project: certifiable code plus its cofr configuration
    wc.py                      a tiny word-count tool (Python, to keep away from npm)
    README.md                  its README, with planted defects
    .cofr/                     the default --config location
      standards.yaml           which standards apply: readme-accuracy, from ../readme-accuracy
      bundle.yaml              which files are certified
      policies.yaml            go / no-go for develop and main (not certified)
      results/                 the default --out location
        <digest>/              one folder per certified content
          files.txt            the manifest: its hash is the folder's name
          certificate.json     issued by the FRR: all standards, findings, go / no-go per policy
          readme-accuracy/
            review.json        result of gate "review"
            markdown-lint.json result of gate "markdown-lint"
  readme-accuracy/             the standard, next to the repo
    standard.yaml              name and version; everything else is found by convention
    rulebook/
      README.md                entry point; its front matter is the rule index (id -> severity)
      RA1.md                   a rule in full: why, examples, gotchas
      options/                 a nested group of rules
        README.md
        RA2.md
        RA3.md
    gates/
      review/                  type agent-skill
        gate.yaml              type, rules covered, skill file
        SKILL.md               what to check and how; no output format
      markdown-lint/           type command: brings its own tool
        gate.yaml              type, rules covered, needs, setup and run commands
        package.json           markdownlint-cli2 and the gate's other tools, pinned
        package-lock.json      real, from the npm registry
        .markdownlint-cli2.jsonc  the tool's settings
        to-findings.mjs        the gate's adapter: runs the tool, writes cofr findings
        sarif-to-findings.mjs  stand-in for a reusable converter cofr would publish
        map.yaml               tool rule ids -> RA5
    selftest/                  required in every standard: tests the runner, not the code
      files/                   a tiny tool whose README breaks every rule, on purpose
        greet.py
        README.md
      expected.yaml            what each gate must find there
  runner/
    README.md                  three locations, steps, gate types (agent-skill, command, manual), needs, digest
    config.example.yaml        per-machine: handlers, agents in order of preference, values for gates' needs
    prompts/
      preamble.md              the runner's part of every agent-skill prompt
      output.md                the findings format, owned by the runner
  frr/README.md                ties gate results together, evaluates policies, issues the certificate
  clearance/README.md          go / no-go for one need, from the certificate
```

## The standard

`readme-accuracy`: the README must match what the code does.

| Rule | Severity | | Checked by |
|---|---|---|---|
| RA1 | critical | examples work as shown | review |
| RA2 | important | every option is documented | review |
| RA3 | important | nothing documented that does not exist | review |
| RA4 | minor | says how to run it and which runtime version | review |
| RA5 | minor | well-formed Markdown | markdown-lint |

The repo's README leaves out `--total` (RA2, important) and says nothing about the Python version (RA4, minor). Markdownlint finds six formatting issues (RA5, minor): code blocks without a language, and table pipes without spaces.

**Rulebook:** `rulebook/README.md` is the only required file. Its front matter is the rule index, the one structured part. Below it, every rule in brief; a rule that needs more links to its own file, and groups of rules can nest in folders. An agent reads the short index first and opens a rule's file only when it applies.

**Self-test:** `selftest/files/` breaks every rule on purpose, and `selftest/expected.yaml` lists what each gate must find. Before a runner first uses this version of the standard for a gate, or after its setup for that gate changes, it runs the gate there; only a pass lets it run the gate for real. (The lint gate's self-test was run for real: exactly the one expected finding.)

**Gates:** one folder per gate under `gates/`, the folder name being the gate's id. Each `gate.yaml` names its type (`agent-skill`, `command` or `manual`) and the rules it `covers`. A `command` gate installs its own tools in `setup` and writes cofr findings itself, through its own adapter; the runner knows no package managers and no tool formats.

## Walk-through

1. `cofr run --files repo`: hashes the four bundle files to `sha256:d1ce49ce...c874` and copies them to an empty folder.
   * First time with this version of `readme-accuracy`: the runner self-tests each gate on `selftest/files/`, gets every expected finding, and logs a pass. Each result below carries a copy of that entry.
   * Gate `review` (agent-skill): the gate needs an agent that can read and run commands; the runner picks the first such agent from its config (Claude Code here). It builds the prompt from its preamble, the rule index, `SKILL.md` and its own output format, runs the agent, writes `review.json`.
   * Gate `markdown-lint` (command): the runner checks Node and npm are there, copies the gate folder to scratch, runs its setup (`npm ci --ignore-scripts`) and its run (`node to-findings.mjs`). The adapter runs markdownlint on the bundle copy, converts its SARIF output to RA5 findings through `map.yaml`, and writes them to `$COFR_FINDINGS`. The runner checks them and writes `markdown-lint.json`. (Done for real: six findings, and the bundle copy unchanged.)
   * A runner without Node would report `markdown-lint` as an error, "not set up for this gate"; another runner could add its result later.
2. `cofr frr --files repo`: loads the standard, finds a `done` result with a matching self-test pass for both gates, gives the findings their severities (one important, seven minor), evaluates both policies, writes `certificate.json`: `develop` go, `main` no-go. `cofr run --frr` does steps 1 and 2 together, hashing once.
3. `cofr clear --files repo --policy develop`: the files and the policies match the certificate. **Go.**
4. `cofr clear --files repo --policy main`: **no-go,** RA2: `--total` is not documented.
5. Document `--total`. The digest changes, so the old results no longer apply: clearance says "these files have not been certified" until the runner and the FRR run again.

To certify a branch against its target's rules: `cofr run --files <branch checkout> --config <target checkout>/.cofr --out <anywhere>`.

## Choices made for the prototype

* **Three locations:** the files, the config (standards list, bundle list, policies) and the output can each be anywhere. Everything in one repository is the default.
* **The bundle list comes with the config,** so a branch checked against its target's config cannot shrink what is checked.
* **Results live in `.cofr/results/`** by default. The bundle lists files explicitly, so results are never in it.
* **One result file per gate:** two runners can run two gates of one standard in parallel.
* **The rule index lives in the rulebook's front matter,** not in `standard.yaml`: one place for rules.
* **The runner owns the findings format** and adds it to every agent prompt. A skill says what to check, never how to answer.
* **A gate declares the rules it covers.** A finding outside them is an error; a rule no gate covers is guidance only.
* **Three gate types: `agent-skill`, `command`, `manual`.** Ecosystem types such as `npm` add little over commands; `container` is the likely fourth.
* **The gate converts its tool's output to cofr findings,** through its own adapter; cofr would publish reusable converters (SARIF, JUnit) as packages. The runner reads one format only.
* **A gate declares its needs** (tools, settings, secrets); a runner that cannot meet them reports the gate as an error without running it.
* **Every standard has a self-test,** and a runner must pass it before its results count (#42, #43): for each gate, each version of the standard, and each setup (agent, model, tool version). The pass is in the runner's log and copied into every result.
* **The gate never names an agent.** It says what the agent must be able to do (`read`, `exec`); the runner picks the first of its agents that can, or the one given with `--agent`.
* **Severity is in neither the agent's answer nor the result file:** it comes from the rule index.
* **A policy requires standards, not gates:** every gate must have a `done` result, all against the same version of the standard.
* **Runners know only their gates; the FRR knows the standards.** The FRR is in the same tool and can run in the same process.
* **The certificate carries the outcome per policy** (#39), with the hash of the policies it used.
* **The digest has the format of `sha256sum` output,** so it can be checked without cofr.
* Not yet: signatures, pinned digests for standards that are not local, the `container` type.
