# Acceptance: foldout

Node 22 and Unity 6000.0.85f2's compiler. EditMode tests are written but not run, since batch mode
needs a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| `HHFoldout`, its tests and the gallery compile, editor and player | the compile gate | 20 of 20 | verified |
| It carries `.hh-foldout`, and its header is its own child toggle, focusable, which focusing the foldout reaches | `FoldoutTests.FoldoutCarriesItsClassAndItsHeaderTakesFocus` | | written, not run |
| Children go in the content, which `value` shows and hides | `FoldoutTests.ChildrenGoInTheContentWhichClosesWithTheValue` | | written, not run |
| UXML sets `text`, `value` and children | `FoldoutTests.UxmlTextValueAndChildrenApply` | | written, not run |
| A `:focus` rule on the header and a single-compound `:disabled` rule exist, and the gallery builds one disabled | `check.mjs`'s focus and disabled checks, with `Foldout` now a focusable base | pass | verified |
| The header text meets 4.5:1 and the arrow and focus ring 3:1 on a card, in both themes | `check.mjs`'s contrast pairs | pass | verified |
| Every `.unity-foldout__*` class it styles exists in Unity 6000.0 | the gate's class check | pass | verified |
| The reference lists it, its class and its inherited attributes | `check.mjs`'s reference check | pass | verified |
| The gallery page holds a disabled foldout | `GalleryTests.ThePageHoldsEveryFocusableControlDisabled` | | written, not run |
| The tint makes Unity's arrow image violet-light (it multiplies, so a grey image would dim it), and the arrow turns when it opens | | | unverified |
| It looks like a settings section in Unity | | | unverified |

## Behaviour transcript

`node Tools~/unity-compile.mjs HEAD` (excerpt):

```
ok   HootonHeroics.DesignSystem.Tests.Editor [editor] (19 files)
ok   HootonHeroics.DesignSystem [player] (29 files)
ok   200 .unity-* class uses checked against 319 Unity class names
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

`node Tools~/check.mjs` (last line), `node Tools~/check.test.mjs`:

```
74 .meta files ok, 32 tokens match HHTheme, 132 contrast pairs checked across 2 theme(s), 20 controls referenced, 22 types in the component reference
116/116 passed
```

## Hands-on checklist (Unity 6, two minutes)

1. Open the gallery: under Form controls, Advanced shows a bold header with a violet arrow, closed.
2. Click it: Vsync and Field of view appear, indented under it. Hover the header: the arrow turns
   white.
3. Tab to it: the header gets the focus ring. Space or Enter opens and closes it.
4. In the Disabled card, "Locked section" is faded and doesn't open.

## Unverified

Rendering, the arrow's tint and turn in both Editor skins, keyboard and pad input, the three tests
and the gallery assertion.
