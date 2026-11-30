// SARIF 2.1.0 -> cofr findings.
// A stand-in for a small reusable converter cofr would publish as a package,
// so that gates depend on it instead of each writing their own.
//
// map: tool rule id -> standard rule id, with "*" as the fallback.
// A tool rule with no mapping throws: the gate fails rather than guess.

export function sarifToFindings(sarif, map) {
  const findings = [];
  for (const run of sarif.runs ?? []) {
    for (const result of run.results ?? []) {
      const rule = map[result.ruleId] ?? map["*"];
      if (!rule) {
        throw new Error(`no rule mapped for ${result.ruleId}`);
      }
      const location = result.locations?.[0]?.physicalLocation;
      const finding = {
        rule,
        summary: `${result.ruleId}: ${result.message?.text ?? ""}`.slice(0, 400),
      };
      if (location?.artifactLocation?.uri) finding.file = location.artifactLocation.uri;
      if (location?.region?.startLine) finding.line = location.region.startLine;
      findings.push(finding);
    }
  }
  return findings;
}
