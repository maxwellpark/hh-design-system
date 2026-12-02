# hh-design-system

A UI Toolkit design system for Unity 6, installed as the UPM package `com.hootonheroics.designsystem`.
README.md has the layout, GOAL.md the outcome, BACKLOG.md the queue (Ready, Blocked on owner, Ideas,
Done), and `Documentation~/decisions.md` the defaults chosen without the owner.

## Rules

- Commits: one line, capital first letter, no trailing period, no AI trailer. Branches are `max/*`.
  Push and open a PR per backlog item; merge after a fresh review, with the expected head SHA.
- Every imported file needs a committed `.meta`: a git install is read-only, so Unity skips an asset
  without one. Folders ending in `~` and dotfiles are not imported and need none.
- A behaviour change gets a CHANGELOG `[Unreleased]` line and an acceptance pack in
  `Documentation~/acceptance/`, saying what was verified and what wasn't.
- Change a token in `hh-tokens.uss`, every `hh-tokens-*.uss`, `HHTheme`, `Brand~/tokens.json` and
  `Godot~/addons/hh_studio/hh_tokens.gd`; the checks hold them together.
- `Documentation~/adding-a-control.md` lists what a new control needs to pass every check.
- Owner decisions (palette, brand, open-core, publishing, tags) go under Blocked on owner, not Ready.

## Verify

- Quick: `node Tools~/lint.mjs`, `node Tools~/check.mjs` and the token mirror check
  (`.maxkit/factory.json`).
- Full: `bash Tools~/verify.sh`, which adds the planted cases of all three, the MCP server's stdio
  tests (`Tools~/mcp/server.test.mjs`), the Unity compile gate
  (Unity 6000.0 under Unity Hub, or `HH_UNITY_EDITOR`) and the Godot add-on's tests (`GODOT`). No
  Unity licence is needed for the gate.
- EditMode tests in `Tests/Editor` need Unity itself; none can run in a cloud session.
