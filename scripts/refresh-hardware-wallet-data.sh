#!/bin/bash
# Hardware Wallet GitHub Activity Refresh Script
# 
# This script queries the GitHub API to get the latest commit dates,
# stars, issues, and activity status for hardware wallet firmware repositories.
#
# Usage:
#   ./refresh-hardware-wallet-data.sh                    # Output to stdout
#   ./refresh-hardware-wallet-data.sh --json             # Output as JSON
#   ./refresh-hardware-wallet-data.sh --markdown         # Output as Markdown table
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
HARDWARE_TABLE="$SCRIPT_DIR/../data/tables/HARDWARE_WALLETS.md"

if [ ! -f "$HARDWARE_TABLE" ]; then
    echo "Error: table not found: $HARDWARE_TABLE" >&2
    exit 1
fi
source "$SCRIPT_DIR/lib/github-refresh.sh"

load_repos_from_table() {
    python3 - "$HARDWARE_TABLE" <<'PY'
import pathlib
import re
import sys

table_path = pathlib.Path(sys.argv[1])
in_table = False
header = None
seen_repos = set()

def display_name(wallet_name: str) -> str:
    if wallet_name.startswith("Keycard Shell"):
        return "Keycard Shell"
    if wallet_name.startswith("Trezor "):
        return "Trezor"
    if wallet_name.startswith("Keystone "):
        return "Keystone"
    if wallet_name.startswith("BitBox"):
        return "BitBox02"
    if wallet_name.startswith("ColdCard "):
        return "ColdCard"
    if wallet_name.startswith("Foundation "):
        return "Foundation Passport"
    if wallet_name.startswith("OneKey "):
        return "OneKey"
    if wallet_name.startswith("Cypherock "):
        return "Cypherock"
    if wallet_name == "Keycard":
        return "Keycard"
    return wallet_name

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
    open_source_cell = row.get("Open Source", "")
    if "✅" not in open_source_cell:
        continue
    if "sdk only" in github_cell.lower():
        continue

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

    print(f"{display_name(name)}\t{repo}")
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

if [ "${#REPOS[@]}" -eq 0 ]; then
    echo "Error: no hardware repositories found in $HARDWARE_TABLE" >&2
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
    echo "Falling back to GitHub Atom feeds for last-commit timestamps; stars/issues will be unavailable." >&2
    echo "Attempting HTML scrape fallback for stars/issues (best effort)." >&2
fi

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
    echo "  \"type\": \"hardware_wallets\","
    echo "  \"generated\": \"$TODAY\","
    echo "  \"wallets\": ["
elif [ "$OUTPUT_FORMAT" == "markdown" ]; then
    echo "## Hardware Wallet GitHub Activity Status"
    echo ""
    echo "**Generated:** $TODAY"
    echo ""
    echo "| Wallet | Repository | Last Commit | Days Ago | Stars | Issues | Ratio | Status |"
    echo "|--------|------------|-------------|----------|-------|--------|-------|--------|"
else
    echo "=== Hardware Wallet GitHub Activity Check ==="
    echo "Generated: $TODAY"
    echo ""
    printf "%-20s %-35s %-12s %6s %7s %7s %7s  %s\n" "Wallet" "Repository" "Last Commit" "Days" "Stars" "Issues" "Ratio" "Status"
    echo "-------------------- ----------------------------------- ------------ ------ ------- ------- -------  -----------"
fi

# Process each repository
FIRST=true
for i in "${!REPOS[@]}"; do
    REPO="${REPOS[$i]}"
    WALLET="${WALLET_NAMES[$i]}"
    
    # Get repository info (stars, issues)
    REPO_URL="https://api.github.com/repos/$REPO"
    REPO_RESPONSE=$(gh_curl_status "$REPO_URL" 2>/dev/null || true)
    RESPONSE_KIND=$(github_response_kind "$REPO_RESPONSE")
    REPO_BODY=$(github_response_body "$REPO_RESPONSE")
    case "$RESPONSE_KIND" in
        rate-limit)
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

    # Calculate ratio (using awk for portability - bc not always available).
    # Counts come from network responses, so pass them as data, never as awk code.
    if [[ "$STARS" =~ ^[0-9]+$ ]] && [[ "$ISSUES" =~ ^[0-9]+$ ]] && [ "$STARS" -gt 0 ]; then
        RATIO=$(awk -v stars="$STARS" -v issues="$ISSUES" 'BEGIN {printf "%.1f", issues * 100 / stars}' 2>/dev/null || echo "?")
        RATIO="${RATIO}%"
    else
        RATIO="?"
    fi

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
    case "$STARS" in ''|*[!0-9]*) STARS_JSON=null ;; *) STARS_JSON=$STARS ;; esac
    case "$ISSUES" in ''|*[!0-9]*) ISSUES_JSON=null ;; *) ISSUES_JSON=$ISSUES ;; esac
    # A repo that could not be read has DAYS_AGO "?": JSON needs null.
    case "$DAYS_AGO" in
        ''|*[!0-9]*) DAYS_AGO_JSON=null ;;
        *) DAYS_AGO_JSON=$DAYS_AGO ;;
    esac
    if [ "$OUTPUT_FORMAT" == "json" ]; then
        if [ "$FIRST" != "true" ]; then
            echo ","
        fi
        FIRST=false
        echo -n "$(jq -cn --arg wallet "$WALLET" --arg repo "$REPO" --arg lastCommit "$LAST_COMMIT_DATE" --argjson daysAgo "$DAYS_AGO_JSON" --argjson stars "$STARS_JSON" --argjson issues "$ISSUES_JSON" --arg ratio "$RATIO" --arg status "$STATUS_EMOJI" '{wallet:$wallet, repo:$repo, lastCommit:$lastCommit, daysAgo:$daysAgo, stars:$stars, issues:$issues, ratio:$ratio, status:$status}')"
    elif [ "$OUTPUT_FORMAT" == "markdown" ]; then
        printf '| **%s** | [%s](https://github.com/%s) | %s | %s | %s | %s | %s | %s |\n' \
            "$(md_cell "$WALLET")" "$(md_cell "$REPO")" "$(md_cell "$REPO")" "$(md_cell "$LAST_COMMIT_DATE")" "$(md_cell "$DAYS_AGO")" \
            "$(md_cell "$STARS")" "$(md_cell "$ISSUES")" "$(md_cell "$RATIO")" "$(md_cell "$STATUS")"
    else
        printf "%-20s %-35s %-12s %6s %7s %7s %7s  %s\n" "$WALLET" "$REPO" "$LAST_COMMIT_DATE" "$DAYS_AGO" "$STARS" "$ISSUES" "$RATIO" "$STATUS"
    fi
    
    # Sleep to avoid rate limiting (be nice to GitHub)
    sleep 0.5
done

# End output
if [ "$OUTPUT_FORMAT" == "json" ]; then
    echo ""
    echo "  ],"
    echo "  \"closed_source_note\": \"Ledger, NGRAVE, Ellipal, SecuX, Tangem, BC Vault, GridPlus, Arculus have no public firmware repos\""
    echo "}"
elif [ "$OUTPUT_FORMAT" == "markdown" ]; then
    echo ""
    echo "**Legend:** ✅ Active (≤30 days) | ⚠️ Slow (31-120 days) | ❌ Inactive (>120 days)"
    echo ""
    echo "**No public firmware repo (GitHub: Private):** Ledger, NGRAVE, Ellipal, SecuX, Tangem, BC Vault, GridPlus, Arculus"
else
    echo ""
    echo "Legend: ✅ Active (≤30 days) | ⚠️ Slow (31-120 days) | ❌ Inactive (>120 days)"
    echo ""
    echo "Note: Ledger, NGRAVE, Ellipal, SecuX, Tangem, BC Vault, GridPlus, Arculus have no public firmware repos"
fi

echo "" >&2
echo "Done! Processed ${#REPOS[@]} repositories from HARDWARE_WALLETS.md." >&2
