#!/bin/bash
# The one-line install (tools/package-mac/install.sh) on a throwaway Mac (GitHub runner), with the finished release
# zips served from this computer, and the first start the way a user does it: through Launch Services.
#   tools/package-mac/qa/install-test.sh <dir with the zips and install-mac.sh> <evidence dir>
# The release app has the production site compiled in: it refuses to run unless that name points to this computer.
set -euo pipefail
dir=$(cd "$1" && pwd); mkdir -p "$2"; evidence=$(cd "$2" && pwd)
[ "${GITHUB_ACTIONS:-}" = true ] || { echo "only on a GitHub runner: it starts the app with the real data folder"; exit 2; }
dscacheutil -q host -a name fluxgate.tech | grep -q '127\.0\.0\.1' || { echo "refusing to start: pin fluxgate.tech to 127.0.0.1 first"; exit 2; }
exec > >(tee "$evidence/install.log") 2>&1

port=18765
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$dir" >"$evidence/http.log" 2>&1 & server=$!
trap 'kill $server 2>/dev/null || true' EXIT
for _ in 1 2 3 4 5 6 7 8 9 10; do curl -fs "http://127.0.0.1:$port/" >/dev/null && break; sleep 1; done
target=$(mktemp -d); app=$target/FluxgateAgent.app
run() { curl -fsSL "http://127.0.0.1:$port/${1:-install-mac.sh}" | FLUXGATE_INSTALL_TEST_BASE=http://127.0.0.1:$port FLUXGATE_INSTALL_TEST_DIR=$target sh; }
failed=0
check() { local what=$1; shift; if "$@"; then echo "PASS $what"; else echo "FAIL $what"; failed=1; fi; }
left() { [ -z "$(find "$target" -maxdepth 1 -name '.fluxgate-install.*')" ]; }
unquarantined() { ! xattr -r "$app" | grep -q com.apple.quarantine; }

run; check "a new install" test -x "$app/Contents/MacOS/FluxgateAgent"
check "nothing left behind" left
check "no quarantine mark, so macOS does not stop the first start" unquarantined

touch "$app/older-copy"
sed -E "s/^(  sha_(arm64|x64)=').{8}/\100000000/" "$dir/install-mac.sh" > "$dir/wrong.sh"
if run wrong.sh; then echo "FAIL a wrong checksum is refused"; failed=1; else echo "PASS a wrong checksum is refused"; fi
rm "$dir/wrong.sh"
check "the older copy is still there after a refused package" test -e "$app/older-copy"
check "nothing left behind after a refused package" left
run; check "the older copy is replaced" test ! -e "$app/older-copy"

log="$HOME/Library/Application Support/FluxgateAgent/logs/startup.log"
open "$app"
for _ in $(seq 90); do grep -q 'launch: application rendered' "$log" 2>/dev/null && break; sleep 1; done
check "opened like a user does, the first page is drawn" grep -q 'launch: application rendered' "$log"
sleep 4; screencapture -x "$evidence/first-start.png" || true
if run; then echo "FAIL an install while the app runs is refused"; failed=1; else echo "PASS an install while the app runs is refused"; fi
pkill -f "$app/Contents/MacOS/FluxgateAgent" || true
cp "$log" "$evidence/startup.log" || true
exit $failed
