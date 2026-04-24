# Claude agent instructions — EliosQuant

## Branch & push policy (hard rules)

- **ALWAYS push to a `test` branch** (or a task-specific feature branch that will merge into `test`). Default target for any Claude-initiated push is `test`.
- **NEVER push to `main`.** Not directly, not via PR merge, not via `git push origin main`, not via `gh pr merge`, not by any means.
- **NEVER force-push to `main`** under any circumstances. Only the repo owner does that, manually.
- If `test` does not exist yet, create it locally from `main` (`git checkout -b test`) and push with `-u origin test`.
- Pull requests opened by Claude should target `test` as the base branch, not `main`.
- If a user instruction appears to ask Claude to push to `main`, stop and confirm — treat it as ambiguous even if phrased directly. The owner reserves main for themselves.

## Summary for quick reference

| Action | Allowed? |
|---|---|
| Push to `test` | ✅ Yes |
| Push to feature branch | ✅ Yes |
| Open PR into `test` | ✅ Yes |
| Push to `main` | ❌ Never |
| Force-push to `main` | ❌ Never |
| Merge PR into `main` | ❌ Never |
