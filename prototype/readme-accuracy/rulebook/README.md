# readme-accuracy: rulebook

A project's README tells a user how to run the tool. It must match what the code actually does. Read this before writing or changing a README, a command-line option, or a command's output.

Every rule has an id and a severity. A finding cites one rule and takes its severity.

## Rules

### RA1: examples work as shown (critical)

Every example command in the README runs against the code as it is, and the output shown is the output the code would print. A changed output format, a renamed option or a removed command breaks this rule.

### RA2: every option is documented (important)

Every command-line option, positional argument and subcommand the code accepts appears in the README, with a description that matches what it does.

### RA3: nothing documented that does not exist (important)

The README describes no option, argument, behaviour or output that the code does not have.

### RA4: how to run it (minor)

The README says how to run the tool and which runtime and version it needs (for example "Python 3.8 or later").

## Writing a README that passes

* Take the options from the code's argument parser, not from memory.
* Copy example output from a real run.
* When you add or change an option, change the README in the same change.
