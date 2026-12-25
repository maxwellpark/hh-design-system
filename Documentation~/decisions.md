# Decisions

- Default 2026-12-25 [needs-review]: on a touch screen a tooltip shows after the finger has rested for the same 500ms, and
  the lift does not click. Why: a finger cannot hover, and one that is reading a delete button should not press it. To
  change: `HHTooltip.ShowHeld`. On an `HHHoldButton` the hold would be let go, so don't give one a tooltip.
- Default 2026-11-26 [reviewed 2026-12-02]: Unity 6 (6000.0) is the minimum. Why: `[UxmlElement]` replaced
  `UxmlFactory`, which Unity 6 deprecates. To change: keep
  both registration styles behind `#if UNITY_6000_0_OR_NEWER` and set `"unity"` back.
- Default 2026-11-26 [reviewed 2026-12-02]: acceptance packs and this file live in `Documentation~/`,
  not `docs/`. Why: Unity imports every top-level folder of a package without a `~`, so `docs/`
  would need `.meta` files or warn in every project that installs it. To change: move them and
  add the `.meta` files.
- Default 2026-11-26 [reviewed 2026-12-02]: `GOAL.md` and `BACKLOG.md` sit at the root with `.meta`
  files, so the backlog tooling finds them. Why: same import rule. To change: move them under
  `Documentation~/` and point the tooling there.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHTheme` mirrors the tokens and `Tools~/check.mjs` fails on
  drift. Why: reading USS variables from C# needs an element on a panel with its styles resolved,
  which a ScriptableObject used outside UI Toolkit doesn't have. To change: the backlog item for reading tokens at runtime.
- Default 2026-11-26 [reviewed 2026-12-02]: the progress fill is teal and the focus ring is a 2px teal
  border, transparent when unfocused. Why: teal is the palette's accent, and an always-present
  border means focus doesn't shift layout. To change: the `--hh-color-focus` token and
  `.hh-progress-bar .unity-progress-bar__progress`.
- Default 2026-11-26 [reviewed 2026-12-02]: the package checks run by hand (`node Tools~/check.mjs`). Why:
  GitHub Actions is off on these repos. To change: add a workflow once Actions is on.
- Default 2026-11-26 [reviewed 2026-12-02]: tracks use a new `--hh-color-track` (#2E3166), and text
  fields and dropdowns use `bg` with a `violet-light` border. Why: tracks in `surface` vanished on
  a card, and a control's edge needs 3:1 against the card (a `track` border was 1.4:1). To change:
  the token and the input rules in `hh-components.uss`.
- Default 2026-11-26 [reviewed 2026-12-02]: form-control selectors add `.unity-base-field` and `:enabled`.
  Why: Unity's default theme reaches its parts through longer selectors, which would otherwise win.
  To change: drop the extra class once UI Builder shows the plain `.hh-*` rules applying.
- Default 2026-11-26 [reviewed 2026-12-02]: the progress title sits above the bar. Why: white on the teal
  fill is 1.6:1 and dark text fails on the track, so no single colour reads on both. To change:
  `.hh-progress-bar .unity-progress-bar__title-container` and its padding.
- Default 2026-11-26 [reviewed 2026-12-02]: the ghost hover tint is 22%, not 28%. Why: 28% put its text at
  4.4:1. To change: `--hh-color-violet-ghost-hover` and `HHTheme.violetGhostHover`.
- Default 2026-11-26 [reviewed 2026-12-02]: the 0.1 button colours are accepted exceptions in the
  contrast check rather than changed. Why: they are the brand palette, so changing them was the
  owner's call, decided 2026-12-02 (see the Owner entries below). To change: drop the two
  `accepted` entries, which Ready item 1 does.
- Default 2026-11-26 [reviewed 2026-12-02]: motion tokens only, no font tokens beyond sizes. Why: USS has
  no `font-weight`, and whether a `var()` can carry `-unity-font-style` keywords is unverified.
  To change: add `--hh-font-style-*` tokens once a capture shows the keyword resolving.
- Default 2026-11-26 [reviewed 2026-12-02]: 0.12s for state changes, 0.2s for the progress fill, ease-out.
  Why: quick enough not to lag input, slow enough to read as motion. To change: the three tokens.
- Default 2026-11-26 [reviewed 2026-12-02]: the compile gate calls Unity's bundled `csc` with its UI
  Toolkit source generators, not the editor. Why: in a cloud session the editor exits 198 without
  a licence before importing anything, while its compiler needs none. To change: once batch mode is
  licensed, open a throwaway project instead, which also imports USS and UXML.
- Default 2026-11-26 [reviewed 2026-12-02]: warnings are errors in the gate. Why: deprecated Unity APIs
  only warn, and the move off `UxmlFactory` showed they matter. To change: drop `-warnaserror`.
- Default 2026-11-26 [reviewed 2026-12-02]: the gate compiles against 6000.0.85f2, the package's minimum
  line. Why: an API added after 6000.0 should fail here before a game on 6000.0 meets it. To
  change: `HH_UNITY_EDITOR`.
- Default 2026-11-26 [reviewed 2026-12-02]: the gate builds Unity's test runner from the editor's bundled
  test-framework source each run, rather than skipping test assemblies' runner references. Why: a
  test using `[UnityTest]` or `IPrebuildSetup` should compile here exactly when it would in Unity.
  To change: drop the two `addAssembly` calls for the runner, at the cost of that coverage.
- Default 2026-11-26 [reviewed 2026-12-02]: badges use dark (`bg`) text on every tone, and violet badges
  use `violet-light`. Why: white is 1.6 to 2.7:1 on the tones, dark is 6.4:1 or more. To change:
  the `.hh-badge` rules.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHIconButton` sets its icon as the element's tinted
  background, not through `Button.iconImage`. Why: one tint rule colours any icon, and it works the
  same in UXML through the `icon` attribute. To change: `HHIconButton.Icon`.
- Default 2026-11-26 [reviewed 2026-12-02]: violet fills use `violet-light`. Why: plain violet is 2.7:1 on
  the track, under the 3:1 a fill needs. To change: the `--violet` rules.
- Default 2026-11-26 [reviewed 2026-12-02]: empty segments are `track` on the card, 1.4:1, so a bar's
  length reads from the gaps rather than the empty segments' edges. Why: filled segments, which
  carry the value, are 4.1:1 or more against empty ones. To change: give empty segments a
  `violet-light` border, which the contrast check would then hold to 3:1.
- Default 2026-11-26 [reviewed 2026-12-02]: a badge sits beside a control by the game's own layout,
  or, since 2026-12-02 (owner), over a control's top-right corner with `corner`
  (`.hh-badge--corner`: absolute, 6px out, a dot 2px). Why: a Label inside a Button overlaps the
  button's text, which isn't a layout child, so the corner badge leaves the layout. To change: the
  `.hh-badge--corner` rules.
- Default 2026-11-26 [reviewed 2026-12-02]: toast tones show as a 4px left edge on a `surface` card, not
  a filled background. Why: text stays white on `surface` (15:1) for every tone, and each edge is
  5.7:1 or more against the card. To change: the `.hh-toast--*` rules.
- Default 2026-11-26 [reviewed 2026-12-02]: four toasts show at most, each for 4 seconds. Why: enough to
  read a short line without covering the game. To change: `MaxVisible` and `DefaultSeconds`.
- Default 2026-11-26 [reviewed 2026-12-02]: the toast stack is at most 80% of its parent's height and clips
  beyond that. Why: a high `max-visible` shouldn't push cards off-screen. To change: `.hh-toast-stack`.
- Default 2026-11-26 [reviewed 2026-12-02]: the scrim is `bg` at 72%. Why: dark enough to set the card
  apart from a busy game scene behind it. To change: `--hh-color-scrim` and its mirrors.
- Default 2026-11-26 [reviewed 2026-12-02]: Escape closes a dialog on its `KeyDownEvent`, and on
  Unity's `NavigationCancelEvent` for the same press. Since 2026-12-02 (owner), whichever reaches a
  dialog first closes it and the other is used up in that frame (within 0.1s, since an editor
  window's frame may not advance between presses), so with two dialogs open one
  press closes only the top one, though closing it moves focus into the one beneath. Why: a press
  is one request. A cancel that lands outside every dialog (focus returned to, say, a pause menu)
  isn't caught, so the pause menu would also see it. To change: `HHDialog.HandleCancelOnce`.
- Default 2026-11-26 [reviewed 2026-12-02]: stylesheets are checked by a small parser in `check.mjs`, with
  the property list taken from strings in Unity 6000.0's `UnityEngine.UIElementsModule.dll`, plus
  `top` and `all`, which aren't among them. Why: the
  compile gate can't import USS without a licence, and a merge once dropped a brace that only a
  reviewer caught. To change: once batch mode is licensed, let the editor's importer judge instead.
  To refresh the list: `strings -e l UnityEngine.UIElementsModule.dll`, keep the property families.
- Default 2026-11-26 [reviewed 2026-12-02]: tooltips draw as the last child of the target's document (its
  ancestor just under the panel root), 4px below the target's left edge, after 500ms. Why: the
  document carries the HH stylesheets when they're added per document rather than as a theme, and
  below-left reads naturally under buttons. To change: `HHTooltip.Place` and `DefaultDelayMs`. Since 2026-12-02 it
  flips above near the document's bottom edge and shifts left near its right edge (Ready item, owner).
- Default 2026-11-26 [reviewed 2026-12-02]: a selected list row has a 3px violet-light left edge as well
  as its tint. Why: the tint alone is 1.3:1 against the card; the edge is 6.2:1. To change: the
  `.unity-collection-view__item--selected` rule under `.hh-list-view`.
- Default 2026-11-26 [reviewed 2026-12-02]: scrollers lose their arrow buttons and thin to 8px. Why: games
  scroll by wheel, drag or gamepad, and the arrows read as editor chrome. To change: the
  `.unity-scroller__low-button` and `__high-button` rules.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHTabs` styles Unity's own `TabView` and `Tab` rather than
  building tabs. Why: `TabView` already handles selection, reordering and closing; the class names
  and the `:checked` state were read from 6000.0's IL (`Tab.SetActive` sets pseudo-state 8). To
  change: a custom control, if `TabView`'s structure ever gets in the way.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHTabs` makes each tab header focusable and selects its tab on
  submit, Enter or Space. Why: Unity 6000.0's headers aren't focusable, so a menu built on them was
  mouse-only. To change: `HHTabs.Wire`.
- Default 2026-11-26 [reviewed 2026-12-02]: dropdown list rules live in their own `hh-dropdown-menu.uss`,
  imported only by `hh-theme.tss`, and style every dropdown list on the panel. Why: Unity opens the
  list at the panel root, outside any document, and `DropdownField` offers no public way to tag the
  list it opens. To change: a custom dropdown that builds its own `GenericDropdownMenu`.
- Default 2026-11-26 [reviewed 2026-12-02]: Unity's class names are read from the static constructors of
  `UnityEngine.UIElementsModule.dll` with Mono.Cecil, folding `ldstr`, `ldsfld` and `String.Concat`,
  rather than kept as a hand list. Why: they follow the editor version the gate runs, and a
  misspelt Unity part name otherwise styles nothing, silently. To change: `Tools~/unity-classes.cs`.
- Default 2026-11-26 [reviewed 2026-12-02]: buttons have their own colour tokens. Why: `violet-light` was both
  the hover background under white text and accent text on dark cards, and no value serves both, so
  no theme could pass contrast for both. To change: point the `.hh-button` rules back at `violet` and `violet-light`.
- Default 2026-11-26 [reviewed 2026-12-02]: runtime token reading is a new `HHTokens`; whether to drop
  `HHTheme`'s mirror, as the item first asked, was decided 2026-12-02: it stays. Why: `HHTheme` serves
  code with no styled element to read from (sprites, materials). To change: the owner's call.
- Default 2026-11-26 [reviewed 2026-12-02]: the high-contrast palette is black (`bg`) and near-black (`surface`)
  with white text, a light violet accent, a yellow focus ring (`#FFE14D`) and darker buttons
  (`#5225C8`, hover `#3E1A9E`). Why: every pair then passes AA without exceptions, and yellow focus
  stands out from every accent. To change: `hh-tokens-high-contrast.uss`, which the check holds to AA.
- Default 2026-11-26 [reviewed 2026-12-02]: a theme other than the default may hold no accepted contrast
  exceptions. Why: accepted exceptions are owner decisions about the brand palette; a new theme has
  no such history. To change: let `accepted` entries name the themes they cover.
- Default 2026-11-26 [reviewed 2026-12-02]: cards and dialog panels draw a 1px `--hh-color-card-edge`, equal
  to `surface` in the default theme (invisible) and light in high contrast. Why: black page against a
  near-black card is 1.05:1, so cards vanish without an edge. No contrast pair holds the edge, since
  the default theme deliberately has none. To change: the token's value per theme.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHThemes` changes the PanelSettings asset it's given rather than
  copying it. Why: a game usually wants every panel on that asset to switch together. To change:
  pass a runtime copy, as the sample does, to keep the asset untouched.
- Default 2026-11-26 [reviewed 2026-12-02]: the gallery previews a theme by swapping its token file on the
  page, not by changing a PanelSettings theme. Why: an editor window has no PanelSettings, and the
  tokens are the only thing that differs between themes. To change: `HHGallery.Style`.
- Default 2026-11-26 [reviewed 2026-12-02]: an open `HHDialog` pulls stray focus back on the next scheduler
  tick, rather than cancelling the move. Why: `FocusOutEvent` fires mid-switch, and cancelling
  navigation wouldn't catch a pointer, code or a cleared focus. For that one tick, focus sits on the
  element behind, so a key pressed in that tick reaches it. Of two open dialogs, only the one on
  top (later in the tree, as `Open` brings it to the front) traps; the one beneath never pulls. A dialog with no focusable stops doesn't trap. The dialog
  itself takes focus (outside the tab order) when its scrim is clicked, so a click doesn't clear
  focus; a window losing focus does clear it, and the dialog then refocuses its first stop. To change:
  `HHDialog.OnFocusOut` and `RefocusTarget`.
- Default 2026-11-26 [reviewed 2026-12-02]: accessibility settings are classes that override tokens
  (`.hh-reduced-motion`, `.hh-large-text`), not more themes. Why: they combine with any theme, and
  themes would multiply (default, high contrast, each with and without). Large text is 1.25 times
  `hh-tokens.uss`'s sizes in fixed pixels, so a theme with its own sizes is overridden, and a
  dropdown's open menu, drawn outside the document, keeps the theme's sizes. To change: the two
  rules at the end of `hh-components.uss`, which `check.mjs` holds to the tokens.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHSlider`'s value text defaults to Percent, drawn from a
  101-entry table so dragging allocates nothing; Number formats a new string each time the value
  changes, which a drag does every frame. Why: most settings sliders run 0 to 1, where a
  percentage reads best. To change: `HHSlider.ValueFormat`'s default, or cache Number text.
- Default 2026-11-26 [reviewed 2026-12-02]: the switch is 40 by 22px with a 14px knob, in fixed pixels, and
  its knob is a child added in C# because USS has no pseudo-elements. Why: a size that reads as a
  switch beside 14px text; large text leaves it as it is. To change: the `.hh-toggle--switch` rules.
- Default 2026-11-26 [reviewed 2026-12-02]: a focused `HHStepper` takes left and right to step, so they don't
  move focus out of it, and its arrows don't take focus. Why: on a gamepad the d-pad is the natural
  way to change it, and three tab stops for one setting is too many. To change:
  `HHStepper.OnNavigationMove` and the buttons' `focusable`.
- Fact 2026-11-26: a scroll view's scrollers take focus in Unity 6000.0. `Scroller` builds a
  `ScrollerSlider`, which is a plain `Slider`; `BaseField` makes its input focusable (at the default tab index 0) and itself a composite root that delegates focus,
  and nothing in `Scroller`, `ScrollerSlider`, `ScrollView` or the slider classes turns that off (read
  in `UnityEngine.UIElementsModule.dll`'s IL). So `.hh-scroll-view` and `.hh-list-view` colour a
  focused scroller's handle, and the focus check treats `ScrollView` as focusable.
- Default 2026-11-26 [reviewed 2026-12-02]: a control inside a disabled tab view, list, scroll view
  or foldout fades once, to 0.4, like any disabled control. Unity marks every descendant disabled,
  so each would fade itself again, to about 0.16; since 2026-12-02 (owner) an `opacity: 1` rule
  for every fading control under every container's `:disabled` stops that, and `check.mjs` holds
  the list. To change: that rule in `hh-components.uss` and `fadeContainers` in `check.mjs`.
- Default 2026-11-26 [reviewed 2026-12-02]: `HHHoldButton` holds for one second by default, has no Clickable so
  `clicked` never fires (listen to `Confirmed`), and a gamepad's submit does nothing, since Unity sends
  submit as a single event with no release. Why: a second is
  long enough to be deliberate and short enough not to annoy; a pad hold would need the game's own
  input binding. To change: `HoldSeconds`, or call `Begin` and `Release` from the game's own input binding.
- Default 2026-11-30 [reviewed 2026-12-02]: `Foldout` joins `check.mjs`'s focusable bases, its focus rule on
  the header toggle, the foldout's own child, since Foldout hands focus to it (`delegatesFocus`); the
  arrow is tinted rather than redrawn, and the content is indented by `--hh-space-6`. Why: the header
  is the one tab stop a foldout has, and Unity's arrow image is expected to turn when it opens
  (unverified until it runs). To change:
  the `.hh-foldout` rules in `hh-components.uss`.
- Default 2026-11-30 [reviewed 2026-12-02]: a pressed `HHKeyHint` sinks onto its foot and fills violet-ghost
  under a violet edge, not solid violet. Why: white on solid violet is about 4:1, under the 4.5 its
  bold 12px text needs. The cap has no fixed height, so large text grows it. To change: the
  `.hh-key-hint` rules in `hh-components.uss` and their pairs in `Tools~/contrast.json`.
- Default 2026-11-30 [reviewed 2026-12-02]: in the Pause menu sample, cancel during a Hold to quit hold
  only lets go of the hold; it neither resumes nor quits, and Resume lets go of any hold. Handled in
  the sample, since `HHHoldButton` doesn't take cancel. Why: one press shouldn't both stop a
  deliberate act and close the menu, and a hold started through `Begin()` mustn't finish inside a
  hidden menu. To change: `PauseMenu.BuildMenu`'s cancel handler and `Resume`.

Owner decisions, 2026-12-02. Every default above was reviewed: the look-and-feel ones one by one,
the tooling and layout ones accepted as they stand. Four were kept with a follow-up in BACKLOG.md:
tooltips flip near a panel edge (done 2026-12-02), a control under a disabled container fades once, badges gain a
corner class (done 2026-12-02), and stacked dialogs ignore the cancel of an Escape already handled (done 2026-12-02).

- Owner 2026-12-02: buttons move to darker violets, `button` #754EE6 (4.8:1 with white text) and
  `button-hover` #6E4AD9 (5.2:1), replacing the two accepted exceptions. The hover fill is 2.9:1
  against a card, so the button's text, not its edge, marks it.
- Owner 2026-12-02: a light theme gets drafted as `hh-tokens-light.uss`, held to AA by the contrast
  check, and its palette is approved or adjusted by the owner in its PR.
- Owner 2026-12-02: GOAL.md is confirmed as written.
- Owner 2026-12-02: `HHTheme`'s mirror stays, for code with no styled element (sprites, materials).
- Owner 2026-12-02: everything here stays MIT. A Pro pack, if one comes, is a separate package
  of new work.
- Owner 2026-12-02: an OpenUPM listing follows the `v0.2.0` tag; the Asset Store waits.
- Owner 2026-12-02: EditMode tests and a clean import run on the owner's machine through
  unity-packages' `unity-verify`, as the other Unity repos do; cloud sessions keep the compile
  gate. No automation licence for now.
- Owner 2026-12-02: the splash's faint square is fixed by a transparent cut-out of the mark, which
  the owner supplies.
- Owner 2026-12-02: the empty track stays an accepted exception, 1.39:1 against a card. The fill
  and a slider's handle carry the value and are 4.1:1 or more against the track; the empty part
  is background, and lightening it would drop the fills under 3:1.
- Owner 2026-12-02: the teal focus ring on a filled button is accepted at 2.93:1 against the
  button's fill. Its outer edge is about 8:1 against the card, so the ring stands out, and the
  button keeps the owner's colour; on a hovered button it is 3.2:1. Both are pairs the check holds.
- Owner 2026-12-02: the light theme's palette, drafted and then approved by the owner. Text is
  #16172B on a #F2F2F8 page and white cards. Buttons are violet (#7048DE, hover #7C58E8, lighter on
  hover so the focus ring keeps 3:1 against both) under white `on-button` text, and focus is a deep
  navy (#081428). The tones darken (teal #074038, pink #780C36, peach #5A3000) and the track is
  #8A8AAE: hovered rows put text on the track, so it stays light, and each tone must stand 3:1
  against it and against the white card, which leaves only deep tones. Violet-light, the accent for
  text and edges, becomes a deep violet (#3B1E9C). Why: every pair then passes AA with no
  exceptions. To change: `hh-tokens-light.uss`, which the check holds to AA.
- Owner 2026-12-02: buttons draw their text and hold bar in their own token, `--hh-color-on-button`,
  so a theme can put white text on a violet button while its body text is dark. It equals `text` in
  the default and high-contrast themes, so they look as before. Badges keep `bg` on the tones: an
  on-tone token wouldn't lighten the light theme's tones, since the track, not the badges, holds
  them deep.
- Default 2026-12-02 [needs-review]: a text field's caret is `text` and its selection
  `violet-ghost-hover`, set through `--unity-cursor-color` and `--unity-selection-color` on the
  input, the two custom properties Unity 6000.0's `TextInputBase` reads. Set in every theme rather
  than after checking the default's colours in Unity, since a token always reads on the theme's
  own input; if Unity can't resolve the `var()` there, it keeps its own colours. Why: the light
  theme's pale input would otherwise rely on Unity's dark-skin caret. To change: the rule above the
  placeholder rule in `hh-components.uss`.
- Default 2026-12-02 [needs-review]: the design system's MCP server (owner's item) has five tools,
  `list_controls`, `get_control`, `get_tokens`, `check_contrast` and `check_uxml`, all read-only.
  It reads only the package it sits in, found from its own location, never writes, spawns a process
  or opens the network, takes no path, checks names against the reference and token lists, and
  caps input at 200 characters (20,000 for UXML). It has no dependencies, speaks newline-delimited
  JSON-RPC 2.0 and answers protocol versions 2024-11-05, 2025-03-26 and 2025-06-18. Why: an agent
  needs the real controls, tokens and checks, and a server that can only read can be registered
  anywhere. To change: `Tools~/mcp/server.mjs` and its tests.
