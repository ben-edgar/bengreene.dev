#!/usr/bin/env bash
# Copies one version of HUEBREAKER from the space-shooter repo into
# public/games/huebreaker/<version>/, and the prompt and AGENTS.md that built it
# into src/content/huebreaker/ for the /huebreaker page.
# Do not edit the copies by hand: change the game in its own repo, then run this.
#
# Usage: scripts/sync-huebreaker.sh <version> <git-ref> <prompt-file> [path-to-space-shooter]
#   scripts/sync-huebreaker.sh v1 origin/overnight-v1 OVERNIGHT.md
#   scripts/sync-huebreaker.sh v2 origin/main OVERNIGHT-v2.md
# Then list the version in src/lib/huebreaker.ts.
set -euo pipefail

version="${1:?version, e.g. v3}"
ref="${2:?git ref, e.g. origin/overnight-v3}"
prompt="${3:?prompt file in the game repo, e.g. OVERNIGHT-v3.md}"
site_root="$(cd "$(dirname "$0")/.." && pwd)"
source_repo="${4:-$site_root/../space-shooter}"

[[ "$version" =~ ^v[0-9]+$ ]] || { echo "version must look like v3, got '$version'" >&2; exit 1; }
target="$site_root/public/games/huebreaker/$version"
content_dir="$site_root/src/content/huebreaker"

# Build the new copy aside, so a failure leaves the current one untouched.
staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT
git -C "$source_repo" archive "$ref" index.html src vendor | tar -x -C "$staging"
git -C "$source_repo" show "$ref:$prompt" > "$staging/prompt.md"
git -C "$source_repo" show "$ref:AGENTS.md" > "$staging/agents.md"

python3 - "$staging/index.html" "$version" <<'PY'
import sys

path, version = sys.argv[1], sys.argv[2]
html = open(path, encoding="utf-8").read()
old = "<title>space-shooter</title>"
new = f"""<title>HUEBREAKER {version}</title>
  <meta name="description" content="A neon arcade space shooter. Match your hue to break the drones.">
  <link rel="canonical" href="https://bengreene.dev/huebreaker">
  <meta property="og:type" content="website">
  <meta property="og:title" content="HUEBREAKER {version}">
  <meta property="og:description" content="A neon arcade space shooter. Match your hue to break the drones.">
  <meta property="og:url" content="https://bengreene.dev/games/huebreaker/{version}/">
  <meta property="og:image" content="https://bengreene.dev/games/huebreaker/preview.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">"""
if old not in html:
    sys.exit(f"{path}: expected {old}; update scripts/sync-huebreaker.sh")
open(path, "w", encoding="utf-8").write(html.replace(old, new))
PY

# An export-ignore attribute in the game repo can leave files out of the archive.
for needed in src/main.js $(sed -n 's/.*<script src="\([^"]*\)".*/\1/p' "$staging/index.html"); do
  [ -f "$staging/$needed" ] || { echo "Missing from the archive: $needed" >&2; exit 1; }
done

mkdir -p "$target" "$content_dir"
rm -rf "$target/index.html" "$target/src" "$target/vendor"
mv "$staging/index.html" "$staging/src" "$staging/vendor" "$target/"
mv "$staging/prompt.md" "$content_dir/$version-prompt.md"
mv "$staging/agents.md" "$content_dir/$version-agents.md"

echo "Copied HUEBREAKER $version at $(git -C "$source_repo" rev-parse --short "$ref") with its prompt ($prompt) and AGENTS.md"
