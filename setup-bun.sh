#!/usr/bin/env bash
set -Eeuo pipefail

cd "$(dirname "$0")"

if ! command -v bun >/dev/null 2>&1; then
  echo "ERROR: Bun is not installed or is not on PATH."
  echo "Install Bun first: https://bun.sh/docs/installation"
  exit 1
fi

echo "Bun version:"
bun --version

echo "Installing dependencies with Bun..."
bun install

echo "Checking protobufjs..."
bun -e "console.log(require.resolve('protobufjs'))"

echo "Checking WAProto..."
bun --eval '
  import("./WAProto/index.js")
    .then(() => console.log("WAProto OK"))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
'

echo "Checking package import..."
bun --eval '
  import("./lib/index.js")
    .then((mod) => {
      console.log("Package import OK");
      console.log("makeWASocket:", typeof mod.makeWASocket);
      console.log("Button:", typeof mod.Button);
      console.log("AIRich:", typeof mod.AIRich);
      console.log("CFC:", typeof mod.CFC);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
'

echo "Bun setup completed."
