#!/bin/bash
# Wallet GitHub Activity Refresh Script
# 
# This script queries the GitHub API to get the latest commit dates
# and activity status for all tracked wallet repositories.
#
# Usage:
#   ./refresh-github-data.sh                    # Output to stdout
#   ./refresh-github-data.sh --json             # Output as JSON
#   ./refresh-github-data.sh --markdown         # Output as Markdown table
#
# Requirements:
#   - curl
#   - jq
#   - (optional) GITHUB_TOKEN environment variable for higher rate limits
#
# Rate limits:
#   - Without token: 60 requests/hour (API only)
#   - With token: 5000 requests/hour

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SOFTWARE_TABLE="$SCRIPT_DIR/../data/tables/SOFTWARE_WALLETS.md"

if [ ! -f "$SOFTWARE_TABLE" ]; then
    echo "Error: table not found: $SOFTWARE_TABLE" >&2
    exit 1
fi
source "$SCRIPT_DIR/lib/github-refresh.sh"

load_repos_from_table() {
    python3 - "$SOFTWARE_TABLE" <<'PY'
import pathlib
import re
import sys

table_path = pathlib.Path(sys.argv[1])
in_table = False
header = None
seen_repos = set()

for raw_line in table_path.read_text(encoding="utf-8").splitlines():
    line = raw_line.strip()
    if line.startswith("| Wallet | Score |"):
        in_table = True
        header = [cell.strip() for cell in line.strip("|").split("|")]
        continue
    if not in_table:
        continue
    if not line.startswith("|"):
        break
    if re.match(r"^\|[\s:-]+\|$", line):
        continue

    if not header:
        header = [cell.strip() for cell in line.strip("|").split("|")]
        continue
    cells = [cell.strip() for cell in line.strip("|").split("|")]
    if len(cells) != len(header):
        continue
    row = dict(zip(header, cells))

    github_cell = row.get("GitHub", "")
    repo_match = re.search(r"\(https://github\.com/([^)/]+/[^)]+)\)", github_cell)
    if not repo_match:
        continue
    repo = repo_match.group(1)
    if repo in seen_repos:
        continue
    seen_repos.add(repo)

    name_match = re.search(r"\*\*([^*]+)\*\*", row.get("Wallet", ""))
    if name_match:
        name = name_match.group(1)
    else:
        name = re.sub(r"\[[^\]]+\]\([^)]+\)", "", row.get("Wallet", "")).strip("*~ ")
    name = name.replace("~~", "").strip()

    print(f"{name}\t{repo}")
PY
}

mapfile -t TABLE_REPO_ROWS < <(load_repos_from_table)
REPOS=()
WALLET_NAMES=()
for row in "${TABLE_REPO_ROWS[@]}"; do
    IFS=$'\t' read -r wallet_name repo <<<"$row"
    WALLET_NAMES+=("$wallet_name")
    REPOS+=("$repo")
done

SAFE_REPOS=(); SAFE_NAMES=()
for i in "${!REPOS[@]}"; do
    if repo_safe "${REPOS[$i]}"; then
        SAFE_REPOS+=("${REPOS[$i]}"); SAFE_NAMES+=("${WALLET_NAMES[$i]}")
    else
        echo "Warning: skipping unsafe repository ${REPOS[$i]}" >&2
    fi
done
REPOS=("${SAFE_REPOS[@]}"); WALLET_NAMES=("${SAFE_NAMES[@]}")

# Optional: REPO_FILTER="owner/a,owner/b" restricts the run to those repos (dry runs).
if [ -n "${REPO_FILTER:-}" ]; then
    FILTERED_REPOS=(); FILTERED_NAMES=()
    for i in "${!REPOS[@]}"; do
        case ",$REPO_FILTER," in
            *","${REPOS[$i]}","*) FILTERED_REPOS+=("${REPOS[$i]}"); FILTERED_NAMES+=("${WALLET_NAMES[$i]}") ;;
        esac
    done
    REPOS=("${FILTERED_REPOS[@]}"); WALLET_NAMES=("${FILTERED_NAMES[@]}")
fi

if [ "${#REPOS[@]}" -eq 0 ]; then
    echo "Error: no software repositories found in $SOFTWARE_TABLE" >&2
    exit 1
fi

# Set up authentication: GITHUB_TOKEN, else GH_TOKEN. The token is passed to
# curl via a config on stdin so it never appears in argv or output.
AUTH_TOKEN="${GITHUB_TOKEN:-${GH_TOKEN:-}}"
if [ -n "$AUTH_TOKEN" ] && ! gh_token_safe "$AUTH_TOKEN"; then
    echo "Error: GITHUB_TOKEN/GH_TOKEN holds characters unsafe for curl; refusing to run." >&2
    exit 1
fi
if [ -n "$AUTH_TOKEN" ]; then
    echo "Using GitHub token for API requests" >&2
else
    echo "Warning: No GITHUB_TOKEN/GH_TOKEN set. Rate limited to 60 requests/hour." >&2
    echo "Set GITHUB_TOKEN environment variable for higher limits." >&2
    echo "Falling back to GitHub Atom feeds for last-commit timestamps." >&2
    echo "Attempting HTML scrape fallback for stars/issues (best effort)." >&2
fi

# get_release REPO: print the latest release tag and its date (YYYY-MM-DD) on
# separate lines; if /releases/latest is 404 (no GitHub Releases, e.g.
# trezor-firmware) fall back to the newest tag (and its commit date). Prints two
# question marks on failure. Tags may contain "|", so the fields cannot share a
# delimiter that a ref allows.
get_release() {
    local repo="$1" raw body code kind tag date q
    raw=$(gh_curl_status "https://api.github.com/repos/$repo/releases/latest" 2>/dev/null || true)
    code=""
    if [[ "$raw" == *$'\n'[0-9][0-9][0-9] ]]; then
        code="${raw##*$'\n'}"
    fi
    body=$(github_response_body "$raw")
    kind=$(github_response_kind "$raw")
    if [ "$kind" = "rate-limit" ] || [ "$kind" = "error" ]; then
        if [ -n "${AUTH_TOKEN:-}" ] || [ "$kind" = "error" ]; then
            echo "Error: GitHub API request failed for $repo." >&2
            exit 1
        fi
        printf '?\n?\n'
        return
    fi
    if [ "$code" = "200" ] || { [ -z "$code" ] && [ "$kind" = "ok" ]; }; then
        tag=$(echo "$body" | jq -r '.tag_name // .name // empty' 2>/dev/null || true)
        date=$(echo "$body" | jq -r '(.published_at // .created_at // empty) | .[0:10]' 2>/dev/null || true)
        printf '%s\n%s\n' "${tag:-?}" "${date:-?}"
        return
    fi
    if [ "$code" = "404" ] || { [ -z "$code" ] && [ "$kind" = "missing" ]; }; then
        # /tags is returned in reverse-lexical ref order (not by date). Only trust
        # the fallback when the list is complete (fewer than 100 tags, one page)
        # and every version-looking tag shares one prefix; otherwise (e.g.
        # trezor-firmware: 100+ tags, core/ and secmon/ prefixes) a "highest tag"
        # would be wrong, so report unknown (two "?") instead of a misleading tag.
        raw=$(gh_curl_status "https://api.github.com/repos/$repo/tags?per_page=100" 2>/dev/null || true)
        kind=$(github_response_kind "$raw")
        body=$(github_response_body "$raw")
        if [ "$kind" = "rate-limit" ] || [ "$kind" = "error" ]; then
            if [ -n "${AUTH_TOKEN:-}" ] || [ "$kind" = "error" ]; then
                echo "Error: GitHub API request failed for $repo." >&2
                exit 1
            fi
            printf '?\n?\n'
            return
        fi
        tag=""
        if [ "$(echo "$body" | jq -r 'if type=="array" then length else 100 end' 2>/dev/null)" -lt 100 ] 2>/dev/null; then
            local vtags
            vtags=$(echo "$body" | jq -r '.[].name' 2>/dev/null | grep -E '(^|/)v?[0-9]+(\.[0-9]+)+$' || true)
            if [ "$(echo "$vtags" | sed -n 's#[^/]*$##p' | sort -u | grep -c '')" -le 1 ] 2>/dev/null; then
                tag=$(echo "$vtags" \
                    | awk '{ n=$0; sub(/^.*\//, "", n); sub(/^v/, "", n); print n "\t" $0 }' \
                    | sort -t$'\t' -k1,1V | tail -1 | cut -f2)
            fi
        fi
        if [ -n "$tag" ]; then
            # Never fetch an API-supplied URL with the token attached: build the
            # commits endpoint from the validated repo and commit SHA instead.
            local commit_sha
            commit_sha=$(echo "$body" | jq -r --arg t "$tag" '(if type=="array" then .[] else empty end) | select(.name==$t) | .commit.sha // empty' 2>/dev/null | head -1 || true)
            date=""
            if [[ "$commit_sha" =~ ^[0-9a-fA-F]{7,64}$ ]]; then
                raw=$(gh_curl_status "https://api.github.com/repos/$repo/commits/$commit_sha" 2>/dev/null || true)
                kind=$(github_response_kind "$raw")
                if [ "$kind" = "rate-limit" ] || [ "$kind" = "error" ]; then
                    if [ -n "${AUTH_TOKEN:-}" ] || [ "$kind" = "error" ]; then
                        echo "Error: GitHub API request failed for $repo." >&2
                        exit 1
                    fi
                else
                    q=$(github_response_body "$raw")
                    date=$(printf '%s' "$q" | jq -r '(.commit.committer.date // empty) | .[0:10]' 2>/dev/null || true)
                fi
            fi
            printf '%s\n%s\n' "$tag" "${date:-?}"
            return
        fi
    fi
    printf '?\n?\n'
}

# md_cell VALUE: escape a value for a single Markdown table cell.
md_cell() {
    local value="${1//$'\r'/ }"
    value="${value//$'\n'/ }"
    value="${value//\\/\\\\}"
    printf '%s' "${value//|/\\|}"
}

# Parse arguments
OUTPUT_FORMAT="text"
case "${1:-}" in
    "" ) ;;
    --json) OUTPUT_FORMAT="json" ;;
    --markdown) OUTPUT_FORMAT="markdown" ;;
    *)
        echo "Unknown argument: $1" >&2
        echo "Usage: $0 [--json|--markdown]" >&2
        exit 2
        ;;
esac
if [ "$#" -gt 1 ]; then
    echo "Usage: $0 [--json|--markdown]" >&2
    exit 2
fi

# Get current date
CURRENT_DATE=$(date +%s)
TODAY=$(date +%Y-%m-%d)

# Start output
if [ "$OUTPUT_FORMAT" == "json" ]; then
    echo "{"
    echo "  \"generated\": \"$TODAY\","
    echo "  \"wallets\": ["
elif [ "$OUTPUT_FORMAT" == "markdown" ]; then
    echo "## GitHub Activity Status (Generated: $TODAY)"
    echo ""
    echo "| Wallet | Repository | Last Commit | Days Ago | Stars | Issues | Status | License | Archived | Pushed | Last Release |"
    echo "|--------|------------|-------------|----------|-------|--------|--------|---------|----------|--------|--------------|"
else
    echo "=== Wallet GitHub Activity Check ==="
    echo "Generated: $TODAY"
    echo ""
fi

# Process each repository
FIRST=true
for i in "${!REPOS[@]}"; do
    REPO="${REPOS[$i]}"
    WALLET="${WALLET_NAMES[$i]}"
    
    # Get repository stats (stars/issues/licence/archived/pushed_at)
    LICENSE="?"; ARCHIVED="?"; PUSHED_AT="?"; RELEASE=$'?\n?'
    API_OK=true
    REPO_URL="https://api.github.com/repos/$REPO"
    REPO_RESPONSE=$(gh_curl_status "$REPO_URL" 2>/dev/null || true)
    RESPONSE_KIND=$(github_response_kind "$REPO_RESPONSE")
    REPO_BODY=$(github_response_body "$REPO_RESPONSE")
    case "$RESPONSE_KIND" in
        rate-limit)
            API_OK=false
            if [ -n "$AUTH_TOKEN" ]; then
                echo "Error: GitHub API rate limit exceeded. Set GITHUB_TOKEN." >&2
                exit 1
            fi
            STAR_RAW=$(curl -s "https://r.jina.ai/http://github.com/$REPO" 2>/dev/null | grep -m1 "Star " | sed -n 's/.*Star[[:space:]]\{1,\}\([0-9][0-9.,kKmM]*\).*/\1/p' || true)
            ISSUE_RAW=$(curl -s "https://r.jina.ai/http://github.com/$REPO/issues?q=is%3Aissue+is%3Aopen" 2>/dev/null | grep -m1 "Open[[:space:]]\{1,\}[0-9]" | sed -n 's/.*Open[[:space:]]\{1,\}\([0-9][0-9.,kKmM]*\).*/\1/p' || true)
            STARS=$(normalize_count "$STAR_RAW")
            ISSUES=$(normalize_count "$ISSUE_RAW")
            ;;
        missing)
            API_OK=false
            STARS="?"
            ISSUES="?"
            ;;
        error)
            echo "Error: GitHub API request failed for $REPO." >&2
            exit 1
            ;;
        *)
            STARS=$(printf '%s' "$REPO_BODY" | jq -r '.stargazers_count // "?"' 2>/dev/null || true)
            ISSUES=$(printf '%s' "$REPO_BODY" | jq -r '.open_issues_count // "?"' 2>/dev/null || true)
            ;;
    esac
    if [ -z "$STARS" ]; then STARS="?"; fi
    if [ -z "$ISSUES" ]; then ISSUES="?"; fi
    if [ "$API_OK" = "true" ]; then
        LICENSE=$(printf '%s' "$REPO_BODY" | jq -r '.license.spdx_id // "NONE"' 2>/dev/null || echo "?")
        ARCHIVED=$(printf '%s' "$REPO_BODY" | jq -r '(.archived | if . == null then "?" else tostring end)' 2>/dev/null || echo "?")
        PUSHED_AT=$(printf '%s' "$REPO_BODY" | jq -r '(.pushed_at // "?") | .[0:10]' 2>/dev/null || echo "?")
        if [ -z "$LICENSE" ]; then LICENSE="?"; fi
        if [ -z "$ARCHIVED" ]; then ARCHIVED="?"; fi
        if [ -z "$PUSHED_AT" ]; then PUSHED_AT="?"; fi
        RELEASE=$(get_release "$REPO")
    fi
    RELEASE_TAG="${RELEASE%%$'\n'*}"
    RELEASE_DATE="${RELEASE#*$'\n'}"

    # Get the default branch commits
    LAST_COMMIT=$(get_last_commit "$REPO")
    
    if [ -z "$LAST_COMMIT" ]; then
        LAST_COMMIT_DATE="Unknown"
        DAYS_AGO="?"
        STATUS="?"
        STATUS_EMOJI="?"
    else
        # Convert to epoch and calculate days
        COMMIT_EPOCH=$(date -d "$LAST_COMMIT" +%s 2>/dev/null || date -j -f "%Y-%m-%dT%H:%M:%SZ" "$LAST_COMMIT" +%s 2>/dev/null || true)
        if ! [[ "$COMMIT_EPOCH" =~ ^[0-9]+$ ]]; then
            LAST_COMMIT_DATE="Unknown"
            DAYS_AGO="?"
            STATUS="?"
            STATUS_EMOJI="?"
        else
            DAYS_AGO=$(( (CURRENT_DATE - COMMIT_EPOCH) / 86400 ))
            LAST_COMMIT_DATE=$(echo "$LAST_COMMIT" | cut -d'T' -f1)
            STATUS=$(get_status $DAYS_AGO)
            STATUS_EMOJI=$(get_status_emoji $DAYS_AGO)
        fi
    fi
    
    # Output based on format
    # A repo that could not be read has DAYS_AGO "?": JSON needs null.
    case "$DAYS_AGO" in
        ''|*[!0-9]*) DAYS_AGO_JSON=null ;;
        *) DAYS_AGO_JSON=$DAYS_AGO ;;
    esac
    case "$STARS" in ''|*[!0-9]*) STARS_JSON=null ;; *) STARS_JSON=$STARS ;; esac
    case "$ISSUES" in ''|*[!0-9]*) ISSUES_JSON=null ;; *) ISSUES_JSON=$ISSUES ;; esac
    if [ "$OUTPUT_FORMAT" == "json" ]; then
        if [ "$FIRST" != "true" ]; then
            echo ","
        fi
        FIRST=false
        echo -n "$(jq -cn --arg wallet "$WALLET" --arg repo "$REPO" --arg lastCommit "$LAST_COMMIT_DATE" --argjson daysAgo "$DAYS_AGO_JSON" --argjson stars "$STARS_JSON" --argjson issues "$ISSUES_JSON" --arg status "$STATUS_EMOJI" --arg license "$LICENSE" --arg archived "$ARCHIVED" --arg pushedAt "$PUSHED_AT" --arg lastRelease "$RELEASE_TAG" --arg lastReleaseDate "$RELEASE_DATE" '{wallet:$wallet, repo:$repo, lastCommit:$lastCommit, daysAgo:$daysAgo, stars:$stars, issues:$issues, status:$status, license:$license, archived:$archived, pushedAt:$pushedAt, lastRelease:$lastRelease, lastReleaseDate:$lastReleaseDate}')"
    elif [ "$OUTPUT_FORMAT" == "markdown" ]; then
        printf '| **%s** | [%s](https://github.com/%s) | %s | %s | %s | %s | %s | %s | %s | %s | %s (%s) |\n' \
            "$(md_cell "$WALLET")" "$REPO" "$REPO" "$(md_cell "$LAST_COMMIT_DATE")" "$DAYS_AGO" \
            "$(md_cell "$STARS")" "$(md_cell "$ISSUES")" "$(md_cell "$STATUS")" "$(md_cell "$LICENSE")" "$(md_cell "$ARCHIVED")" \
            "$(md_cell "$PUSHED_AT")" "$(md_cell "$RELEASE_TAG")" "$(md_cell "$RELEASE_DATE")"
    else
        printf "%-15s %-40s %-12s %4s days  %7s %7s  %s  [%s archived=%s pushed=%s release=%s %s]\n" "$WALLET" "$REPO" "$LAST_COMMIT_DATE" "$DAYS_AGO" "$STARS" "$ISSUES" "$STATUS" "$LICENSE" "$ARCHIVED" "$PUSHED_AT" "$RELEASE_TAG" "$RELEASE_DATE"
    fi
    
    # Sleep to avoid rate limiting (be nice to GitHub)
    sleep 0.5
done

# End output
if [ "$OUTPUT_FORMAT" == "json" ]; then
    echo ""
    echo "  ]"
    echo "}"
elif [ "$OUTPUT_FORMAT" == "markdown" ]; then
    echo ""
    echo "**Legend:** ✅ Active (≤30 days) | ⚠️ Slow (31-120 days) | ❌ Inactive (>120 days)"
else
    echo ""
    echo "Legend: ✅ Active (≤30 days) | ⚠️ Slow (31-120 days) | ❌ Inactive (>120 days)"
fi

echo "" >&2
echo "Done! Processed ${#REPOS[@]} repositories from SOFTWARE_WALLETS.md." >&2
