#!/usr/bin/env bash
# prepare.sh: installs the tools the package's checks call, on Ubuntu: pre-commit, gitleaks,
# and shellcheck, plus the two language servers the declared plugins use.
#
#   prepare.sh             install what is missing, and report
#   prepare.sh --check     report what is missing and install nothing; exits 1 when a required
#                          tool is missing
#   prepare.sh --session   for the session-start hook: outside a cloud session, do nothing; in one,
#                          install what is missing and print one line, and only when there is
#                          something to say
#
# Load it as the setup script of a cloud environment, where it runs as root before the session, or
# run it by hand on a local Ubuntu. As root the tools go to /usr/local/bin; otherwise to
# ~/.local/bin, and shellcheck needs sudo. KIT_BIN_DIR names another directory for them. It is idempotent: a tool already on the PATH is left as
# it is, whatever its version. It always exits 0 without --check, so that a session starts even
# when a download fails: the report says what is missing.
# shellcheck disable=SC2317,SC2329  # the install_* functions are called by name, through ensure
set -uo pipefail

PRE_COMMIT_VERSION=4.7.0
GITLEAKS_VERSION=8.30.1
GITLEAKS_SHA256_x86_64=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
GITLEAKS_SHA256_aarch64=e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080
PYRIGHT_VERSION=1.1.414
TYPESCRIPT_LANGUAGE_SERVER_VERSION=6.1.0
TYPESCRIPT_VERSION=5.9.3  # typescript-language-server 6.1.0 finds no valid TypeScript in 7.0.2
REQUIRED=(pre-commit gitleaks shellcheck)
OPTIONAL=(pyright-langserver typescript-language-server)
NETWORK_TIMEOUT_SECONDS=120

mode=install
case ${1:-} in
    '') ;;
    --check) mode=check ;;
    --session) mode=session ;;
    *) printf 'usage: prepare.sh [--check | --session]\n' >&2; exit 2 ;;
esac
if [[ $mode == session && ${CLAUDE_CODE_REMOTE:-} != true ]]; then
    exit 0  # a local session installs nothing on the machine
fi

if (( EUID == 0 )); then
    bin_dir=${KIT_BIN_DIR:-/usr/local/bin} tool_home=/opt/claude-kit
else
    bin_dir=${KIT_BIN_DIR:-$HOME/.local/bin} tool_home=$HOME/.local/share/claude-kit
fi
caller_path=$PATH
PATH=$bin_dir:$PATH
log=$(mktemp "${TMPDIR:-/tmp}/claude-kit-prepare.XXXXXX")
trap '[[ -s $log ]] || rm -f -- "$log"' EXIT  # an empty log is no use to anyone
installed=() missing=()

have() { command -v "$1" > /dev/null 2>&1; }
note() { [[ $mode == session ]] || printf '%s\n' "$*"; }

as_root() {
    if (( EUID == 0 )); then "$@"
    elif [[ $mode != session ]] && have sudo; then sudo "$@"
    else return 1  # no prompt can be answered from a hook
    fi
}

install_pre_commit() {
    if have uv; then
        UV_TOOL_DIR=$tool_home/uv-tools UV_TOOL_BIN_DIR=$bin_dir uv tool install --quiet "pre-commit==$PRE_COMMIT_VERSION"
    elif have pipx; then
        PIPX_HOME=$tool_home/pipx PIPX_BIN_DIR=$bin_dir pipx install --quiet "pre-commit==$PRE_COMMIT_VERSION"
    else
        printf 'neither uv nor pipx is installed\n'; return 1
    fi
}

install_gitleaks() {
    local machine sum archive
    machine=$(uname -m)
    case $machine in
        x86_64) sum=$GITLEAKS_SHA256_x86_64; archive=gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz ;;
        aarch64 | arm64) sum=$GITLEAKS_SHA256_aarch64; archive=gitleaks_${GITLEAKS_VERSION}_linux_arm64.tar.gz ;;
        *) printf 'no gitleaks build is pinned for %s\n' "$machine"; return 1 ;;
    esac
    local work
    work=$(mktemp -d) || return 1
    curl --fail --silent --show-error --location --max-time "$NETWORK_TIMEOUT_SECONDS" --retry 2 \
        -o "$work/$archive" \
        "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/$archive" \
        && printf '%s  %s\n' "$sum" "$work/$archive" | sha256sum --quiet -c - \
        && tar -xzf "$work/$archive" -C "$work" gitleaks \
        && install -m 0755 "$work/gitleaks" "$bin_dir/gitleaks"
    local status=$?
    rm -rf -- "$work"
    return "$status"
}

install_shellcheck() {
    as_root apt-get update -qq && as_root env DEBIAN_FRONTEND=noninteractive \
        apt-get install -y -qq --no-install-recommends shellcheck
}

install_language_servers() {
    have npm || { printf 'npm is not installed\n'; return 1; }
    local prefix=()
    (( EUID == 0 )) || prefix=(--prefix "$HOME/.local")
    npm install --global --silent --no-fund --no-audit "${prefix[@]}" \
        "pyright@$PYRIGHT_VERSION" "typescript-language-server@$TYPESCRIPT_LANGUAGE_SERVER_VERSION" \
        "typescript@$TYPESCRIPT_VERSION"
}

# ensure <tool> <installer>: installs a missing tool, and records what happened.
ensure() {
    local tool=$1 installer=$2
    if have "$tool"; then
        note "present    $tool"
        return 0
    fi
    if [[ $mode == check ]]; then
        missing+=("$tool"); note "missing    $tool"
        return 0
    fi
    mkdir -p "$bin_dir"
    if "$installer" >> "$log" 2>&1 && have "$tool"; then
        installed+=("$tool"); note "installed  $tool"
    else
        missing+=("$tool"); note "missing    $tool: the install failed, see $log"
    fi
}

ensure pre-commit install_pre_commit
ensure gitleaks install_gitleaks
ensure shellcheck install_shellcheck
ensure pyright-langserver install_language_servers
ensure typescript-language-server install_language_servers

required_missing=()
for tool in "${missing[@]}"; do
    for required in "${REQUIRED[@]}"; do
        [[ $tool == "$required" ]] && required_missing+=("$tool")
    done
done

if [[ $mode == session ]]; then
    line=''
    (( ${#installed[@]} )) && line="installed ${installed[*]}"
    (( ${#missing[@]} )) && line="${line:+$line; }missing ${missing[*]} (log: $log)"
    [[ -n $line ]] && printf 'claude-kit: %s\n' "$line"
    exit 0
fi
if (( ${#missing[@]} == 0 )); then
    note "Every tool is there (optional ones: ${OPTIONAL[*]})."
    rm -f -- "$log"
elif (( ${#required_missing[@]} )); then
    note "Required and missing: ${required_missing[*]}. The checks that call them cannot run."
else
    note "Only optional tools are missing: ${missing[*]}. The language plugins that use them stay idle."
fi
if (( EUID != 0 )) && [[ ":$caller_path:" != *":$bin_dir:"* ]]; then
    note "Add $bin_dir to your PATH."
fi
[[ $mode == check && ${#required_missing[@]} -gt 0 ]] && exit 1
exit 0
