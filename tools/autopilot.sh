#!/bin/sh
# Works through docs/PLAN.md with Claude Code: one fresh session per task, until the plan is done or something needs a person.
#
#   tools/autopilot.sh [MAX_SESSIONS]     0 or nothing: no limit
#
#   touch .autopilot/stop                 stop after the current session
#   MAX_HOURS=4 tools/autopilot.sh        end a session that runs longer than this (default 6)
#   BUDGET_USD=20 tools/autopilot.sh      cap for each session, by Claude Code's own estimate
set -u
cd "$(dirname "$0")/.." || exit 1
# Without a first commit, a session would take the whole project for unfinished work.
git rev-parse -q --verify HEAD >/dev/null || { echo "Commit the project first: see RUNBOOK.md."; exit 2; }
max=${1:-0}
seconds=$((${MAX_HOURS:-6} * 3600))
mkdir -p .autopilot/logs
if test -s .autopilot/pid && kill -0 "$(cat .autopilot/pid)" 2>/dev/null; then
    echo "Already running, process $(cat .autopilot/pid)."; exit 5
fi
echo $$ >.autopilot/pid
rm -f .autopilot/stop

# Ends the session that is running when this script is told to stop.
child=
trap 'test -z "$child" || kill "$child" 2>/dev/null; rm -f .autopilot/pid; exit 130' INT TERM HUP
trap 'rm -f .autopilot/pid' EXIT
# Keeps the Mac awake for as long as this script runs, also while it waits for a usage limit.
caffeinate -is -w $$ &
sessions=0 failures=0 idle=0

# Commits made here are unsigned: the sandbox hides ~/.ssh, and the signing key stays out of reach. Your own Git settings don't change.
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=commit.gpgsign GIT_CONFIG_VALUE_0=false

while :; do
    if test -e .autopilot/stop; then echo "Stopped by .autopilot/stop."; exit 0; fi
    if grep -q '^Status: complete' docs/STATE.md; then echo "The plan is complete."; exit 0; fi
    if grep -q '^Status: blocked' docs/STATE.md; then echo "Blocked: see docs/STATE.md."; exit 3; fi
    if test "$max" -gt 0 && test "$sessions" -ge "$max"; then echo "Ran $sessions sessions."; exit 0; fi

    sessions=$((sessions + 1))
    log=.autopilot/logs/$(date +%Y%m%d-%H%M%S)
    before=$(git rev-parse -q --verify HEAD || echo none)
    echo "$(date '+%F %T') session $sessions: $log.jsonl"

    # --strict-mcp-config keeps out every MCP server and claude.ai connector.
    # perl's alarm ends a session that hangs, as macOS has no `timeout`.
    perl -e 'alarm shift; exec @ARGV' "$seconds" \
        claude -p "$(cat docs/ITERATION.md)" \
        --permission-mode auto --permission-prompts none --strict-mcp-config \
        ${BUDGET_USD:+--max-budget-usd "$BUDGET_USD"} \
        --output-format stream-json --verbose >"$log.jsonl" 2>"$log.err" </dev/null &
    child=$!
    wait "$child"
    child=

    result=$(grep '"type":"result"' "$log.jsonl" | tail -n 1)
    if test -z "$result" || test "$(printf '%s' "$result" | jq -r '.is_error')" != false; then
        # Usage limits end up here too. Wait longer each time, up to an hour, then try again.
        failures=$((failures + 1))
        pause=$((failures * 600)); test "$pause" -le 3600 || pause=3600
        printf '%s' "$result" | jq -r '.result // empty' | head -c 400
        tail -n 3 "$log.err"
        echo "$(date '+%F %T') session failed ($failures in a row), next try in $((pause / 60)) min"
        sleep "$pause" & child=$!
        wait "$child"
        child=
        continue
    fi
    failures=0
    printf '%s' "$result" | jq -r '"  turns \(.num_turns), \(.duration_ms / 60000 | floor) min, estimate $\(.total_cost_usd * 100 | round / 100)"'

    after=$(git rev-parse -q --verify HEAD || echo none)
    if test "$before" = "$after"; then idle=$((idle + 1)); else idle=0; git log --oneline -n 5 | sed 's/^/  /'; fi
    if test "$idle" -ge 3; then echo "Three sessions without a commit. Look at docs/STATE.md and $log.jsonl."; exit 4; fi
done
