#!/usr/bin/env python3
"""Select official Ubuntu mirrors; retain suites, signing keys and other repos."""

from pathlib import Path
import re
import sys


def configure(root):
    for name, origin in [
        ("apt-mirrors.txt", "archive.ubuntu.com"),
        ("apt-security-mirrors.txt", "security.ubuntu.com"),
    ]:
        path = root / name
        if path.is_file():
            path.write_text("https://" + origin + "/ubuntu/\n")
    for path in [root / "sources.list", *sorted((root / "sources.list.d").glob("*.sources")),
                 *sorted((root / "sources.list.d").glob("*.list"))]:
        if path.is_file():
            original = path.read_text()
            updated = re.sub(
                r"https?://[a-z0-9-]+\.ec2\.archive\.ubuntu\.com/ubuntu/?(?=\s|$)",
                "https://archive.ubuntu.com/ubuntu/", original,
            )
            if updated != original:
                path.write_text(updated)


if __name__ == "__main__":
    configure(Path(sys.argv[1]))
