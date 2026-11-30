# FRR, the Flight Readiness Review (paper)

Ties the gate results together, evaluates every policy, and issues the certificate. Runs nothing from the project or a standard: no handlers, no network, no AI.

```
cofr frr --files <path> [--config <path>] [--out <path>]
```

The same three locations as the [runner](../runner/README.md#three-locations), with the same defaults. Run it whenever gate results have been added: after the last runner, just before a merge or release, or as part of a run (`cofr run --frr`), which reuses the file digest instead of hashing twice.

## Inputs

* The certifiable files (`--files`), and `bundle.yaml` from `--config`.
* `standards.yaml` from `--config`, and each standard it points to: the gate list (`gates/*/gate.yaml`) and the rule index (`rulebook/README.md`).
* `policies.yaml` from `--config`.
* The gate results under `<out>/<digest>/`.

## Steps

1. **Hash the certifiable files** (the runner's "Digest") and open `<out>/<digest>/`. `files.txt` must hash to the folder's name.
2. **Load each standard** and compute its digest. Read its rule index and its gates.
3. **For every gate of every standard,** find `<standard>/<gate>.json`. It must name this digest as its subject and this standard's digest, and every finding's rule must be in that gate's `covers` and in the rule index. It must carry a passing self-test for this standard's digest, this gate and the same `by`. Missing: the gate is `not-run`. Wrong subject, wrong standard version, an unknown rule, or no matching self-test pass: `error`. Later: check the result's signature.
4. **Give each finding its severity** from the standard's rule index.
5. **Evaluate every policy** in `policies.yaml`: no-go if a required standard has a gate that is not `done`, or if any finding is at a blocking severity; otherwise go. List the reasons for each no-go.
6. **Write `<out>/<digest>/certificate.json`** (below). Later: sign it, as a separate file next to it.

## The certificate

| Field | What |
|---|---|
| `subject` | the bundle digest |
| `issued` | who ran the FRR, and when |
| `policies` | hash of the `policies.yaml` the outcomes were computed from |
| `standards` | per standard: its digest, and per gate: status, the hash of its result file, who ran it, when, and when its self-test passed |
| `findings` | every finding, with its standard, gate and severity |
| `summary` | counts per severity |
| `outcome` | per policy: `go` or `no-go`, with the reasons for a no-go |

The result-file hashes let anyone check later that the certificate was built from the gate results that are in the folder.

## Known trade-off

The user chose to put the outcomes in the certificate (decision #39), against these arguments: a policy change makes certificates stale though no certified file changed; whoever runs the FRR decides which policies it was judged against; and #12 had the checker recompute outcomes. The `policies` hash keeps the first problem detectable: clearance refuses an outcome computed from different policies.
