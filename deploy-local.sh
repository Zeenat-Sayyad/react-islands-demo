#!/usr/bin/env bash
# Build and install React Islands Demo on a local AEM author, then check it works.
#
#   ./deploy-local.sh            build + install + verify
#   SKIP_BUILD=1 ./deploy-local.sh   install the last build + verify
#
# Settings (all optional):
#   AEM_URL       default http://localhost:4502
#   AEM_USER      default admin
#   AEM_PASSWORD  default admin   (local SDK default; never use real credentials here)
set -euo pipefail

AEM_URL="${AEM_URL:-http://localhost:4502}"
AEM_USER="${AEM_USER:-admin}"
AEM_PASSWORD="${AEM_PASSWORD:-admin}"
PAGE="/content/react-islands-demo/us/en/islands-demo"
ROOT="$(cd "$(dirname "$0")" && pwd)"
BUNDLE="$ROOT/ui.apps/src/main/content/jcr_root/apps/react-islands-demo/clientlibs/clientlib-react/bundle.js"

step() { printf '\n\033[1;34m==> %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31mERROR:\033[0m %s\n' "$1" >&2; exit 1; }
ok()   { printf '\033[1;32m✓\033[0m %s\n' "$1"; }

step "Checking AEM at $AEM_URL"
code=$(curl -s -o /dev/null -w '%{http_code}' -u "$AEM_USER:$AEM_PASSWORD" "$AEM_URL/libs/granite/core/content/login.html" || true)
[ "$code" = "200" ] || fail "AEM is not reachable at $AEM_URL (HTTP $code).
       Start it (java -jar aem-author-p4502.jar), wait for the login page, then run this again.
       Different port? AEM_URL=http://localhost:4503 ./deploy-local.sh"
ok "AEM is up"

if [ "${SKIP_BUILD:-0}" != "1" ]; then
  step "Building (frontend + Java + packages)"
  rm -rf "$ROOT/ui.frontend/node_modules" "$ROOT/ui.frontend/react/node_modules" \
         "$ROOT/ui.frontend/react/build" "$ROOT/ui.frontend/dist"
  (cd "$ROOT" && mvn -q clean install) || fail "Maven build failed (see output above)."
  ok "Build finished"
fi

step "Checking the built React bundle"
[ -f "$BUNDLE" ] || fail "No React bundle at $BUNDLE. Run without SKIP_BUILD=1."
grep -q "islands-pagedata" "$BUNDLE" || fail "The React bundle is old (no islands-pagedata). Rebuild without SKIP_BUILD=1."
ok "React bundle is current"

PKG=$(ls "$ROOT"/all/target/react-islands-demo.all-*.zip 2>/dev/null | head -1 || true)
[ -n "$PKG" ] || fail "No package in all/target. Run without SKIP_BUILD=1."

step "Installing $(basename "$PKG")"
resp=$(curl -s -u "$AEM_USER:$AEM_PASSWORD" \
  -F "file=@$PKG" -F "name=react-islands-demo.all" -F "force=true" -F "install=true" \
  "$AEM_URL/crx/packmgr/service.jsp")
echo "$resp" | grep -q 'code="200"' || fail "Package install failed. AEM said:
$resp"
ok "Package installed"

# AEM skips an embedded subpackage whose version (1.0.0-SNAPSHOT) is already installed,
# so install ui.apps on its own too. Otherwise an old React bundle can stay in /apps.
APPS_PKG=$(ls "$ROOT"/ui.apps/target/react-islands-demo.ui.apps-*.zip 2>/dev/null | head -1 || true)
if [ -n "$APPS_PKG" ]; then
  step "Force-installing $(basename "$APPS_PKG")"
  resp=$(curl -s -u "$AEM_USER:$AEM_PASSWORD" \
    -F "file=@$APPS_PKG" -F "name=react-islands-demo.ui.apps" -F "force=true" -F "install=true" \
    "$AEM_URL/crx/packmgr/service.jsp")
  echo "$resp" | grep -q 'code="200"' || fail "ui.apps install failed. AEM said:
$resp"
  ok "ui.apps installed"
fi

step "Checking the React bundle stored in AEM"
curl -s -u "$AEM_USER:$AEM_PASSWORD" "$AEM_URL/apps/react-islands-demo/clientlibs/clientlib-react/bundle.js" | grep -q "islands-pagedata" \
  || fail "AEM still has an old React bundle in /apps. Install ui.apps/target/*.zip in Package Manager with Force Upload."
ok "AEM serves the current React bundle"

step "Waiting for the Java bundle to restart"
sleep 15

step "Checking the page data"
json=$(curl -s -u "$AEM_USER:$AEM_PASSWORD" "$AEM_URL$PAGE.islands-pagedata.json")
if echo "$json" | grep -q '"componentId"'; then
  ok "islands-pagedata.json returns components"
else
  fail "islands-pagedata.json returned: $json
       Check $AEM_URL/system/console/bundles and confirm 'React Islands Demo - Core' is Active."
fi

printf '\n\033[1;32mDone.\033[0m Open (hard-refresh with Cmd+Shift+R):\n  %s%s.html?wcmmode=disabled\n\n' "$AEM_URL" "$PAGE"
