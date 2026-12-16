#!/usr/bin/env bash
# Run the pinned library's Blockly extractor on a clean interfaces checkout.
set -euo pipefail

interfaces=${1:?Usage: extract-steami-blocks.sh INTERFACES VALIDATOR}
validator=${2:?Usage: extract-steami-blocks.sh INTERFACES VALIDATOR}
scripts=$(dirname "$0")
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
for attempt in 1 2 3; do
  if bash "$scripts/with-steami-browser.sh" "$interfaces" \
    node "$validator/scripts/extract_vittascience_blocks.mjs" "$interfaces" >"$temp/fixture.json" 2>"$temp/extractor.log"; then
    cat "$temp/fixture.json"
    exit 0
  fi
  # The initial navigation can replace the execution context of a newly opened tab.
  if [[ $attempt -eq 3 ]] || ! grep -Fq 'Execution context was destroyed' "$temp/extractor.log"; then
    cat "$temp/extractor.log" >&2
    exit 1
  fi
done
