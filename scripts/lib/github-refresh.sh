# Shared helpers for the GitHub activity refresh scripts (sourced, not executed).
# Requires SCRIPT_DIR to point at scripts/ so the caller resolves paths itself.

# gh_curl [curl args...]: silent curl, authenticated when AUTH_TOKEN is set.
gh_curl() {
    if [ -n "${AUTH_TOKEN:-}" ]; then
        printf 'header = "Authorization: Bearer %s"\n' "$AUTH_TOKEN" | curl -s -K - "$@"
    else
        curl -s "$@"
    fi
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
    local raw="$1"
    raw="${raw//,/}"
    if [[ "$raw" =~ ^([0-9]+(\.[0-9]+)?)([kKmM])$ ]]; then
        local num="${BASH_REMATCH[1]}"
        local suffix="${BASH_REMATCH[3]}"
        if [[ "$suffix" =~ [kK] ]]; then
            awk "BEGIN {printf \"%d\", $num*1000}"
        else
            awk "BEGIN {printf \"%d\", $num*1000000}"
        fi
    else
        echo "$raw"
    fi
}

# get_last_commit REPO: print the latest default-branch commit timestamp.
# Uses the API with a token, else the Atom feed, falling back to the API.
get_last_commit() {
    local repo="$1" api_url response last_commit atom_url
    if [ -n "${AUTH_TOKEN:-}" ]; then
        api_url="https://api.github.com/repos/$repo/commits?per_page=1"
        response=$(gh_curl "$api_url" 2>/dev/null || true)
        if echo "$response" | grep -q "API rate limit exceeded"; then
            echo "Error: GitHub API rate limit exceeded. Set GITHUB_TOKEN." >&2
            exit 1
        fi
        last_commit=$(echo "$response" | jq -r 'if type=="array" then (.[0].commit.committer.date // empty) else empty end' 2>/dev/null || true)
    else
        atom_url="https://github.com/$repo/commits/HEAD.atom"
        last_commit=$(curl -s "$atom_url" 2>/dev/null | grep -m1 "<updated>" | sed -e 's/.*<updated>//' -e 's/<\/updated>.*//' || true)
        if [ -z "$last_commit" ]; then
            api_url="https://api.github.com/repos/$repo/commits?per_page=1"
            response=$(curl -s "$api_url" 2>/dev/null || true)
            last_commit=$(echo "$response" | jq -r 'if type=="array" then (.[0].commit.committer.date // empty) else empty end' 2>/dev/null || true)
        fi
    fi
    printf '%s\n' "$last_commit"
}
