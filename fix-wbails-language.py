#!/usr/bin/env python3
from pathlib import Path
import shutil
import sys

path = Path("lib/Utils/rich-message-utils.js")

if not path.exists():
    print(f"ERROR: missing {path}")
    sys.exit(1)

text = path.read_text(encoding="utf-8")

# Supports the wbails-v2 implementation.
old_wbails = (
    "const { alignment, code, contentText, disclaimerText, footerText, "
    "headerText, imageText, inlineImage, inlineVideo, items, language, latex, "
    "links, noDonation, noHeading, posts, products, reels, "
    "sources: sourceInputs, suggested, richResponse, table, tapLinkUrl, "
    "title, verificationMetadata } = content;"
)

new_wbails = (
    "let { alignment, code, contentText, disclaimerText, footerText, "
    "headerText, imageText, inlineImage, inlineVideo, items, language, latex, "
    "links, noDonation, noHeading, posts, products, reels, "
    "sources: sourceInputs, suggested, richResponse, table, tapLinkUrl, "
    "title, verificationMetadata } = content;"
)

# Supports the larger gitplog implementation.
old_gitplog_start = (
    "const { alignment, code, compatibility, contentText, disclaimerText, "
    "footerText, headerText, html, richHtml, trustedSources, imageText, "
    "image, images, inlineImage, inlineVideo, items, language, latex, links, "
)

new_gitplog_start = (
    "let { alignment, code, compatibility, contentText, disclaimerText, "
    "footerText, headerText, html, richHtml, trustedSources, imageText, "
    "image, images, inlineImage, inlineVideo, items, language, latex, links, "
)

if new_wbails in text or new_gitplog_start in text:
    print(f"Already fixed: {path}")
    sys.exit(0)

if old_wbails in text:
    backup = path.with_name(path.name + ".before-language-fix")
    if not backup.exists():
        shutil.copy2(path, backup)
    path.write_text(text.replace(old_wbails, new_wbails, 1), encoding="utf-8")
    print(f"Patched wbails-v2 declaration: {path}")
    sys.exit(0)

if old_gitplog_start in text:
    backup = path.with_name(path.name + ".before-language-fix")
    if not backup.exists():
        shutil.copy2(path, backup)
    path.write_text(text.replace(old_gitplog_start, new_gitplog_start, 1), encoding="utf-8")
    print(f"Patched gitplog-style declaration: {path}")
    sys.exit(0)

if "language ||= 'javascript';" in text or "language ??= 'javascript';" in text:
    print("ERROR: language assignment exists, but its declaration format differs.")
    print("Inspect the declaration manually:")
    for number, line in enumerate(text.splitlines(), 1):
        if "language" in line and ("const {" in line or "let {" in line):
            print(f"{number}: {line}")
    sys.exit(1)

print("No language reassignment defect found.")
