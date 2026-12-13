#!/usr/bin/env bash
# Rebuilds photos.js from every image in the photos/ folder (sorted by name).
set -euo pipefail
cd "$(dirname "$0")"
shopt -s nullglob nocaseglob

{
  echo "// List of photos shown in the gallery, in order."
  echo "// Regenerate automatically with:  ./update-photos.sh"
  echo "// Or edit by hand — each entry can be a path, or { src, caption }:"
  echo "//   \"photos/carols-01.jpg\","
  echo "//   { src: \"photos/carols-02.jpg\", caption: \"Rhea leading the singing\" },"
  echo "window.PHOTOS = ["
  for f in photos/*.{jpg,jpeg,png,webp,gif,avif}; do
    echo "  \"$f\","
  done
  echo "];"
} > photos.js

echo "photos.js updated with $(grep -c '^  "' photos.js) photo(s)."
