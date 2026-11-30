// The gate's adapter: runs markdownlint on the certifiable files and writes
// cofr findings. The runner sets:
//   COFR_FILES     the copy of the certifiable files (read only)
//   COFR_FINDINGS  where to write the findings JSON
// The working folder is the runner's scratch copy of this gate's folder.
// Exit 0: the gate ran (with or without findings). Anything else: the gate failed.

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { main as markdownlint } from "markdownlint-cli2";
import sarifFormatter from "markdownlint-cli2-formatter-sarif";
import { parse } from "yaml";
import { sarifToFindings } from "./sarif-to-findings.mjs";

const files = process.env.COFR_FILES;
const out = process.env.COFR_FINDINGS;
if (!files || !out) {
  console.error("COFR_FILES and COFR_FINDINGS must be set");
  process.exit(2);
}

const here = process.cwd();
const sarifPath = path.join(here, "markdownlint.sarif");   // in the gate's scratch copy, never in COFR_FILES

const exitCode = await markdownlint({
  directory: files,
  argv: ["**/*.md", "--config", path.join(here, ".markdownlint-cli2.jsonc")],
  optionsOverride: { outputFormatters: [[sarifFormatter, { name: sarifPath }]] },
  logError: (message) => console.error(message),
});
if (exitCode > 1) {                     // 0: clean, 1: lint findings, 2: markdownlint itself failed
  process.exit(2);
}

const sarif = JSON.parse(await readFile(sarifPath, "utf8"));
const map = parse(await readFile(path.join(here, "map.yaml"), "utf8"));
await writeFile(out, JSON.stringify({ findings: sarifToFindings(sarif, map) }, null, 2) + "\n");
