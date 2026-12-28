Continue building this browser. Nobody is watching and nobody will answer, so decide for yourself within the rules in CLAUDE.md.

1. Read `docs/STATE.md`, `git log -15 --oneline` and `git status`. If an earlier session left unfinished work, finish it or drop it first.
2. Take the first item under "Next" that isn't blocked. If it is too large for one session, split it there and take the first part.
3. Read the part of the specification it needs, and look up Blood's APIs before using them.
4. Build it, with tests. For anything visible, render it and look at the picture yourself.
5. Run the gate and the suites it affects. Update `tests/expected/` with what newly passes.
6. Commit. Then update `docs/STATE.md`: what is done, the numbers, what comes next, and what the next session has to know. Keep it under 150 lines by moving old entries to `docs/HISTORY.md`. Commit that too.
7. If there is room left, take the next item.

**Work in parallel where packages allow it.** When several items under "Next" touch different packages and neither needs the other, give each to a subagent in a worktree of its own (`isolation: "worktree"`), up to three at a time, and only one at a time once a build needs more than 12 GB. Brief each with its item, its package, the specification and the rules in `CLAUDE.md`. Read what comes back as you would a stranger's patch: merge it only after the gate passes on `main`, one at a time, and remove the worktree. You alone edit `docs/STATE.md`.

When the last item of a phase is done, have the `reviewer` agent check every exit criterion. Fix what it finds. Only then change `Phase` and write the tasks of the next phase.

If something fails three times in different ways, write down what you tried under "Blocked or refused" and take another item. Set `Status: blocked` only when nothing else can go on.

End with the working tree clean.
