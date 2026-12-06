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

# Fail before deleting anything if the ref is not there.
git -C "$source_repo" rev-parse --verify --quiet "$ref^{commit}" >/dev/null

rm -rf "$target/index.html" "$target/src" "$target/vendor"
mkdir -p "$target"
git -C "$source_repo" archive "$ref" index.html src vendor | tar -x -C "$target"

python3 - "$target/index.html" <<'PY'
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

echo "Copied HUEBREAKER at $(git -C "$source_repo" rev-parse --short "$ref")"
