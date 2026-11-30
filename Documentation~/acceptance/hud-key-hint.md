# Acceptance: HUD sample's key prompt

Node 22 and Unity 6000.0.85f2's compiler. The sample has never run in Unity, since the editor won't
open a project without a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| The sample builds with the key hint, editor and player | the compile gate | 20 of 20 | verified |
| The sample uses `HHKeyHint`, and dropping it fails the check | `check.mjs`'s sample table; the planted case "the HUD sample dropping its key hint fails" | pass | verified |
| The cap follows the button's hold on the pointer: it sinks on `PointerCaptureEvent` and lifts on `PointerCaptureOutEvent`. Clickable captures only a press it acts on (left, no modifiers) and releases on up and on cancel, both of which send capture-out, so a press it ignores can't sink the cap and none can leave it sunk | Unity 6000.0's `Clickable.ProcessDownEvent`, `ProcessUpEvent` and `ProcessCancelEvent`, read from the IL | | verified by reading |
| The sample still uses no input system | `HudOverlay.cs` reads only UI Toolkit pointer events | | verified by reading |
| Holding the bag button sinks the cap and releasing it, inside or outside the button, lifts it | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last line), `node Tools~/check.test.mjs`:

```
76 .meta files ok, 32 tokens match HHTheme, 144 contrast pairs checked across 2 theme(s), 21 controls referenced, 23 types in the component reference
118/118 passed
```

`node Tools~/unity-compile.mjs HEAD` (excerpt):

```
ok   Sample.HUD [editor] (1 files)
ok   Sample.HUD [player] (1 files)
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, two minutes)

1. Run the sample: the top right reads [B] Bag, the cap centred on the button.
2. Hold the bag button: the cap sinks. Release: it stands again, and the bag opens. Shift-click:
   the cap stays up.
3. Hold, drag off the button and release: the cap stands again and the bag doesn't open.

## Unverified

Everything that needs the sample running in Unity.
