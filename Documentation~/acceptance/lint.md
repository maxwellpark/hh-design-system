# Acceptance: lint

Node 22, and the latest max-kit's `maxkit verify` and `maxkit doctor`.

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| Every tracked text file is free of trailing whitespace, tabs, a missing final newline, CRLF and em dashes, with `.meta` and `.gd` keeping their own style and binary assets skipped | `node Tools~/lint.mjs` | clean | verified |
| Each problem fails, and each exemption passes | eight planted cases in `Tools~/lint.test.mjs` | 8 of 8 | verified |
| The quick tier is the lint, `check.mjs` and the token mirror, and is much faster | `maxkit verify quick` | 0.2s, from 21s | verified |
| Doctor's "lint inside verify" passes | `maxkit doctor`: L1, with only per-machine hooks and the loop config left | pass | verified |
| The full tier still runs every planted case, now with the lint's | `Tools~/verify.sh` | | verified by reading |

## Behaviour transcript

`node Tools~/lint.mjs`, `node --test Tools~/lint.test.mjs`:

```
lint: 237 files clean
ok 1 - clean files pass
ok 2 - trailing whitespace fails
ok 3 - a tab fails
ok 4 - a missing final newline fails
ok 5 - CRLF fails
ok 6 - an em dash fails
ok 7 - a meta may keep trailing spaces and GDScript its tabs
ok 8 - binary files are skipped
# pass 8
# fail 0
```

## Unverified

`Tools~/verify.sh` end to end, which needs Unity and Godot.
