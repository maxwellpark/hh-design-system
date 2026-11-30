# Acceptance: lint

Node 22, and the latest max-kit's `maxkit verify` and `maxkit doctor`.

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| Every tracked text file is free of trailing whitespace, tabs, a missing final newline, CRLF and em dashes, with `.meta` and `.gd` keeping their own style and binary assets skipped | `node Tools~/lint.mjs` | clean | verified |
| Each problem fails, each exemption passes, a NUL byte marks a file binary, a file that isn't UTF-8 fails, and paths with spaces and accents are read | eleven planted cases in `Tools~/lint.test.mjs`, run without git's own variables so they can't reach the real repo | 11 of 11 | verified |
| The quick tier is the lint, `check.mjs` and the token mirror, and is much faster | `maxkit verify quick` | 0.2s, from 21s | verified |
| Doctor's "lint inside verify" passes | `maxkit doctor`: L1, with only per-machine hooks and the loop config left | pass | verified |
| The full tier still runs every planted case, now with the lint's | `Tools~/verify.sh` | | verified by reading |

## Behaviour transcript

`node Tools~/lint.mjs`, `node --test Tools~/lint.test.mjs`:

```

ok 1 - clean files pass
ok 2 - trailing whitespace fails
ok 3 - a tab fails
ok 4 - a missing final newline fails
ok 5 - CRLF fails
ok 6 - an em dash fails
ok 7 - a meta may keep trailing spaces and GDScript its tabs
ok 8 - binary files are skipped
ok 9 - a file with a NUL byte is binary, whatever its extension
ok 10 - a file that isn't UTF-8 fails
ok 11 - a path with spaces and accents is read
# pass 11
# fail 0
```

`maxkit verify quick --repo .` and `maxkit doctor .`, from the latest max-kit:

```
receipt: quick for tree be93fc74a6daef5d3c641203cc29776c3a6e0dfc (0.2s)
hh-design-system  L1 Contract
  L2 missing: shared git hooks: core.hooksPath is not set; maxkit hooks install sets them up
  L3 missing: loop config: no .maxkit/loop.json (loop.mjs --init writes one)
```

## Unverified

`Tools~/verify.sh` end to end, which needs Unity and Godot.
