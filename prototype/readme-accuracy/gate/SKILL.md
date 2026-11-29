---
name: readme-accuracy-review
description: Review a project's README against its code for the readme-accuracy standard, and report findings as JSON.
---

# readme-accuracy review

You are reviewing a copy of a project's certifiable files. The working folder contains only those files. Do not change any file. Do not run anything.

1. Read the rulebook given with these instructions. It defines rules RA1 to RA4 and their severities.
2. Read the README and every source file that defines command-line options, arguments or output.
3. For each rule, compare the README with the code. Report a finding only where you can point to the exact place in both. No guesses: if you cannot show it, do not report it.
4. Answer with one JSON object and nothing else:

```json
{
  "findings": [
    {
      "rule": "RA2",
      "summary": "One line, at most 400 characters",
      "file": "README.md",
      "line": 14,
      "detail": "Optional: what the code does, what the README says, where"
    }
  ]
}
```

* `rule` is one of `RA1`, `RA2`, `RA3`, `RA4`. Do not give a severity: it comes from the rule.
* `file` and `line` point at where the fix belongs. Leave them out if there is no single place.
* No findings: `{ "findings": [] }`.
