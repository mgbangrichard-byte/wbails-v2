#!/usr/bin/env python3
from pathlib import Path
import shutil
import sys

path = Path("lib/Utils/rich-message-utils.js")

old = (
    "const { alignment, code, contentText, disclaimerText, footerText, "
    "headerText, imageText, inlineImage, inlineVideo, items, language, latex, "
    "links, noDonation, noHeading, posts, products, reels, "
    "sources: sourceInputs, suggested, richResponse, table, tapLinkUrl, "
    "title, verificationMetadata } = content;"
)

new = (
    "let { alignment, code, contentText, disclaimerText, footerText, "
    "headerText, imageText, inlineImage, inlineVideo, items, language, latex, "
    "links, noDonation, noHeading, posts, products, reels, "
    "sources: sourceInputs, suggested, richResponse, table, tapLinkUrl, "
    "title, verificationMetadata } = content;"
)

if not path.exists():
    print(f"ERROR: file not found: {path}")
    sys.exit(1)

text = path.read_text(encoding="utf-8")

if new in text and old not in text:
    print(f"Already fixed: {path}")
    sys.exit(0)

if old not in text:
    print(f"ERROR: expected declaration was not found in {path}")
    print("The file may already be patched or has changed upstream.")
    sys.exit(1)

backup = path.with_name(path.name + ".before-language-fix")
if not backup.exists():
    shutil.copy2(path, backup)
    print(f"Backup created: {backup}")

text = text.replace(old, new, 1)
path.write_text(text, encoding="utf-8")

print(f"Patched: {path}")
