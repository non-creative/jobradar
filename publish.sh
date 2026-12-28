#!/bin/bash
# Puts JobRadar online, or updates it. Only ever touches the folder this file is in.
set -euo pipefail
stop() { echo "Stopped: $1" >&2; exit 1; }
cd "$(dirname "${BASH_SOURCE[0]}")"
here="$(pwd -P)"
for f in index.html app.js resume/app.js resume/roles.json tools/update.js .github/workflows/jobradar.yml; do [ -f "$f" ] || stop "$f is missing in $here. Unzip jobradar.zip again."; done
command -v gh >/dev/null || stop "the GitHub tool gh is not installed. Run: brew install gh"
gh auth status -h github.com >/dev/null 2>&1 || stop "you are not signed in. Run: gh auth login"
me="$(gh api user --jq .login)"; repo="$me/jobradar"; url="https://github.com/$repo.git"

[ -d .git ] || git init -q -b main
[ "$(cd "$(git rev-parse --show-toplevel)" && pwd -P)" = "$here" ] || stop "git is looking at another folder."
# this folder may be a fresh copy from the zip: continue from what is already online
if git ls-remote --exit-code "$url" main >/dev/null 2>&1; then git fetch -q "$url" main || stop "could not read $repo. Check your connection."; git reset -q --soft FETCH_HEAD; fi
git add -A .
n="$(git ls-files | wc -l | tr -d ' ')"
[ "$n" -le 200 ] || stop "$n files is far more than JobRadar has. Nothing was uploaded."
git diff --cached --quiet || git commit -q -m "JobRadar"

if gh repo view "$repo" >/dev/null 2>&1; then
  [ "$(gh repo view "$repo" --json visibility --jq .visibility)" = "PUBLIC" ] || stop "$repo is private. Delete that repository first, then run this again."
else
  gh repo create "$repo" --public >/dev/null
fi
git remote get-url origin >/dev/null 2>&1 && git remote set-url origin "$url" || git remote add origin "$url"
gh auth setup-git -h github.com
echo "Uploading $n files from $here"
if ! msg="$(git push -q -u origin main 2>&1)"; then
  echo "$msg" >&2
  case "$msg" in *workflow*scope*|*"without \`workflow\`"*) stop "GitHub needs one more permission. Run: gh auth refresh -h github.com -s workflow   and then this again.";; *) stop "GitHub refused the upload, for the reason above.";; esac
fi

[ "$(gh api "repos/$repo/pages" --jq .build_type 2>/dev/null || true)" = "workflow" ] || gh api -X POST "repos/$repo/pages" -f build_type=workflow >/dev/null
for i in 1 2 3 4 5 6; do gh workflow run jobradar.yml -R "$repo" >/dev/null 2>&1 && break; [ "$i" = 6 ] && stop "the job did not start. Run this again in a minute."; sleep 5; done
echo "Done. In a few minutes JobRadar is at $(gh api "repos/$repo/pages" --jq .html_url)"
