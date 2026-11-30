#!/usr/bin/env python3
"""Print a greeting."""
import argparse


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--name", default="world", help="who to greet")
    parser.add_argument("--shout", action="store_true", help="print in capitals")
    args = parser.parse_args()
    text = f"Hello, {args.name}!"
    print(text.upper() if args.shout else text)


if __name__ == "__main__":
    main()
