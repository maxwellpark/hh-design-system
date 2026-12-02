# Acceptance: light theme draft

Node 22 and Unity 6000.0.85f2's compiler. The owner asked for a draft on 2026-12-02 and approves or
adjusts the palette in its PR. Nothing has been seen rendered, since the editor won't open a project
without a licence (Blocked on owner).

## The palette

| Token | Default | Light | Note |
|---|---|---|---|
| bg | #0E0F20 | #F2F2F8 | the page |
| surface | #191B38 | #FFFFFF | cards |
| card-edge | #191B38 | #D3D3E3 | a white card needs an edge on the pale page |
| track | #2E3166 | #8A8AAE | 3.3:1 on a card, and 3:1 or more under every fill |
| violet | #8257FF | #8B66F0 | fills: checked toggle, key cap edge |
| violet-light | #A78BFA | #3B1E9C | the accent for text, icons and edges, so it turns deep |
| violet-ghost | 14% violet | 12% violet | ghost buttons |
| violet-ghost-hover | 22% violet | 20% violet | |
| button | #754EE6 | #7048DE | violet under white text |
| button-hover | #6E4AD9 | #7C58E8 | lighter on hover, so the focus ring keeps 3:1 |
| on-button (new) | #F3F3FB | #FFFFFF | button text and the hold bar |
| teal | #45D6C4 | #074038 | deep, so the page colour reads on it in badges |
| pink | #FF5C8A | #780C36 | |
| peach | #FFB25C | #5A3000 | |
| text | #F3F3FB | #16172B | |
| text-dim | 62% text | 72% text | |
| focus | #45D6C4 | #081428 | a deep navy, 3:1 or more against both button fills |
| scrim | 72% bg | 45% text | |

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| Every one of the 76 pairs passes AA in the light theme, with no accepted exceptions, including two new ones for a hovered dropdown row | `check.mjs`, now over three themes | 228 pairs | verified |
| The light theme has exactly the default's tokens, and a theme sheet imports it | `check.mjs`'s theme checks | pass | verified |
| A light pair below its minimum fails | the planted case "a light theme pair below AA fails" | pass | verified |
| The gallery's picker lists it with no code change | `HHGallery.TokenFiles` finds every `hh-tokens*.uss` | | verified by reading |
| The samples, README and guides name it | the diff | | verified |
| Buttons use `on-button`, which equals `text` in the dark and high-contrast themes, so neither changes | the token files; `check.mjs` (33 tokens match `HHTheme`); `check-tokens.mjs` | pass | verified |
| Toasts draw the card edge, so one over the light page is outlined (the default theme's edge equals its surface, so nothing changes there) | `.hh-toast` in `hh-components.uss` | | verified by reading |
| It compiles, editor and player | the compile gate | 20 of 20 | verified |
| The palette suits the brand | the owner, from an HTML mock-up in the token colours | approved 2026-12-02 | verified |
| It renders as the mock-up suggests | | | unverified |

The tightest pairs, all 3:1 minimums:

```
ok    3.22 < 3 focus on button: Focus ring on a button, against its fill
ok    3.32 < 3 pink on track: Pink progress fill or segment against the track
ok    3.32 < 3 track on surface: Empty track of a slider, progress bar, segmented bar or scroller against a card
```

## Behaviour transcript

`node Tools~/check.mjs` (last line), `node Tools~/check.test.mjs`, `node Tools~/unity-compile.mjs HEAD` (last line):

```
78 .meta files ok, 33 tokens match HHTheme, 228 contrast pairs checked across 3 theme(s), 21 controls referenced, 23 types in the component reference
120/120 passed
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, five minutes)

1. Open the gallery and pick `hh-tokens-light.uss` in its theme picker: every card is white on a
   pale page, with dark text.
2. Look at the Buttons card: Play is violet with white text; hover lightens it a little.
3. Look at Badges and Progress: the tones are deep teal, pink and brown, and each fill stands out
   from its track.
4. Type in a text field and select some of it: the caret and the selection show on the pale input.
5. Show a toast over the page: it has a faint outline as well as its coloured left bar.
6. Run the Basic UI sample with the three theme sheets in `themes`: the Theme button cycles
   dark, high contrast and light.

## Unverified

Rendering, and the default theme's caret and selection colours on the light inputs (Ready item 5).
