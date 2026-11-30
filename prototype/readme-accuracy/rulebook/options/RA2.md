# RA2: every option is documented (important)

Every option, positional argument and subcommand the code accepts appears in the README, with a description that matches what it does.

## What breaks it

* An option added to the parser and not to the README.
* A description that says something different from what the option does.

## Gotchas

* Options the parser adds by itself (`-h`, `--help`) need not be listed.
* An option hidden on purpose (`help=argparse.SUPPRESS`) need not be listed.
* A default value is part of the description when the README states one.
