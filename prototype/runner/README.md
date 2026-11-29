# Runner (paper)

Applies standards to a repository's certifiable files and writes one result file per gate. Nothing here is code yet: these are the steps the code would follow.

```
cofr-run <repo> [--standard readme-accuracy] [--gate review]
```

With no `--standard`, the runner runs every gate whose type it has a handler for and skips the rest, saying so. That is what makes a runner partial.

## Steps

1. **Read the bundle list:** `<repo>/.cofr/bundle.yaml`. Expand the patterns into a sorted list of files. A listed file that does not exist is an error.
2. **Compute the digest** (see "Digest" below) and write the manifest to `<repo>/.cofr/results/<digest>/files.txt`, if not there yet.
3. **Copy the bundle** into a new empty folder. Nothing else: no `.git`, no results, no policies.
4. **Read the standards list:** `<repo>/.cofr/standards.yaml`. Resolve each `from` (here a folder path, relative to the repo). Compute each standard's digest the same way, over every file in its folder.
5. **For each gate to run,** find the handler for its `type`. None: skip it and say so.
6. **Run the handler** with: the bundle copy, the standard's folder, the gate's settings. It returns findings in the shape of [the gate's SKILL.md](../readme-accuracy/gate/SKILL.md), or something its adapter turns into that.
7. **Check the findings:** each has `rule`, `summary`, and optionally `file`, `line`, `detail`. Each `rule` must be in the standard's `rules`. A finding with an unknown rule, or output that is not valid, makes the result `status: error`, never a pass. Severity is not written: it comes from the standard's rule index whenever the result is read.
8. **Write the result** to `<repo>/.cofr/results/<digest>/<standard>/<gate>.json`.

## The result file

| Field | What |
|---|---|
| `subject` | the bundle digest |
| `standard` | `<name>@<digest>` of the standard as it was run |
| `gate` | the gate's id within the standard |
| `by` | who ran it: the runner's name, and the agent or person |
| `at` | when it finished |
| `status` | `done`, `error` or `not-run` |
| `findings` | `rule`, `summary`, optional `file`, `line` and `detail` |

Paths give the rest: the folder is the digest, the file name is the gate.

Different gates write different files, so runners can work in parallel and each result can be committed on its own. A runner never looks at other gates' results: tying them together is the [FRR](../frr/README.md)'s job.

## The agent-skill handler

* Builds a prompt from the gate's `SKILL.md` and the standard's whole rulebook.
* Starts the agent in the bundle copy, with no project configuration and no network or shell tools, using the command from the local config ([config.example.yaml](config.example.yaml)): prompt on stdin, answer on stdout (decision #5).
* Takes the JSON object from the answer and hands it to step 7. A handler wrapping a tool with large native output (SARIF, JUnit) may keep that output as an extra file; that is the handler's choice, not part of the result.
* Records which agent and model answered.

## Digest

Algorithm `cofr-files-0`, chosen so that standard tools can reproduce it on any system:

1. For each file, in order of its path (`/` separators, sorted by UTF-8 bytes): one line `<sha256 of its bytes, lowercase hex>  <path>`, as `sha256sum` prints it.
2. Join the lines with `\n`, ending with a `\n`. That text is `files.txt`.
3. The digest is `sha256:` plus the SHA-256 of `files.txt`.

Check by hand on Linux: `cd <bundle copy> && sha256sum <files in order>` gives `files.txt`, and `sha256sum files.txt` gives the digest. (Git Bash on Windows prints ` *` instead of two spaces before each name, so compare with that in mind.)

Known gap: bytes are hashed as they are on disk, so a checkout that converts line endings (Windows `autocrlf`) gives a different digest. To settle later.
