## Your answer

Answer with one JSON object and nothing else:

```json
{
  "findings": [
    {
      "rule": "one of: {{rules}}",
      "summary": "one line, at most 400 characters",
      "file": "path in the working folder, if there is one place to fix",
      "line": 1,
      "detail": "optional: what the code does, what the documentation says, where"
    }
  ]
}
```

* `rule` must be one of: {{rules}}. Do not give a severity: it comes from the rule.
* Leave out `file` and `line` if there is no single place.
* No findings: `{ "findings": [] }`.
