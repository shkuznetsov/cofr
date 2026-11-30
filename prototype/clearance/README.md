# Clearance (paper)

Says go or no-go for one need, from the certificate. The word "gate" is kept for a standard's checks.

```
cofr clear --files <path> [--config <path>] [--out <path>] --policy main
```

The same three locations as the [runner](../runner/README.md#three-locations).

## Steps

1. **Hash the certifiable files as they are now** (the runner's "Digest"). Find `<out>/<digest>/certificate.json`. None: **no-go**, "these files have not been certified".
2. **Check the certificate's `policies` hash** against the current `policies.yaml` in `--config`. Different: **no-go**, "the certificate was issued under other policies; run the FRR again".
3. **Read `outcome.<policy>`.** Missing: **no-go**, "the certificate does not evaluate this policy". Otherwise, report its `result` and `because`.
4. Later: check the certificate's signature, and that its issuer is one this need accepts.

## Output

The verdict, with the certificate's reasons. Exit codes: `0` go, `1` no-go, `2` could not decide (a malformed certificate, an unreadable policies file).
