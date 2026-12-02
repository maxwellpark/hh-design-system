# Acceptance: darker button violets

Node 22 and Unity 6000.0.85f2's compiler. The owner chose these colours on 2026-12-02. Nothing has
been seen rendered, since the editor won't open a project without a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| White text meets AA on a button at rest and hovered, in both themes | `check.mjs`'s contrast pairs "Button text" and "Button text, hovered", now plain pairs | 4.77 and 5.22 | verified |
| The hold button's bar still meets 3:1 on the button | the pair "Hold button fill against the button, hovered or not" | pass | verified |
| The accepted pairs are the empty track and, new, the teal focus ring against a button's fill at 2.93:1 (owner, 2026-12-02); neither is text. On a hovered button the ring is 3.2:1, and the high-contrast theme passes both | `check.mjs`'s accepted lines and the two focus-on-button pairs | 2 of 148 | verified |
| `HHTheme`, `tokens.json` and Godot's `hh_tokens.gd` match the tokens | `check.mjs`, `check-tokens.mjs` | pass | verified |
| The planted cases for accepted pairs still fire, moved to the empty track | `check.test.mjs` | 119/119 passed | verified |
| `HHTheme` compiles with the new values | the compile gate | 20 of 20 | verified |
| The high-contrast theme is untouched (its buttons are #5225C8 and #3E1A9E) | the diff | | verified by reading |
| Buttons look right, and hover reads as a state though it's darker, not lighter | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last three lines), `node Tools~/check.test.mjs`, `node Tools~/check-tokens.mjs`:

```
accepted: Empty track of a slider, progress bar, segmented bar or scroller against a card: track on surface is 1.39:1, needs 3 (accepted by the owner 2026-12-02: the fill and handle carry the value, and lightening the track drops the fills under 3:1)
accepted: Focus ring on a button, against its fill: focus on button is 2.93:1, needs 3 (accepted by the owner 2026-12-02: the ring's outer edge is about 8:1 against the card, and the button keeps the owner's colour)
76 .meta files ok, 32 tokens match HHTheme, 148 contrast pairs checked across 2 theme(s), 21 controls referenced, 23 types in the component reference
119/119 passed
check-tokens: tokens.json and Godot match hh-tokens.uss
```

`node Tools~/unity-compile.mjs HEAD` (last line):

```
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

`bash Tools~/verify.sh` passes every step up to Godot, then stops: no Godot binary in this
container. `check-tokens.mjs` holds Godot's token copy.

## Hands-on checklist (Unity 6, one minute)

1. Open the gallery's Buttons card: Play is a deeper violet than before, its white text crisp.
2. Hover it: it darkens a little, and the change is visible.
3. Switch to high contrast: buttons are unchanged there.

## Unverified

Rendering, and how the darker hover feels.
