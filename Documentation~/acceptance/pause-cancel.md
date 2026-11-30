# Acceptance: pause menu cancel

Node 22 and Unity 6000.0.85f2's compiler and assemblies. The sample has never run in Unity, since the
editor won't open a project without a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| The sample builds with the cancel handler and the Esc cap, editor and player | the compile gate | 20 of 20 | verified |
| The sample uses `HHKeyHint`, and dropping it fails the check | `check.mjs`'s sample table; the planted case "the pause menu sample dropping its key hint fails" | pass | verified |
| Cancel reaches the menu: `NavigationCancelEvent` bubbles, goes to the focused element, and comes from the Cancel button under the Input Manager; under the Input System, `InputForUIProcessor` sends a cancel navigation event the same way, though which action feeds it (the package's UI actions) wasn't read | Unity 6000.0's `NavigationEventBase`, `DefaultEventSystem.SendFocusBasedEvent`, `LegacyInputProcessor` and `InputForUIProcessor`, read from the IL | | verified by reading, not run |
| During a hold, cancel only releases it; otherwise it resumes; `Resume` releases any hold | `PauseMenu.BuildMenu` and `Resume` | | verified by reading |
| A key or pointer still held after a cancel can't restart the hold until it's let go | `HHHoldButton.OnKeyDown` (`holdKey` stays set until key up) and `OnPointerDown` (`holdPointer` until pointer up) | | verified by reading |
| Resume and the Esc cap sit in one row, Resume taking the width, and focus still lands on Resume | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last line), `node Tools~/check.test.mjs`:

```
76 .meta files ok, 32 tokens match HHTheme, 144 contrast pairs checked across 2 theme(s), 21 controls referenced, 23 types in the component reference
119/119 passed
```

`node Tools~/unity-compile.mjs HEAD` (excerpt):

```
ok   Sample.PauseMenu [editor] (1 files)
ok   Sample.PauseMenu [player] (1 files)
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, three minutes)

1. Run the sample, press Pause: the menu opens with Resume focused and an Esc cap after it.
2. Press Escape: the menu closes and Pause has focus. Press Escape again: nothing happens.
3. Open it, Tab to Hold to quit, hold Space, and press Escape mid-hold: the fill drops and the menu
   stays. Let go of Space and press Escape: the menu closes.
4. With a pad under the Input System, its back button does the same.

## Unverified

Everything that needs the sample running in Unity, including cancel's delivery.
