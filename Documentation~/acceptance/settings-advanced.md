# Acceptance: Settings sample's Advanced section

Node 22 and Unity 6000.0.85f2's compiler. The sample has never run in Unity, since the editor won't
open a project without a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| The sample builds with the foldout, editor and player | the compile gate | 20 of 20 | verified |
| The sample uses `HHFoldout`, and dropping it fails the check | `check.mjs`'s sample table; the planted case "the settings sample dropping the foldout fails" | pass | verified |
| Vsync and Field of view are saved, compared for Back's dialog, and reverted, with defaults on and 90 | `Settings`, `Current`, `Revert` and `saved` in `SettingsMenu.cs` | | verified by reading |
| The README describes the section and still names the script | the README; `check.mjs`'s README check | pass | verified |
| Advanced starts closed, opens on click, and Field of view reads 90 | | | unverified |

## Behaviour transcript

`node Tools~/check.test.mjs`:

```
117/117 passed
```

`node Tools~/unity-compile.mjs HEAD` (excerpt):

```
ok   Sample.Settings [editor] (1 files)
ok   Sample.Settings [player] (1 files)
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, two minutes)

1. Run the sample and open the Video tab: Quality, Resolution, and a closed Advanced header.
2. Open Advanced: Vsync is on and Field of view reads 90.
3. Turn Vsync off and press Back: the discard dialog asks. Discard: Vsync is back on.
4. Change Field of view, Save, then switch tabs and back: it keeps the saved value.

## Unverified

Everything that needs the sample running in Unity.
