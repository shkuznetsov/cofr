# Runner (paper)

Runs gates on certifiable files and writes one result file per gate. Nothing here is code yet: these are the steps the code would follow. The runner and the [FRR](../frr/README.md) are one tool and one codebase (`cofr`), sharing the digest code.

```
cofr run --files <path> [--config <path>] [--out <path>] [--standard readme-accuracy] [--gate review] [--agent <name>] [--frr]
```

## Three locations

| Option | What | Default |
|---|---|---|
| `--files` | the files to certify, e.g. a checkout of the source branch | the current folder |
| `--config` | the folder with `standards.yaml`, `bundle.yaml` and `policies.yaml`, e.g. `.cofr/` in a checkout of the target branch, or a company's own repository | `<files>/.cofr` |
| `--out` | where results and certificates go | `<files>/.cofr/results` |

Everything in one repository is only the simplest case. To certify a branch against its target's rules: check out the target once for `--config` and the branch once for `--files`. The bundle list comes with the config, so a branch cannot leave out the files it would rather not have checked.

Standards are fetched from wherever `standards.yaml` points (a folder here; later a repository, a package, a URL), so they can live outside both checkouts.

## What it runs

With no `--standard`, the runner runs every gate whose type it has a handler for, and skips the rest, saying so. That is what makes a runner partial: a manual runner runs only `manual` gates. `--frr` runs the [FRR](../frr/README.md) straight after, in the same process, reusing the file digest.

## Steps

1. **Read the bundle list** from `<config>/bundle.yaml`. Expand the patterns against `<files>` into a sorted list. A listed file that does not exist is an error.
2. **Compute the digest** (see "Digest" below) and write the manifest to `<out>/<digest>/files.txt`, if not there yet.
3. **Copy the bundle** into a new empty folder. Nothing else: no `.git`, no results, no policies.
4. **Read the standards list** from `<config>/standards.yaml`. Fetch each standard. Compute its digest the same way, over every file in its folder. Read its rule index from `rulebook/README.md`, and its gates from `gates/*/gate.yaml`.
5. **For each gate to run,** find the handler for its `type`. None: skip it and say so.
6. **Check the gate's `needs`** against this runner's configuration ([config.example.yaml](config.example.yaml)). Anything missing: the result is `error`, "this runner is not set up for this gate: no SONAR_TOKEN". The gate does not start.
7. **Self-test, if needed** (see "Self-test" below): if the runner's log has no pass for this version of the standard, this gate and this setup, run the gate on the standard's `selftest/files/` first. A fail: the result is `error`, "runner failed the self-test", and the real run does not happen.
8. **Run the handler** for the gate's type, with a fresh bundle copy, the gate's folder and the gate's settings. It returns findings in the runner's format (below).
9. **Check the findings.** Each `rule` must be in the gate's `covers` list and in the standard's rule index. A finding with any other rule, or output that is not valid, makes the result `error`, never a pass. Severity is not written: it comes from the rule index whenever the result is read.
10. **Write the result** to `<out>/<digest>/<standard>/<gate>.json`, with a copy of the self-test log entry it relied on.

## Findings: the runner's format

The runner, not the standard, defines what a finding looks like. Every handler returns:

```json
{ "findings": [ { "rule": "RA2", "summary": "one line", "file": "README.md", "line": 16, "detail": "optional" } ] }
```

`rule` and `summary` are required; `summary` is at most 400 characters. Standards only have to cite rules by the ids in their rule index. That is what lets one format fit every standard.

## Gate types

Three types. The gate says what to run; the runner's handler for its type knows how.

| Type | Who produces the findings |
|---|---|
| `agent-skill` | an AI agent, prompted by the runner |
| `command` | the gate's own commands |
| `manual` | a person, through the runner's prompts |

A `container` type (an image pinned by digest) is the likely next one: the only way to pin a whole environment, which commands cannot.

### agent-skill

**Which agent.** A runner may have several agents set up: Claude Code on a subscription, a pay-per-use API through OpenRouter, a local model. Its config lists them in order of preference, each with what it can do (`read`, `exec`). For each gate, the runner takes the first agent that can do everything in the gate's `needs.agent`; none: `error`, "not set up for this gate". `--agent <name>` picks one for a run. The gate never names an agent or a model.

Two ways to drive an agent cover most cases:

* `cli`: a coding agent with a non-interactive mode (`claude -p`, `codex exec`, and others), started by a command from the config.
* `api`: any OpenAI-compatible API (OpenAI, OpenRouter, Ollama and the like), driven by cofr's own small agent loop, whose only tools are reading the files and, if the gate needs it, running commands in the copy.

Either way, the result's `by` records the runner, the agent and the model.

**The prompt.** Builds one prompt from four parts, in this order:

1. The runner's preamble ([prompts/preamble.md](prompts/preamble.md)): you are a gate, the files are read-only, report only what you can show.
2. The standard's rule index and brief rules (`rulebook/README.md`), with the rulebook's other files available to read.
3. The gate's skill (`SKILL.md`): what to check, how, and the gotchas.
4. The output format ([prompts/output.md](prompts/output.md)), filled in with the rule ids from the gate's `covers`.

Starts the agent in the bundle copy, with no project configuration and no network, and able to run commands only if the gate needs `exec`. Takes the JSON object from the answer. (Later: a `submit_findings` tool the agent calls, so the answer arrives already checked.)

### command

For anything a program can check: a linter, a test suite, a Perl script, a scanner. The gate lists `setup` commands and one `run` command. The runner:

1. Checks the gate's `needs` (below). Anything missing: `error`, and nothing runs.
2. Copies the gate's folder to a fresh scratch folder; the standard is never changed.
3. Runs each `setup` command, then `run`, through `sh`, in that scratch folder, with:
   * `COFR_FILES`: the copy of the certifiable files. Read only by convention; a fresh copy per gate, so a tool that writes there cannot affect the next gate.
   * `COFR_FINDINGS`: where the gate must write its findings.
   * the values of the gate's needs, as named there.
4. Exit 0 from every command means the gate ran, whatever it found. Anything else: `error`.
5. Reads `COFR_FINDINGS` and goes on to step 9.

Installing tools is the gate's business, in its `setup`: `npm ci --ignore-scripts`, `uv sync --frozen`, `cargo fetch --locked`, whatever its ecosystem uses. The runner knows no package managers. A gate that wants its tools pinned pins them with its own lock file; reviewing a standard includes reading its `setup`.

### Turning tool output into findings: the gate's job

The runner reads exactly one format: the findings format above. A `command` gate must write it, so each gate brings a small adapter that runs its tool, reads the tool's output and maps the tool's rules to the standard's rules. Here: [to-findings.mjs](../readme-accuracy/gates/markdown-lint/to-findings.mjs), with [map.yaml](../readme-accuracy/gates/markdown-lint/map.yaml).

Why the gate and not the runner: the runner never learns a tool's format, so a Perl script, SonarQube and a pen-test suite look the same to it; the adapter is pinned with the tool, in the gate's lock file; and the agent-skill and manual handlers already produce this format, so all three types meet in one place.

To save every standard from writing the same adapter, cofr would publish small converters as ordinary packages (SARIF to findings, JUnit to findings; for npm and Python at least) that a gate lists as a dependency. [sarif-to-findings.mjs](../readme-accuracy/gates/markdown-lint/sarif-to-findings.mjs) stands in for one. They are tools supplied with cofr; the runner does not depend on them.

### manual

Shows the person the rules the gate covers, asks for their findings in the same format, and records their name in `by`. Signing comes later.

### Needs: tools, settings, secrets

A gate states what it needs from the runner, and the runner checks before starting it. A SonarQube gate, for example:

```yaml
# gates/sonarqube/gate.yaml (example, not in this standard)
type: command
covers: [SQ1, SQ2]
needs:
  tools: [sonar-scanner]
  SONAR_HOST: { kind: setting }        # a URL from the runner's config
  SONAR_TOKEN: { kind: secret }        # never written to a result or a log
run: ./scan-and-convert.sh             # reads $SONAR_HOST and $SONAR_TOKEN, writes $COFR_FINDINGS
```

The runner's config gives each need a value ([config.example.yaml](config.example.yaml)). A runner without them reports the gate as `error`, "this runner is not set up for this gate", without running it. Which needs a runner can meet is per machine, never in a repository or a standard.

## Self-test

Every standard brings `selftest/`: files with planted defects (`selftest/files/`), and what each gate must find in them (`selftest/expected.yaml`). It tests the runner, not the code: a runner proves it can do a gate before its results count.

* **When:** before running a gate for the first time on a version of a standard (its digest), and again whenever the runner's setup for that gate changes: another agent, model or tool version.
* **How:** the gate runs on `selftest/files/` exactly as on real files. Every expected finding must be there, matched on rule and file; wording and line may differ. Extra findings are allowed and counted.
* **The runner's log:** one entry per standard digest, gate and setup (`by`): when, how many findings were expected, missed and extra, pass or fail. Kept by the runner, outside any repository.
* **Supplied with every outcome:** each result file carries a copy of the passing entry it relied on, and the FRR checks it.

The runner vouches for itself here. Signatures, or a second runner repeating the self-test, would close that gap later.

## The result file

| Field | What |
|---|---|
| `subject` | the bundle digest |
| `standard` | `<name>@<digest>` of the standard as it was run |
| `gate` | the gate's id within the standard |
| `by` | who ran it: the runner's name, and the agent, tool or person |
| `at` | when it finished |
| `status` | `done`, `error` or `not-run` |
| `selftest` | the runner's log entry for the passing self-test: standard digest, gate, `by`, when, expected, missed, extra |
| `findings` | in the runner's format, above |

Paths give the rest: the folder is the digest, the file name is the gate. Different gates write different files, so runners can work in parallel and each result can be committed on its own. A runner never looks at other gates' results: tying them together is the FRR's job.

## Digest

Algorithm `cofr-files-0`, chosen so that standard tools can reproduce it on any system:

1. For each file, in order of its path (`/` separators, sorted by UTF-8 bytes): one line `<sha256 of its bytes, lowercase hex>  <path>`, as `sha256sum` prints it.
2. Join the lines with `\n`, ending with a `\n`. That text is `files.txt`.
3. The digest is `sha256:` plus the SHA-256 of `files.txt`.

Check by hand on Linux: `cd <bundle copy> && sha256sum <files in order>` gives `files.txt`, and `sha256sum files.txt` gives the digest. (Git Bash on Windows prints ` *` instead of two spaces before each name.)

Speed: SHA-256 runs at roughly a gigabyte a second, so most repositories hash in well under a second, mostly spent reading. For large ones, git already holds a hash of every unchanged tracked file, and a cache keyed on path, size and modification time covers the rest. `--frr` avoids hashing twice.

Known gap: bytes are hashed as they are on disk, so a checkout that converts line endings gives a different digest. The repository's `.gitattributes` keeps them as LF.
