#!/usr/bin/env bash
# Says what the routine plays for a pull request, from the level of its version and the files it
# changes (.claude/rules/workflows.md).
#
#   bash scripts/routine-scope.sh <level> < <file names, split by a null byte>
#
# It prints three lines for the workflow: "scenario=true|false" (the scenario of the simulator),
# "pages=true|false" (the pages alone) and "profils=[...]" (the profiles of the scenario, as JSON).
# A minor or a major version plays the scenario on the four profiles. A patch plays it on the
# desktop profile alone when it touches the application (anything under app/ but its fast tests),
# the routine or its workflow, and adds the iPhone profile when it touches a style sheet: the step
# of the phone layout plays there only. The fast tests of app/tests/ are not the routine's:
# validate.yml plays them.
set -euo pipefail

level=${1:?routine-scope: the level of the version is missing: major, minor, patch or none}
files=$(mktemp)
trap 'rm -f "$files"' EXIT
cat > "$files"

touches() {
    grep -zqE "$1" "$files"
}

scenario=false
pages=false
profils='["ordinateur"]'
case "$level" in
    major | minor)
        scenario=true
        pages=true
        profils='["ordinateur","android","iphone","webgl1"]'
        ;;
    patch | none)
        if grep -zE '^(app/|scripts/(test_app\.cjs|routine-scope\.sh)$|\.github/workflows/routine\.yml$)' "$files" |
            grep -zvqE '^app/tests/'; then
            scenario=true
            pages=true
            if touches '^app/.*\.css$'; then
                profils='["ordinateur","iphone"]'
            fi
        elif touches '^(content|data)/'; then
            pages=true
        fi
        ;;
    *)
        echo "routine-scope: unknown level $level" >&2
        exit 2
        ;;
esac
echo "scenario=$scenario"
echo "pages=$pages"
echo "profils=$profils"
