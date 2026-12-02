# Acceptance: tooltip edge flipping

Node 22 and Unity 6000.0.85f2's compiler. EditMode tests are written but not run (no licence in the
cloud; they run on the owner's machine through unity-verify).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| With room, the label goes below the target's left edge, 4px down | `TooltipTests.PlacementGoesBelowLeftWhenThereIsRoom` | | written, not run |
| Near the bottom it goes above; near the right it shifts left; in the corner, both | `TooltipTests.PlacementFlipsAboveAtTheBottomAndShiftsLeftAtTheRight` | | written, not run |
| With no room above it stays below, it never passes the left edge, and an area not laid out leaves it below-left | `TooltipTests.PlacementStaysBelowWithNoRoomAboveAndNeverPastTheLeftEdge` | | written, not run |
| `Show` places it with its size when it has one; a label never laid out waits hidden for its first layout, and a second `Show` while shown only repositions it, so there's no unplaced or flickering frame | `HHTooltip.Show` and `Reposition` | | verified by reading |
| It compiles, editor and player, with the tests | the compile gate | 20 of 20 | verified |
| A tooltip on a control at the bottom right of a screen shows fully | | | unverified |

## Behaviour transcript

`node Tools~/check.mjs` (last line), `node Tools~/unity-compile.mjs HEAD` (last line):

```
78 .meta files ok, 33 tokens match HHTheme, 228 contrast pairs checked across 3 theme(s), 21 controls referenced, 23 types in the component reference
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

## Hands-on checklist (Unity 6, two minutes)

1. In the gallery, hover an icon button near the bottom of the window: its tooltip shows above it.
2. Narrow the window so an icon button sits at the right edge: its tooltip ends at the edge.
3. A tooltip mid-window still shows below-left, as before.

## Unverified

Rendering, and the hidden first frame in a live panel.
