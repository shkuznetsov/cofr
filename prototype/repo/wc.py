#!/usr/bin/env python3
"""Count lines, words and characters in text files."""
import argparse
import sys


def count(text):
    return len(text.splitlines()), len(text.split()), len(text)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="*", help="files to read; standard input if none")
    parser.add_argument("-l", "--lines", action="store_true", help="print only the line count")
    parser.add_argument("-w", "--words", action="store_true", help="print only the word count")
    parser.add_argument("--total", action="store_true", help="add a total line for several files")
    args = parser.parse_args()

    sources = [(name, open(name, encoding="utf-8").read()) for name in args.files] or [("-", sys.stdin.read())]
    totals = [0, 0, 0]
    for name, text in sources:
        lines, words, chars = count(text)
        totals = [totals[0] + lines, totals[1] + words, totals[2] + chars]
        print(format_counts(args, lines, words, chars), name)
    if args.total and len(sources) > 1:
        print(format_counts(args, *totals), "total")


def format_counts(args, lines, words, chars):
    if args.lines:
        return str(lines)
    if args.words:
        return str(words)
    return f"{lines} {words} {chars}"


if __name__ == "__main__":
    main()
