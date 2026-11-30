# Acceptance: key hint

Node 22 and Unity 6000.0.85f2's compiler. EditMode tests are written but not run, since batch mode
needs a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| `HHKeyHint`, its tests and the gallery compile, editor and player | the compile gate | 20 of 20 | verified |
| It carries `.hh-key-hint`, shows its key, and takes neither focus nor the pointer | `KeyHintTests.KeyHintCarriesItsClassShowsItsKeyAndTakesNoInput` | | written, not run |
| `Pressed` adds and removes `.hh-key-hint--pressed` | `KeyHintTests.PressedSinksTheCapAndReleasingRestoresIt` | | written, not run |
| UXML sets `key` and `pressed` | `KeyHintTests.UxmlKeyAndPressedApply` | | written, not run |
| The text meets 4.5:1 on the cap, resting and pressed, and the edge 3:1 on a card and on a bare HUD's bg, in both themes | `check.mjs`'s contrast pairs | pass | verified |
| As a `Label` it needs no focus or disabled rule | `check.mjs`'s focus check (`Label` is an unfocusable base) | pass | verified |
| The reference lists it, both classes and both attributes | `check.mjs`'s reference check | pass | verified |
| It looks like a key cap, and pressing doesn't move the prompt beside it | | | unverified |

## Behaviour transcript

`node Tools~/unity-compile.mjs HEAD` (excerpt):

```
ok   HootonHeroics.DesignSystem.Tests.Editor [editor] (20 files)
ok   HootonHeroics.DesignSystem [player] (30 files)
ok   200 .unity-* class uses checked against 319 Unity class names
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

`node Tools~/check.mjs` (last line), `node Tools~/check.test.mjs`:

```
76 .meta files ok, 32 tokens match HHTheme, 144 contrast pairs checked across 2 theme(s), 21 controls referenced, 23 types in the component reference
116/116 passed
```

## Hands-on checklist (Unity 6, two minutes)

1. Open the gallery's Key hints card: "Press [E] to open, hold [Space] to skip", E standing up
   with a thick violet-light foot, Space sunk and filled faint violet.
2. The words either side line up with the caps, and Space's cap is no taller than E's.
3. Tick Large text: the caps grow with the words.

## Unverified

Rendering and the three tests.
