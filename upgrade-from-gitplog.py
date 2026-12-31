#!/usr/bin/env python3
from pathlib import Path
import shutil
import sys

WBails = Path(".").resolve()
Gitplog = (WBails.parent / "gitplog").resolve()

if not Gitplog.exists():
    print(f"ERROR: gitplog folder not found at {Gitplog}")
    print("Expected both folders to be siblings:")
    print("  parent/wbails-v2/")
    print("  parent/gitplog/")
    sys.exit(1)

if not (WBails / "package.json").exists():
    print("ERROR: run this script from the wbails-v2 package root")
    sys.exit(1)

if not (Gitplog / "package.json").exists():
    print(f"ERROR: invalid gitplog folder: {Gitplog}")
    sys.exit(1)

# These are additive modules present in gitplog but absent from wbails-v2.
# They do not overwrite wbails-v2's existing protocol/core implementation.
ADDITIVE_FILES = [
    "lib/Builders/A2UI.js",
    "lib/Builders/AIRich.js",
    "lib/Builders/Button.js",
    "lib/Builders/Carousel.js",
    "lib/Builders/CFC.js",
    "lib/Builders/MetaA2UI.js",

    "lib/Socket/status-actions.js",

    "lib/Utils/c2582.js",
    "lib/Utils/direct-chat-theme.js",
    "lib/Utils/experimental-proto.js",
    "lib/Utils/group-wallpaper.js",
    "lib/Utils/med.js",
    "lib/Utils/message-security.js",
    "lib/Utils/meta-a2ui.js",
    "lib/Utils/newsletter-live-update-utils.js",
    "lib/Utils/newsletter-status-utils.js",
    "lib/Utils/poll-manager.js",
    "lib/Utils/scheduled-message.js",
    "lib/Utils/sticker-annotation.js",
]

# Optional VoIP modules are copied separately because they may require
# platform-specific resources and native/runtime support.
OPTIONAL_CALL_FILES = [
    "lib/Call/audio-feeder.mjs",
    "lib/Call/audio-recorder.mjs",
    "lib/Call/cody-v2.mjs",
    "lib/Call/fetch-wasm-resources.mjs",
    "lib/Call/index.mjs",
    "lib/Call/relay-transport.mjs",
    "lib/Call/signaling.mjs",
    "lib/Call/types.mjs",
    "lib/Call/video-feeder.mjs",
    "lib/Call/voip-resources.mjs",
    "lib/Call/wasm-engine.mjs",
    "lib/Call/worker-bootstrap.mjs",
]

def copy_with_backup(relative):
    source = Gitplog / relative
    target = WBails / relative

    if not source.exists():
        print(f"SKIP missing in gitplog: {relative}")
        return False

    target.parent.mkdir(parents=True, exist_ok=True)

    if target.exists():
        backup = target.with_name(target.name + ".before-gitplog-upgrade")
        if not backup.exists():
            shutil.copy2(target, backup)
            print(f"BACKUP {target} -> {backup}")

    shutil.copy2(source, target)
    print(f"ADDED/UPDATED {target}")
    return True

print(f"Using gitplog source: {Gitplog}")
print(f"Updating wbails source: {WBails}")
print()

copied = 0
for relative in ADDITIVE_FILES:
    copied += int(copy_with_backup(relative))

print()
print(f"Copied {copied} additive gitplog module(s).")
print()
print("The following were intentionally NOT overwritten:")
print("  - WAProto/index.js")
print("  - lib/Socket/index.js")
print("  - lib/Socket/messages-send.js")
print("  - lib/Socket/messages-recv.js")
print("  - lib/Utils/rich-message-utils.js")
print("  - all other existing wbails-v2 core files")
print()
print("Run the language fix next.")
