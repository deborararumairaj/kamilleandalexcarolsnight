#!/usr/bin/env bash
# Drop original photos into photos/, then run this to make web-sized copies
# (with location data removed) and rebuild photos.js.
set -euo pipefail
cd "$(dirname "$0")"
python3 tools/optimize_photos.py
