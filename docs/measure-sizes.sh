#!/bin/sh
# Prints raw and gzip -9 size in bytes for each built asset. Run after `yarn build`.
cd "$(dirname "$0")/../dist" || exit 1
for f in index.html assets/*.js assets/*.css; do
  printf "%s\t%s\t%s\n" "$f" "$(stat -c%s "$f")" "$(gzip -9c "$f" | wc -c)"
done
