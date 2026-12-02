# Acceptance: one fade under a disabled container

Node 22 and Unity 6000.0.85f2's compiler. Nothing has been seen rendered (no licence in the cloud).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| Each of the 13 controls with a `:disabled` fade keeps opacity 1 inside each of the four containers' `:disabled`, so it fades once, with the container | the new rule in `hh-components.uss`; `check.mjs` | pass | verified |
| The rule outranks each control's own fade: three classes and a pseudo-class against at most two classes and one | the selectors | | verified by reading |
| A control left out of the rule, a new fading control, or a fade written across two compounds (which the check couldn't see) fails the check | planted cases "a control left out of the single-fade rule fails" and "a new fading control must join the single-fade rule" | pass | verified |
| A control disabled itself, outside a disabled container, still fades to 0.4 | the rule needs the container's `:disabled` | | verified by reading |
| Every `.unity-*` class used exists in Unity 6000.0, and it compiles | the compile gate | 20 of 20 | verified |
| A disabled tab's controls read at 0.4, not 0.16 | | | unverified |

## Behaviour transcript

`node Tools~/check.test.mjs` (last line) and the gate's class check:

```
123/123 passed
ok   252 .unity-* class uses checked against 319 Unity class names
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, one minute)

1. In the gallery's Disabled card, the locked tabs, list, scroll view and foldout look as faded as
   the locked fields beside them, not fainter.

## Unverified

Rendering.
