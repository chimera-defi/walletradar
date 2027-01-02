# Shared helpers for the GitHub activity refresh scripts (sourced, not executed).
# Requires SCRIPT_DIR to point at scripts/ so the caller resolves paths itself.

# repo_safe REPO: success when REPO cannot redirect the fetch to another host or smuggled path segments.
repo_safe() {
    case "${1:-}" in
        "") return 1 ;;
    esac
    case "$1" in
        *[!A-Za-z0-9_.\-/]*) return 1 ;;
        *..*) return 1 ;;
        *) return 0 ;;
    esac
}

# gh_token_safe TOKEN: success when TOKEN cannot break out of the quoted curl config header.
gh_token_safe() {
    case "${1:-}" in
        *[!A-Za-z0-9_.-]*) return 1 ;;
        *) return 0 ;;
    esac
}

# gh_curl [curl args...]: silent curl, authenticated when AUTH_TOKEN is set.
gh_curl() {
    if [ -n "${AUTH_TOKEN:-}" ]; then
        printf 'header = "Authorization: Bearer %s"\n' "$AUTH_TOKEN" | curl -s -K - "$@"
    else
        curl -s "$@"
    fi
}

# gh_curl_status [curl args...]: like gh_curl, appending a newline and HTTP status.
gh_curl_status() {
    gh_curl -L -w '\n%{http_code}' "$@" || printf '\n000' # a partial transfer is a failure too
}

# github_response_body RESPONSE: strip the HTTP status line gh_curl_status appends.
github_response_body() {
    local response="$1"
    if [[ "$response" == *$'\n'[0-9][0-9][0-9] ]]; then
        printf '%s' "${response%$'\n'*}"
    else
        printf '%s' "$response"
    fi
}

# github_response_kind RESPONSE: ok, missing (repo gone/private/empty), rate-limit, or error.
# A body-only response (no status line) is still classified from its JSON message.
github_response_kind() {
    local response="$1" body="$1" code="" message lower
    if [[ "$response" == *$'\n'[0-9][0-9][0-9] ]]; then
        code="${response##*$'\n'}"
        body="${response%$'\n'*}"
    fi
    if [ -n "$code" ]; then
        case "$code" in
            2*) # a truncated body is a failed fetch, not data
                if [ -n "${body//[[:space:]]/}" ] && printf '%s' "$body" | jq -e . >/dev/null 2>&1; then echo ok; else echo error; fi
                return ;;
            429) echo rate-limit; return ;;
            403) # only a rate limit aborts; a blocked repo (DMCA, IP allow list) degrades like a missing one
                if printf '%s' "$body" | grep -qiE 'rate limit|abuse detection'; then echo rate-limit; else echo missing; fi
                return ;;
            404|409|410|451) echo missing; return ;; # this repo is gone, empty or blocked
            *) echo error; return ;;
        esac
    fi
    if [ -z "${body//[[:space:]]/}" ]; then
        echo error
        return
    fi
    if ! printf '%s' "$body" | jq -e . >/dev/null 2>&1; then
        echo error
        return
    fi
    message=$(printf '%s' "$body" | jq -r 'if type=="object" and (.message|type)=="string" then .message else empty end' 2>/dev/null || true)
    if [ -z "$message" ]; then
        echo ok
        return
    fi
    lower=$(printf '%s' "$message" | tr '[:upper:]' '[:lower:]')
    case "$lower" in
        *"not found"*|*"repository is empty"*|*"moved permanently"*) echo missing ;;
        *"rate limit"*|*"secondary rate"*|*"abuse detection"*) echo rate-limit ;;
        *) echo error ;;
    esac
}

# md_cell VALUE: escape a value for a single Markdown table cell.
md_cell() {
    local value="${1//$'\r'/ }"
    value="${value//$'\n'/ }"
    value="${value//\\/\\\\}"
    printf '%s' "${value//|/\\|}"
}

# Function to get activity status based on days since last commit
get_status() {
    local days=$1
    if [ "$days" -le 30 ]; then
        echo "✅ Active"
    elif [ "$days" -le 120 ]; then
        echo "⚠️ Slow"
    else
        echo "❌ Inactive"
    fi
}

# Function to get status emoji only
get_status_emoji() {
    local days=$1
    if [ "$days" -le 30 ]; then
        echo "✅"
    elif [ "$days" -le 120 ]; then
        echo "⚠️"
    else
        echo "❌"
    fi
}

normalize_count() {
    local raw="$1" int frac multiplier denominator numerator i
    raw="${raw//,/}"
    if [[ "$raw" =~ ^([0-9]+)(\.([0-9]+))?([kKmM])$ ]]; then
        int="${BASH_REMATCH[1]}"
        frac="${BASH_REMATCH[3]:-}"
        case "${BASH_REMATCH[4]}" in
            k|K) multiplier=1000 ;;
            *) multiplier=1000000 ;;
        esac
        denominator=1
        for ((i = 0; i < ${#frac}; i++)); do
            denominator=$((denominator * 10))
        done
        if [ -n "$frac" ]; then
            numerator=$((10#$int * denominator + 10#$frac))
        else
            numerator=$((10#$int * denominator))
        fi
        echo $((numerator * multiplier / denominator))
    else
        echo "$raw"
    fi
}

# get_last_commit REPO: print the latest default-branch commit timestamp.
# Uses the API with a token, else the Atom feed, falling back to the API.
# Aborts on API errors/rate limits so a failed fetch never becomes "Unknown"/inactive data.
get_last_commit() {
    local repo="$1" api_url response kind body last_commit atom_url
    if [ -n "${AUTH_TOKEN:-}" ]; then
        api_url="https://api.github.com/repos/$repo/commits?per_page=1"
        response=$(gh_curl_status "$api_url" 2>/dev/null || true)
    else
        atom_url="https://github.com/$repo/commits/HEAD.atom"
        last_commit=$(curl -s "$atom_url" 2>/dev/null | grep -m1 "<updated>" | sed -e 's/.*<updated>//' -e 's/<\/updated>.*//' || true)
        if [ -n "$last_commit" ]; then
            printf '%s\n' "$last_commit"
            return
        fi
        api_url="https://api.github.com/repos/$repo/commits?per_page=1"
        response=$(gh_curl_status "$api_url" 2>/dev/null || true)
    fi
    kind=$(github_response_kind "$response")
    case "$kind" in
        rate-limit|error)
            echo "Error: GitHub API request failed for $repo." >&2
            exit 1
            ;;
        missing) last_commit="" ;;
        *)
            body=$(github_response_body "$response")
            last_commit=$(printf '%s' "$body" | jq -r 'if type=="array" then (.[0].commit.committer.date // empty) else empty end' 2>/dev/null || true)
            ;;
    esac
    printf '%s\n' "$last_commit"
}
