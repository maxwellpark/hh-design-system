# Acceptance: text caret and selection colour

Node 22 and Unity 6000.0.85f2's compiler and assemblies. Nothing has been seen rendered (no licence in
the cloud).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| Unity 6000.0's text input reads `--unity-cursor-color` and `--unity-selection-color` from its own custom style and applies them to its text element | `TextInputBaseField`1`'s static constructor; `TextInputBase`'s constructor, which adds `.unity-base-text-field__input` and registers `OnInputCustomStyleResolved` on itself; that handler, all read from the IL | read in IL | verified by reading |
| The rule sets both on `.hh-text-field`'s `.unity-base-text-field__input`, the element that reads them, and the class exists | `hh-components.uss`; the gate's class check | 254 uses ok | verified |
| The caret meets 3:1 and selected text 4.5:1 on the input, in all three themes | two new pairs in `check.mjs` | 234 pairs | verified |
| Unity resolves `var(--hh-*)` in these two custom properties, and drops one that doesn't resolve, keeping its own colour | `StylePropertyReader.LoadProperties` resolves `var()` for every property, custom ones included; `ComputedStyle.ApplyCustomStyleProperty` stores the resolved value that `CustomStyleAccess.TryGetValue` reads; read from the IL | read in IL | verified by reading |
| The caret and selection read on the light theme's input | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last line):

```
78 .meta files ok, 33 tokens match HHTheme, 234 contrast pairs checked across 3 theme(s), 21 controls referenced, 23 types in the component reference
```

## Hands-on checklist (Unity 6, two minutes)

1. In the gallery, pick each theme and click into Name: the caret is the text colour.
2. Select some of the name: the selection is a faint violet and the text stays readable.

## Unverified

Everything rendered.
