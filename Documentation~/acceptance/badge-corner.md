# Acceptance: badge corner class

Node 22 and Unity 6000.0.85f2's compiler. EditMode tests are written but not run (they run on the
owner's machine through unity-verify).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| `Corner` adds and removes `.hh-badge--corner`, and UXML's `corner="true"` sets it | `BadgeAndIconButtonTests.CornerPinsTheBadgeByClassAndUxmlSetsIt` | | written, not run |
| The class pins the badge absolutely, 6px out from the parent's top-right corner, and a dot 2px | `.hh-badge--corner` rules in `hh-components.uss` | | verified by reading |
| The HUD sample's bag badge uses it in place of four inline styles, and the gallery shows one on an Inbox button | the diff; the gate builds both | 20 of 20 | verified |
| The reference lists the class, the attribute and an example, which `check.mjs` holds | `check.mjs` | pass | verified |
| The badge sits on the button's corner and doesn't move the button's text | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last line), `node Tools~/unity-compile.mjs HEAD` (last line):

```
78 .meta files ok, 33 tokens match HHTheme, 228 contrast pairs checked across 3 theme(s), 21 controls referenced, 23 types in the component reference
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, one minute)

1. In the gallery's Badges card, Inbox has a pink 3 over its top-right corner, its label centred.
2. In the HUD sample, Pick up: the bag's teal count sits where it did before.

## Unverified

Rendering and the test.
