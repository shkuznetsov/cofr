# FRR, the Flight Readiness Review (paper)

Ties the gate results together, evaluates every policy, and issues the certificate. Runs nothing from the project or a standard: no handlers, no network, no AI.

```
cofr-frr <repo>
```

Run it whenever gate results have been added: after the last runner, or just before a merge or release.

## Inputs

* The repository's certifiable files and `.cofr/bundle.yaml`.
* `.cofr/standards.yaml` and each standard's `standard.yaml`: the gate lists and rule severities.
* `.cofr/policies.yaml`.
* The gate results under `.cofr/results/<digest>/`.

## Steps

1. **Hash the certifiable files** (the runner's "Digest") and open `results/<digest>/`. `files.txt` must hash to the folder's name.
2. **Load each standard** and compute its digest.
3. **For every gate of every standard,** find `<standard>/<gate>.json`. It must name this digest as its subject and this standard's digest, and every finding's rule must be in the standard's rule index. Missing: the gate is `not-run`. Wrong subject, wrong standard version or an unknown rule: `error`. Later: check the result's signature.
4. **Give each finding its severity** from the standard's rule index.
5. **Evaluate every policy** in `policies.yaml`: no-go if a required standard has a gate that is not `done`, or if any finding is at a blocking severity; otherwise go. List the reasons for each no-go.
6. **Write `results/<digest>/certificate.json`** (below). Later: sign it, as a separate file next to it.

## The certificate

| Field | What |
|---|---|
| `subject` | the bundle digest |
| `issued` | who ran the FRR, and when |
| `policies` | hash of the `policies.yaml` the outcomes were computed from |
| `standards` | per standard: its digest, and per gate: status, the hash of its result file, who ran it, when |
| `findings` | every finding, with its standard, gate and severity |
| `summary` | counts per severity |
| `outcome` | per policy: `go` or `no-go`, with the reasons for a no-go |

The result-file hashes let anyone check later that the certificate was built from the gate results that are in the folder.

## Known trade-off

The user chose to put the outcomes in the certificate (decision #39), against these arguments: a policy change makes certificates stale though no certified file changed; whoever runs the FRR decides which policies it was judged against; and #12 had the checker recompute outcomes. The `policies` hash keeps the first problem detectable: clearance refuses an outcome computed from different policies.
