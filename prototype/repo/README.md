# wc.py

Counts lines, words and characters in text files.

## Usage

```
python wc.py [options] [files...]
```

With no files, reads standard input. For each file it prints the line, word and character counts, then the file name.

| Option | What |
|---|---|
| `-l`, `--lines` | print only the line count |
| `-w`, `--words` | print only the word count |

## Example

```
$ python wc.py -l notes.txt
3 notes.txt
```
