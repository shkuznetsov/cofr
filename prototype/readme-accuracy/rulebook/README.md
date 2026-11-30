---
# The rule index: the only structured part of the rulebook.
# Programs read this; people and agents read the rest.
rules:
  RA1: { severity: critical,  title: Examples work as shown,                 file: RA1.md }
  RA2: { severity: important, title: Every option is documented,             file: options/RA2.md }
  RA3: { severity: important, title: Nothing documented that does not exist, file: options/RA3.md }
  RA4: { severity: minor,     title: Says how to run it }
  RA5: { severity: minor,     title: Well-formed Markdown }
---

# readme-accuracy

A project's README tells a user how to run the tool. It must match what the code actually does. Read this before writing or changing a README, a command-line option, or a command's output.

Every rule has an id and a severity. A finding cites one rule and takes its severity. Rules with a file of their own are explained there in full; read that file when the rule applies to what you are doing.

## Rules in brief

* **RA1, critical: examples work as shown.** Every example command runs against the code as it is, and prints what the README shows. [More](RA1.md)
* **Options** ([overview](options/README.md)):
  * **RA2, important: every option is documented.** [More](options/RA2.md)
  * **RA3, important: nothing documented that does not exist.** [More](options/RA3.md)
* **RA4, minor: says how to run it.** The README says how to run the tool and which runtime and version it needs, for example "Python 3.8 or later".
* **RA5, minor: well-formed Markdown.** The README passes the standard's Markdown lint settings: headings in order, fenced code blocks with a language, no trailing spaces.

## Writing a README that passes

* Take the options from the code's argument parser, not from memory.
* Copy example output from a real run.
* When you add or change an option, change the README in the same change.
