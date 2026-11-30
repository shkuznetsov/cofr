# Options

"Options" means everything a user can type after the command: flags (`-l`), long options (`--lines`), positional arguments (`files...`) and subcommands. Two rules keep the README and the code's options the same set:

* [RA2](RA2.md), important: everything the code accepts is in the README.
* [RA3](RA3.md), important: everything the README offers is in the code.

The code's argument parser is the truth. Short and long forms of one option count as one option.
