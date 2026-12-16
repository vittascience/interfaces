#!/usr/bin/env bash
# Serve an interfaces checkout and run a command with local Chrome DevTools.
set -euo pipefail

interfaces=${1:?Usage: with-steami-browser.sh INTERFACES COMMAND [ARGS...]}
shift
http_port=${STEAMI_HTTP_PORT:-8000}
debug_port=${STEAMI_DEBUG_PORT:-9222}
temp=$(mktemp -d)

python3 -m http.server "$http_port" --bind 127.0.0.1 --directory "$interfaces" >"$temp/http.log" 2>&1 &
server_pid=$!
google-chrome --headless --no-sandbox --disable-dev-shm-usage \
  --disable-background-timer-throttling --disable-renderer-backgrounding \
  --remote-debugging-address=127.0.0.1 --remote-debugging-port="$debug_port" \
  --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1" \
  --user-data-dir="$temp/chrome" about:blank >"$temp/chrome.log" 2>&1 &
chrome_pid=$!

cleanup() {
  local result=$?
  kill "$server_pid" "$chrome_pid" 2>/dev/null || true
  wait "$server_pid" "$chrome_pid" 2>/dev/null || true
  if [[ $result -ne 0 ]]; then
    tail -n 25 "$temp/http.log" "$temp/chrome.log" >&2
  fi
  # Chrome child processes can finish writing after the browser process exits.
  if ! rm -rf "$temp" 2>/dev/null; then
    sleep 0.3
    rm -rf "$temp" || true
  fi
}
trap cleanup EXIT

# Wait for the DevTools endpoint: the command would otherwise race Chrome's startup.
for _ in $(seq 1 120); do
  if python3 -c "import urllib.request, sys; urllib.request.urlopen(sys.argv[1], timeout=1)" \
    "http://127.0.0.1:$debug_port/json/version" 2>/dev/null; then
    break
  fi
  if ! kill -0 "$chrome_pid" 2>/dev/null; then
    echo "Chrome exited before DevTools was ready" >&2
    break
  fi
  sleep 0.5
done

export STEAMI_URL="http://127.0.0.1:$http_port/steami/"
export CHROME_DEVTOOLS_URL="http://127.0.0.1:$debug_port"
"$@"
