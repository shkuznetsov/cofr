---
name: readme-accuracy-review
description: Check a project's README against its code for rules RA1 to RA4 of the readme-accuracy standard.
---

# readme-accuracy review

Rules: [RA1](../../rulebook/RA1.md), [RA2](../../rulebook/options/RA2.md), [RA3](../../rulebook/options/RA3.md), RA4 (in the [rulebook](../../rulebook/README.md)).

## How to check

1. **Find the options.** Read the code's argument parser (`argparse`, `click`, `clap`, `commander`, ...), not its help text or comments. List every option, argument and subcommand with what it does.
2. **Find what the README offers:** option tables, usage lines, prose that mentions an option, and every example.
3. **Compare both ways.** In the code, not in the README: RA2. In the README, not in the code: RA3. In both, but described differently: RA2.
4. **Try each example** in the working folder: does it run, and print exactly what is shown? If not: RA1. If you cannot run commands, trace it through the code instead.
5. **Look for how to run it** and a runtime version: RA4.

## Gotchas

* Help options the parser adds by itself are not missing documentation.
* Output formatting is where examples usually drift: spacing, order, labels.
* Report only what you can point to in both the README and the code. If you cannot show it, do not report it.
