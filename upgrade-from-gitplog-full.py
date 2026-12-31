#!/usr/bin/env python3
from pathlib import Path
import json
import re
import shutil
import sys

TARGET = Path(".").resolve()
SOURCE = (TARGET.parent / "gitplog").resolve()
BACKUP = TARGET / ".gitplog-upgrade-backup"

if not (TARGET / "package.json").exists():
    print("ERROR: run this from the wbails-v2 package root")
    sys.exit(1)

if not (SOURCE / "package.json").exists():
    print(f"ERROR: gitplog folder not found at {SOURCE}")
    print("Expected gitplog and wbails-v2 to be sibling folders.")
    sys.exit(1)

BACKUP.mkdir(exist_ok=True)

# These are the core files required for gitplog's newer socket/message features.
FILES = [
    "WAProto/V",
    "WAProto/WAProto.proto",
    "WAProto/index.js",
    "WAProto/index.d.ts",

    "lib/index.js",
    "lib/index.d.ts",

    "lib/Socket/messages-send.js",
    "lib/Socket/messages-recv.js",
    "lib/Socket/index.js",
    "lib/Socket/interactive-handler.js",
    "lib/Socket/aigroups.js",
    "lib/Socket/username.js",
    "lib/Socket/groups.js",
    "lib/Socket/chats.js",
    "lib/Socket/graphql.js",
    "lib/Socket/interop.js",
    "lib/Socket/privacy.js",
    "lib/Socket/registration.js",
    "lib/Socket/managed-account.js",
    "lib/Socket/socket.js",
    "lib/Socket/status-actions.js",

    "lib/Utils/auth-utils.js",
    "lib/Utils/bot-capabilities.js",
    "lib/Utils/bot-planning-replay.js",
    "lib/Utils/business.js",
    "lib/Utils/c2582.js",
    "lib/Utils/chat-utils.js",
    "lib/Utils/companion-reg-client-utils.js",
    "lib/Utils/consumer-application.js",
    "lib/Utils/crypto.js",
    "lib/Utils/decode-wa-message.js",
    "lib/Utils/direct-chat-theme.js",
    "lib/Utils/event-buffer.js",
    "lib/Utils/experimental-proto.js",
    "lib/Utils/generics.js",
    "lib/Utils/group-history.js",
    "lib/Utils/group-wallpaper.js",
    "lib/Utils/history.js",
    "lib/Utils/identity-change-handler.js",
    "lib/Utils/index.js",
    "lib/Utils/jid-display-normalization.js",
    "lib/Utils/link-preview.js",
    "lib/Utils/logger.js",
    "lib/Utils/make-mutex.js",
    "lib/Utils/med.js",
    "lib/Utils/message-composer.js",
    "lib/Utils/message-inspect.js",
    "lib/Utils/message-retry-manager.js",
    "lib/Utils/messages-media.js",
    "lib/Utils/messages.js",
    "lib/Utils/meta-a2ui.js",
    "lib/Utils/meta-ai-msmsg.js",
    "lib/Utils/meta-compositing.js",
    "lib/Utils/message-security.js",
    "lib/Utils/native-flow.js",
    "lib/Utils/newsletter-live-update-utils.js",
    "lib/Utils/newsletter-status-utils.js",
    "lib/Utils/noise-handler.js",
    "lib/Utils/offline-node-processor.js",
    "lib/Utils/poll-manager.js",
    "lib/Utils/pre-key-manager.js",
    "lib/Utils/process-message.js",
    "lib/Utils/reporting-utils.js",
    "lib/Utils/rich-message-utils.js",
    "lib/Utils/signal.js",
    "lib/Utils/source-grep.js",
    "lib/Utils/stanza-ack.js",
    "lib/Utils/sticker-annotation.js",
    "lib/Utils/sync-action-utils.js",
    "lib/Utils/tc-token-utils.js",
    "lib/Utils/use-multi-file-auth-state.js",
    "lib/Utils/use-single-file-auth-state.js",
    "lib/Utils/use-sqlite-auth-state.js",
    "lib/Utils/validate-connection.js",
    "lib/Utils/view-once-utils.js",
    "lib/Utils/voip-rekey.js",
    "lib/Utils/welcome-flow.js",

    "lib/Types/index.js",
    "lib/Types/RichType.js",
    "lib/Types/Message.js",
    "lib/Types/Socket.js",
    "lib/Types/Events.js",

    "lib/Defaults/index.js",
    "lib/Defaults/ban-checker.js",

    "lib/WABinary/index.js",
    "lib/WABinary/constants.js",
    "lib/WABinary/decode.js",
    "lib/WABinary/encode.js",
    "lib/WABinary/generic-utils.js",
    "lib/WABinary/jid-utils.js",
    "lib/WABinary/types.js",

    "lib/WAM/index.js",
    "lib/WAM/constants.js",
    "lib/WAM/encode.js",

    "lib/Signal/Group/ciphertext-message.js",
    "lib/Signal/Group/group_cipher.js",
    "lib/Signal/Group/group-session-builder.js",
    "lib/Signal/Group/index.js",
    "lib/Signal/Group/keyhelper.js",
    "lib/Signal/Group/sender-chain-key.js",
    "lib/Signal/Group/sender-key-distribution-message.js",
    "lib/Signal/Group/sender-key-message.js",
    "lib/Signal/Group/sender-key-name.js",
    "lib/Signal/Group/sender-key-record.js",
    "lib/Signal/Group/sender-key-state.js",
    "lib/Signal/Group/sender-message-key.js",
    "lib/Signal/libsignal.js",

    "lib/Store/index.js",
    "lib/Store/make-cache-manager-store.js",
    "lib/Store/make-in-memory-store.js",
    "lib/Store/make-ordered-dictionary.js",
    "lib/Store/object-repository.js",

    "lib/WAUSync/index.js",
    "lib/WAUSync/USyncQuery.js",
    "lib/WAUSync/USyncUser.js",
]

# New builder modules exported by gitplog.
FILES += [
    "lib/Builders/A2UI.js",
    "lib/Builders/AIRich.js",
    "lib/Builders/Button.js",
    "lib/Builders/Carousel.js",
    "lib/Builders/CFC.js",
    "lib/Builders/MetaA2UI.js",
]

# Full Call implementation.
CALL_DIR = SOURCE / "lib" / "Call"
if CALL_DIR.exists():
    for p in sorted(CALL_DIR.rglob("*")):
        if p.is_file():
            FILES.append(str(p.relative_to(SOURCE)))

def backup_existing(relative):
    source = TARGET / relative
    if not source.exists():
        return

    destination = BACKUP / relative
    destination.parent.mkdir(parents=True, exist_ok=True)

    if not destination.exists():
        shutil.copy2(source, destination)

def copy_file(relative):
    source = SOURCE / relative
    destination = TARGET / relative

    if not source.exists():
        print(f"SKIP missing source: {relative}")
        return False

    backup_existing(relative)
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, destination)
    print(f"UPDATED {relative}")
    return True

copied = 0
seen = set()

for relative in FILES:
    if relative in seen:
        continue
    seen.add(relative)
    copied += int(copy_file(relative))

# Merge gitplog runtime dependencies into wbails-v2/package.json.
target_package_path = TARGET / "package.json"
source_package_path = SOURCE / "package.json"

target_package = json.loads(target_package_path.read_text(encoding="utf-8"))
source_package = json.loads(source_package_path.read_text(encoding="utf-8"))

target_deps = target_package.setdefault("dependencies", {})
source_deps = source_package.get("dependencies", {})

for name in [
    "protobufjs",
    "@babel/parser",
    "@cacheable/node-cache",
    "@hapi/boom",
    "link-preview-js",
    "sharp",
    "whatsapp-rust-bridge",
    "ws",
]:
    if name in source_deps:
        old = target_deps.get(name)
        target_deps[name] = source_deps[name]
        if old != target_deps[name]:
            print(f"PACKAGE dependency: {name}={target_deps[name]}")

# Call support is optional at runtime, but these are needed if the Call API
# is actually used.
peer_deps = target_package.setdefault("peerDependencies", {})
peer_meta = target_package.setdefault("peerDependenciesMeta", {})

peer_deps.setdefault("@roamhq/wrtc", "^0.10.0")
peer_deps.setdefault("@napi-rs/image", "^1.12.0")
peer_deps.setdefault("better-sqlite3", "^11.0.0")
peer_deps.setdefault("jimp", "^1.6.1")

for name in ["@roamhq/wrtc", "@napi-rs/image", "better-sqlite3", "jimp"]:
    peer_meta.setdefault(name, {"optional": True})

# qrcode-terminal is dynamically imported by gitplog's Call code.
target_deps.setdefault("qrcode-terminal", "^0.12.0")

package_backup = BACKUP / "package.json"
if not package_backup.exists():
    shutil.copy2(target_package_path, package_backup)

target_package_path.write_text(
    json.dumps(target_package, indent=2) + "\n",
    encoding="utf-8",
)

# Fix the active gitplog rich-message parser defect:
# const { ..., language, ... } = content;
# language ||= 'javascript';
rich_path = TARGET / "lib/Utils/rich-message-utils.js"
rich_text = rich_path.read_text(encoding="utf-8")

pattern = re.compile(
    r"(?m)^(\s*)const (\{[^\n]*\blanguage\b[^\n]*\}) = content;"
)

match = pattern.search(rich_text)
if match and "language ||= 'javascript';" in rich_text:
    backup_existing("lib/Utils/rich-message-utils.js")
    replacement = f"{match.group(1)}let {match.group(2)} = content;"
    rich_text = rich_text[:match.start()] + replacement + rich_text[match.end():]
    rich_path.write_text(rich_text, encoding="utf-8")
    print("FIXED language const reassignment in rich-message-utils.js")
else:
    print("No active language const reassignment found, or it is already fixed.")

print()
print(f"Copied/updated {copied} file(s).")
print(f"Backups are stored in: {BACKUP}")
print()
print("Important: Call resources are not bundled by this source archive.")
print("VoIP may require WAWebVoipWebWasmWorkerResource at runtime.")
