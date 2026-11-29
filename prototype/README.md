# Paper prototype (2026-11-29)

The smallest complete loop: one repository, one standard with one gate, a runner, the FRR and clearance. The three tools are described, not built. The result files are worked examples, with real digests.

```
prototype/
  repo/                      the project: certifiable code plus its cofr configuration
    wc.py                    a tiny word-count tool (Python, to keep away from npm)
    README.md                its README, with two planted defects
    .cofr/
      standards.yaml         which standards apply: readme-accuracy, from ../readme-accuracy
      bundle.yaml            which files are certified
      policies.yaml          go / no-go for develop and main (not certified)
      results/
        <digest>/            one folder per certified content
          files.txt          the manifest: its hash is the folder's name
          certificate.json   issued by the FRR: all standards, findings, and go / no-go per policy
          readme-accuracy/
            review.json      the result of gate "review"
  readme-accuracy/           the standard, next to the repo
    standard.yaml            name, version, rule index (id -> severity), gates
    rulebook/README.md       the rules, written for the agent that writes code
    gate/SKILL.md            gate "review", type agent-skill: what the reviewing agent does
  runner/
    README.md                the runner's steps, the agent-skill handler, the digest algorithm
    config.example.yaml      per-machine: which handlers, which agent command
  frr/
    README.md                ties gate results together, evaluates policies, issues the certificate
  clearance/
    README.md                go / no-go for one need, from the certificate
```

## The standard

`readme-accuracy`: the README must match what the code does.

| Rule | Severity | |
|---|---|---|
| RA1 | critical | examples work as shown |
| RA2 | important | every option is documented |
| RA3 | important | nothing documented that does not exist |
| RA4 | minor | says how to run it and which runtime version |

The repo's README leaves out `--total` (RA2, important) and says nothing about the Python version (RA4, minor).

## Walk-through

1. `cofr-run repo`: hashes the four bundle files to `sha256:d1ce49ce...c874`, copies them to an empty folder, runs gate `review` through the agent-skill handler, and writes `review.json`.
   The runner knows only the gates it runs. A manual runner, or one for another gate type, would add its own file later.
2. `cofr-frr repo`: loads the standard, finds a `done` result for its only gate, gives the findings their severities (one important, one minor), evaluates both policies, and writes `certificate.json`: `develop` go, `main` no-go.
3. `cofr-clear repo --policy develop`: the files and the policies match the certificate. **Go.**
4. `cofr-clear repo --policy main`: **no-go,** RA2: `--total` is not documented.
5. Document `--total` in the README. The digest changes, so the old results no longer apply: clearance says "these files have not been certified" until the runner and the FRR run again.

## Choices made for the prototype

* **Results live in `.cofr/results/`**, one folder instead of `.cofr` plus another. The bundle lists files explicitly, so results are never in it.
* **One result file per gate,** not per standard: two runners can then run two gates of one standard in parallel. Changes #34's "one file per standard".
* **The standard has a machine-readable rule index** in `standard.yaml`; the rulebook is prose. The two can drift apart; acceptable for now.
* **Severity is in neither the agent's answer nor the result file:** whoever reads a result takes it from the standard's rule index (#33).
* **A policy requires standards, not gates:** every gate the standard declares must have a `done` result, all against the same version of the standard. A single gate can still be named (`readme-accuracy/review`).
* **Runners know only their gates; the FRR knows the standards.** It is the one step that loads standard metadata.
* **The certificate carries the outcome per policy** (#39), with the hash of the policies it used, so clearance can refuse outcomes computed under other policies.
* **The digest is `sha256sum`-shaped**, so it can be checked without cofr.
* Not yet: signatures (a separate file next to the result), pinned digests for standards that are not local, line endings.
