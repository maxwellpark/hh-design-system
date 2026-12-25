# Acceptance: tooltips by finger, and the web page's ready marker

Node 22, Godot 4.7, and `Runtime` with the tooltip tests compiled on their own against Unity 6000.3.29f1, since the gate
needs a 6000.0 editor that was not here. EditMode tests are written but not run.

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| A finger or pen counts as a hold, a mouse does not, and a held one shows the label | `TooltipTests.AFingerOrAPenHoldsWhereAMouseHovers` | | written, not run |
| The label hides when the finger lifts or the press is cancelled | `HHTooltip.OnRelease`, `OnLeave` | | verified by reading |
| Lifting after a hold does not click a button | `HHTooltip.ShowHeld` releases the pointer the button captured | | unverified |
| A quick tap still clicks | the press is released only from `ShowHeld` | | verified by reading |
| `Runtime` and `TooltipTests` compile, and `HHWebPage` as a web player too | `dotnet build` against the assemblies of Unity 6000.3.29f1, without the UXML generators | 0 errors | verified |
| The whole package compiles with 6000.0, its generators and all its tests | `Tools~/unity-compile.sh` | | not run: no 6000.0 editor |
| Off the web, Godot's `mark_ready` does nothing | `test_web_page.gd` | pass | verified |
| In a real Godot 4.7 web export, `mark_ready` marks the page | `web-check --ready-marker` on an export that calls it, and on one that does not | exit 0, and exit 1 | verified |
| In a Unity web build, `HHWebPage.MarkReady` marks the page | | | unverified |

## Hands-on checklist (a phone, three minutes)

1. Open a web build with an `HHIconButton`. Hold a finger on it: the tooltip shows after half a second.
2. Lift: the tooltip goes and the button does not click.
3. Tap it quickly: it clicks and no tooltip shows.
4. On a desktop, hover and click the same button: as before.

## Unverified

Everything that needs a running Unity: the pointer events' order on a real touch screen, and the jslib in a web build.
