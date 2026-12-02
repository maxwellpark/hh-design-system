# Acceptance: stacked dialogs and Escape

Node 22 and Unity 6000.0.85f2's compiler. EditMode tests are written but not run (they run on the
owner's machine through unity-verify).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| With two dialogs open, one press closes the top one and its second event, in the same frame within 0.1s, leaves the one beneath open; the next press closes that, even in a frame that hasn't advanced; a closed dialog takes no later press | `DialogTests.OneEscapeClosesOnlyTheTopOfTwoDialogs`, with `HHDialog.CurrentFrame` and `Now` injected | | written, not run |
| Whichever comes first, the key event or the cancel, is the one that closes | `HandleCancelOnce` sits behind both handlers and records the frame when it closes | | verified by reading |
| A required-choice dialog still ignores both, and a cancel in a frame with no close behaves as before | `HandleCancelOnce` records the frame only when `HandleCancel` closes | | verified by reading |
| The test resets the recorded press before it runs and restores both sources after, so it can't leak | the test's set-up and `finally` | | verified by reading |
| It compiles, editor and player | the compile gate | 20 of 20 | verified |
| Unity sends both events for one press in the same frame | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last line), `node Tools~/unity-compile.mjs HEAD` (last line):

```
78 .meta files ok, 33 tokens match HHTheme, 228 contrast pairs checked across 3 theme(s), 21 controls referenced, 23 types in the component reference
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, two minutes)

1. In the Settings sample, change a setting and press Back: the discard dialog opens. Open a
   second dialog from it if the game has one, or build two in the gallery's Overlays card.
2. Press Escape once: only the top dialog closes, and focus is in the one beneath.
3. Press Escape again: that one closes too.
4. In the gallery window (edit mode, no Play), open a dialog and press Escape twice, a second
   apart, reopening between: each press closes it.
5. Known gap, recorded in decisions.md: in the Pause menu sample, a dialog over the open menu
   closes on Escape and the same press's cancel then reaches the menu and resumes.

## Unverified

That both events for one press land in the same frame, under the Input Manager and the Input
System; if they don't, a press still closes both, as before.
