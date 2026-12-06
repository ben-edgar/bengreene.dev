#!/usr/bin/env bash
# Re-copies HUEBREAKER into public/huebreaker from the space-shooter repo and adds
# the title and link-preview tags for https://bengreene.dev/huebreaker/.
# Do not edit the copy by hand: change the game in its own repo, then run this.
#
# Usage: scripts/sync-huebreaker.sh [path-to-space-shooter] [git-ref]
set -euo pipefail

site_root="$(cd "$(dirname "$0")/.." && pwd)"
source_repo="${1:-$site_root/../space-shooter}"
ref="${2:-origin/main}"
target="$site_root/public/huebreaker"

# Build the new copy aside, so a failure leaves the current one untouched.
staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT
git -C "$source_repo" archive "$ref" index.html src vendor | tar -x -C "$staging"

python3 - "$staging/index.html" <<'PY'
import sys

path = sys.argv[1]
html = open(path, encoding="utf-8").read()
old = "<title>space-shooter</title>"
new = """<title>HUEBREAKER</title>
  <meta name="description" content="A neon arcade space shooter. Match your hue to break the drones.">
  <link rel="canonical" href="https://bengreene.dev/huebreaker/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="HUEBREAKER">
  <meta property="og:description" content="A neon arcade space shooter. Match your hue to break the drones.">
  <meta property="og:url" content="https://bengreene.dev/huebreaker/">
  <meta property="og:image" content="https://bengreene.dev/huebreaker/preview.png">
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

mkdir -p "$target"
rm -rf "$target/index.html" "$target/src" "$target/vendor"
mv "$staging/index.html" "$staging/src" "$staging/vendor" "$target/"

echo "Copied HUEBREAKER at $(git -C "$source_repo" rev-parse --short "$ref")"
