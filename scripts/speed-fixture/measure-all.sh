#!/usr/bin/env bash
#
# Measures each leg of the speed fixture on each Next.js version of the speed
# gate. It waits while other programs are busy, so start it when no other work
# runs.
#
#   pnpm speed:fixture:all <directory> [options of "measure", but not --next or --output]
#
# The directory gets one JSON file and one log for each version. A version that
# fails does not stop the next one, and then the exit code is 1. A signal stops
# the measurement and all later versions, and the exit code is 130.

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
# The command ends when this script ends.
if command -v caffeinate >/dev/null; then
  caffeinate -i -w "$$" >/dev/null 2>&1 &
fi

run="$(dirname "${BASH_SOURCE[0]}")/run.mjs"
status=0
measurement=
log_writer=

# Stops the measurement, and then the script. Without this, a signal for the
# script alone leaves the measurement in operation, and Ctrl+C only starts the
# next version.
# shellcheck disable=SC2329 # The trap below calls it.
stop() {
  if [ -n "$measurement" ]; then
    # Not `tee`, which must write the last messages of the measurement.
    kill -TERM "$measurement" 2>/dev/null || true
    # Not `%%`: if the pipe has ended, that is `caffeinate`, which waits for this script.
    wait "$log_writer" 2>/dev/null || true
  fi
  exit 130
}
trap stop INT TERM HUP

# One version at a time, because two measurements disturb each other.
for version in "${versions[@]}"; do
  echo "== next@$version"
  # In the background, because bash runs a trap only after a foreground command
  # ends.
  node "$run" measure \
    --next "$version" --output "$results/next-$version.json" "$@" 2>&1 |
    tee "$results/next-$version.log" &
  # The first process of the pipe, which is `node`. `$!` is the last one.
  measurement=$(jobs -p %%)
  log_writer=$!
  wait %% || status=1
  measurement=
done

echo "The results are in $results"
exit "$status"
