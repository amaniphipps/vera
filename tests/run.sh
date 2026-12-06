#!/usr/bin/env bash
# Vera tests. Uses an isolated repo-local venv; never touches system python.
set -uo pipefail
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VENV="$REPO_ROOT/.venv"

if [ ! -x "$VENV/bin/python" ] || ! "$VENV/bin/python" -c 'import yaml' 2>/dev/null; then
  echo "creating isolated test venv at .venv/"
  python3 -m venv "$VENV" || exit 2
  "$VENV/bin/pip" install -q pyyaml || exit 2
fi

FAIL=0
for t in "$REPO_ROOT"/tests/onboarding/test_*.py; do
  echo "== $(basename "$t") =="
  "$VENV/bin/python" "$t" || FAIL=1
done
if command -v node >/dev/null && [ -d "$REPO_ROOT/design-system" ]; then
  echo "== vera-design-system =="
  node "$REPO_ROOT/design-system/bin/vera-ds.mjs" check --tokens --drift --templates || FAIL=1
  node --test "$REPO_ROOT/design-system/tests/vera-ds.test.mjs" || FAIL=1
fi
exit "$FAIL"
