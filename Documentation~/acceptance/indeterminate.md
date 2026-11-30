# Acceptance: indeterminate

Node 22 and Unity 6000.0.85f2's compiler. EditMode tests are written but not run, since batch mode
needs a licence (Blocked on owner).

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| `HHProgressBar` with its band, the tests and the gallery compile, editor and player | the compile gate | ok | verified |
| The band enters from the left and leaves on the right, wrapping round | `ProgressVariantTests.TheBandEntersFromTheLeftAndLeavesOnTheRight` | | written, not run |
| `indeterminate` sets its class, and only then does the band move, a cycle every 1.4 seconds | `ProgressVariantTests.IndeterminateSwapsTheFillForTheBandAndMovesIt` | | written, not run |
| Under `.hh-reduced-motion` on an ancestor the band holds in the middle | `ProgressVariantTests.ReducedMotionHoldsTheBandInTheMiddle` | | written, not run |
| One scheduled item moves it, paused when not indeterminate or detached, so nothing allocates per frame | `UpdateTicker`, `Tick`, `InReducedMotion` (a parent walk) | | verified by reading |
| The band in each tone meets 3:1 on the track | the existing fill pairs, since the band uses the fill's colours | pass | verified |
| The reference names `indeterminate`, `.hh-progress-bar--indeterminate`, `.hh-progress-bar__band-host` and `.hh-progress-bar__band`, and every `.unity-*` class exists | `check.mjs`; the gate's class check | pass | verified |
| The band clips inside its own host, which holds nothing else, so the title above the track isn't cut off | `ProgressVariantTests.IndeterminateSwapsTheFillForTheBandAndMovesIt`; the USS has no `overflow` on the track | | written, not run |
| It looks like a loading band in Unity | | | unverified |

## Behaviour transcript

`node Tools~/unity-compile.mjs HEAD` (excerpt):

```
ok   HootonHeroics.DesignSystem [editor] (28 files)
ok   HootonHeroics.DesignSystem.Editor [editor] (2 files)
ok   HootonHeroics.DesignSystem.Tests.Editor [editor] (18 files)
ok   HootonHeroics.DesignSystem [player] (28 files)
ok   187 .unity-* class uses checked against 319 Unity class names
ok   HEAD compiles: 20 assembly builds with the compiler and generators of Unity 6000.0.85f2
```

`node Tools~/check.mjs` (last line):

```
72 .meta files ok, 32 tokens match HHTheme, 126 contrast pairs checked across 2 theme(s), 19 controls referenced, 21 types in the component reference
```

## Hands-on checklist (Unity 6, two minutes)

1. Open the gallery's Progress card: "Connecting" shows a violet band sliding left to right over
   and over.
2. Tick Reduce motion: the band stops in the middle. Untick it: it slides again.
3. Every bar's title, "Connecting" and the value bars, still shows in full above its track.

## Unverified

Rendering and the three tests.
