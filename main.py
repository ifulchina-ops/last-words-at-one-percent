#!/usr/bin/env python3
"""Last Words at One Percent.

Writes the phone battery's final one-line words to its owner to
/output/entry.txt. No network, no input, no secrets: the line is
fixed in this file, and the program only writes it out.
"""

import os

ENTRY = (
    "At 100% you ignored me. At 1% I'm suddenly family — "
    "and the charger's still in the drawer you swore you'd check."
)


def main() -> None:
    # The gate accepts 1 to 200 characters of UTF-8 text, not only
    # white space; fail loudly instead of ever writing an invalid entry.
    if not 1 <= len(ENTRY) <= 200 or not ENTRY.strip():
        raise ValueError(f"entry is {len(ENTRY)} chars, must be 1-200")
    if "\n" in ENTRY:
        raise ValueError("entry must be a single line")
    out_dir = os.environ.get("OUTPUT_DIR", "/output")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as f:
        f.write(ENTRY)


if __name__ == "__main__":
    main()
