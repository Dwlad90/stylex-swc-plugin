#!/usr/bin/env bash
#
# Measures each leg of the speed fixture on each Next.js version of the speed
# gate. It waits while other programs are busy, so start it when no other work
# runs.
#
#   pnpm speed:fixture:all <directory> [options of "measure", but not --next or --output]
#
# The directory gets one JSON file and one log for each version. A version that
# fails does not stop the next one, and then the exit code is 1.

set -euo pipefail

# The lowest version that the feature supports, and the current release.
versions=(16.4.6 16.5.3)

if [ $# -eq 0 ] || [ "${1#-}" != "$1" ]; then
  echo "Give a directory for the results, for example: pnpm speed:fixture:all ~/speed-results" >&2
  exit 1
fi

results=$1
shift

for option in "$@"; do
  case $option in
    --next | --next=* | --output | --output=*)
      echo "This script sets $option itself. Use \"pnpm speed:fixture measure\" to select it." >&2
      exit 1
      ;;
  esac
done

for version in "${versions[@]}"; do
  if [ -e "$results/next-$version.json" ]; then
    echo "$results has results of an earlier run. Give another directory." >&2
    exit 1
  fi
done

mkdir -p "$results"

# macOS stops a process when the machine sleeps, and the times are then wrong.
awake=()
if command -v caffeinate >/dev/null; then awake=(caffeinate -i); fi

run="$(dirname "${BASH_SOURCE[0]}")/run.mjs"
status=0

# One version at a time, because two measurements disturb each other.
for version in "${versions[@]}"; do
  echo "== next@$version"
  # bash 3.2 of macOS treats an empty list as an unset variable.
  ${awake[@]+"${awake[@]}"} node "$run" measure \
    --next "$version" --output "$results/next-$version.json" "$@" 2>&1 |
    tee "$results/next-$version.log" || status=1
done

echo "The results are in $results"
exit "$status"
