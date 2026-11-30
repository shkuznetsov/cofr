# RA1: examples work as shown (critical)

Every example command in the README runs against the code as it is, and the output shown is the output the code would print.

## Why critical

An example is the first thing a user copies. A wrong one fails on their first try, and they stop trusting the rest of the README.

## What breaks it

* A renamed or removed option still used in an example.
* A changed output format: columns reordered, a label added, different spacing.
* An example that depends on a file or setting the README does not mention.

## Examples

Code prints `3 notes.txt` for `-l`:

* Passes: `$ python wc.py -l notes.txt` followed by `3 notes.txt`.
* Fails: the same command followed by `lines: 3  notes.txt`.

## Gotchas

* Placeholder output (`<number> <file>`) is not an example; it is fine.
* Shell prompts (`$ `) are not part of the command.
