#!/usr/bin/env bash
# claude-kit: print the level of the version a change carries: major, minor or patch.
#
#   bash .claude/kit/version-level.sh [--base <ref>]
#
# It compares the version that heads CHANGELOG.md in the working tree with the one at <ref>, by
# default the default branch of origin. `.claude/kit/checks.py` uses the answer to say what a
# change plays: all the checks of a session for a minor or a major version, those of the parts
# touched for a patch (.claude/rules/workflows.md). In a workflow, fetch the base branch first:
#   git fetch --no-tags --depth=1 origin "+refs/heads/$BASE_REF:refs/remotes/origin/$BASE_REF"
#
# It prints "none" when both versions are the same, and "major" when no version can be read at
# the base: everything then plays.
# It exits 1 when the working tree has no version or when the version went backwards.
set -euo pipefail

usage() {
    sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
}

base=""
while [ $# -gt 0 ]; do
    case "$1" in
        --base)
            base=${2:?version-level: --base needs a reference}
            shift 2
            ;;
        -h | --help)
            usage
            exit 0
            ;;
        *)
            echo "version-level: unknown option $1" >&2
            exit 2
            ;;
    esac
done

# The first "## [X.Y.Z]" heading of a changelog read on standard input, as "X Y Z".
head_version() {
    local line
    while IFS= read -r line; do
        if [[ $line =~ ^##\ \[([0-9]+)\.([0-9]+)\.([0-9]+)\] ]]; then
            echo "${BASH_REMATCH[1]} ${BASH_REMATCH[2]} ${BASH_REMATCH[3]}"
            return 0
        fi
    done
    return 0
}

root=$(git rev-parse --show-toplevel)
if [ -z "$base" ]; then
    base=$(git -C "$root" symbolic-ref --quiet --short refs/remotes/origin/HEAD 2> /dev/null || true)
    [ -n "$base" ] || base=origin/main
fi

if [ ! -f "$root/CHANGELOG.md" ]; then
    echo "version-level: no CHANGELOG.md in $root" >&2
    exit 1
fi
read -r -a new <<< "$(head_version < "$root/CHANGELOG.md")"
if [ "${#new[@]}" -ne 3 ]; then
    echo "version-level: CHANGELOG.md has no '## [X.Y.Z] - YYYY-MM-DD' section" >&2
    exit 1
fi
read -r -a old <<< "$(git -C "$root" show "$base:CHANGELOG.md" 2> /dev/null | head_version)"
if [ "${#old[@]}" -ne 3 ]; then
    echo major
    exit 0
fi

for index in 0 1 2; do
    if [ "${new[$index]}" -lt "${old[$index]}" ]; then
        echo "version-level: ${new[*]} is lower than ${old[*]} at $base" >&2
        exit 1
    fi
    if [ "${new[$index]}" -gt "${old[$index]}" ]; then
        case $index in
            0) echo major ;;
            1) echo minor ;;
            2) echo patch ;;
        esac
        exit 0
    fi
done
echo none
