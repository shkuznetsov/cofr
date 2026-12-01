# The `cofr` command (draft)

One program, five commands. The first three are the whole loop; the last two are helpers.

These names replace `run`, `frr`, `clear` and `digest`, and a standard's "gates" become "checks". The rest of the prototype still uses the old words until it is revised.

```
cofr check        run checks, write one result per check
cofr certify      collect the results into one certificate
cofr gate         go / no-go for one policy
cofr selftest     prove a standard's checks fire correctly on this runner
cofr fingerprint  print the fingerprint of the files, and the list it came from
```

## Shared options

Every command takes the same three locations, with the same defaults:

| Option | What | Default |
|---|---|---|
| `--files <path>` | the files to certify | the current folder |
| `--config <path>` | the folder with `standards.yaml`, `files.yaml`, `policies.yaml` | `<files>/.cofr` |
| `--out <path>` | where results and certificates go | `<files>/.cofr/results` |

## `cofr check`

```
cofr check [--standard <name>] [--check <id>] [--agent <name>] [--certify]
```

* Runs every check this runner can run; skips the rest and says which and why.
* `--standard`, `--check`: only these. `--agent`: use this agent for agent checks.
* Self-tests first where its log has no pass for this standard version, check and setup.
* `--certify`: run `cofr certify` straight after, without hashing twice.
* Exit 0: every check it tried finished (findings or not). 1: at least one check ended in error, including a failed self-test. 2: could not start (bad config, missing file).

## `cofr certify`

```
cofr certify
```

* Checks every result, evaluates every policy, writes `certificate.json`.
* Exit 0: certificate written, whatever the outcomes. 2: could not write one (no results folder for these files, bad config).

## `cofr gate`

```
cofr gate --policy <name>
```

* Reads the certificate for these files and these policies, and answers.
* Exit 0: go. 1: no-go, with the reasons. 2: cannot tell: no certificate for these files, or it was issued under other policies.

## `cofr selftest`

```
cofr selftest [--standard <name>] [--check <id>] [--agent <name>]
```

* Runs the self-test and logs the result, nothing else. For checking a new agent or model, or a new version of a standard, before a real run.
* Exit 0: all passed. 1: at least one failed, with what was missed.

## `cofr fingerprint`

```
cofr fingerprint
```

* Prints the fingerprint on the first line, then `files.txt`. Writes nothing.

## Output

* Text for people on the screen; the files (results, certificate, log) are the output for machines. A `--json` option can come later if a script needs the screen output.
* Exit codes mean the same everywhere: 0 fine or go, 1 something to fix, 2 could not do the job.

## Typical use

```sh
# On my machine, before a commit
cofr check --certify && cofr gate --policy develop

# In CI, at a merge: the branch's files, the target branch's rules
cofr gate --files . --config ../target/.cofr --policy main

# Trying a new model before trusting it
cofr selftest --agent openrouter
```

## Next: managing the standards

Commands so that nobody edits the standards list by hand (not designed yet):

```
cofr init               create .cofr/, asking a few questions
cofr add <from>         fetch a standard, check it against its own lock, add it to the list and the repo's lock
cofr remove <name>      take it out again
cofr update [<name>]    fetch newer versions the list allows, update the lock
cofr install            fill .cofr/standards/ from the lock, e.g. on a fresh clone
```
