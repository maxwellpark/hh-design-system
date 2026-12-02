# Backlog

Goal: GOAL.md. Decisions: `Documentation~/decisions.md`. Acceptance packs: `Documentation~/acceptance/`.

## Ready

Each item names its check. Unity items go through `Tools~/unity-compile.sh`, which compiles every
asmdef with Unity 6000.0.85f2's own compiler and source generators; it doesn't import USS or UXML,
since the editor won't open a project without a licence. "Tests written" items are also held by `check.mjs`'s reference check,
which fails on a control with no EditMode test.

1. Text caret and selection colour from the tokens: check in Unity 6 whether the default theme's
   caret and selection colours read on the light theme's inputs; if not, set `--unity-cursor-color`
   and `--unity-selection-color` on `.hh-text-field`'s input from the tokens (names checked against
   6000.0). Check: the gate's class check, and a capture in the light theme.

2. An MCP server for the design system, so an agent building a game's UI uses the real controls
   and tokens rather than guessing: `Tools~/mcp/server.mjs`, read-only, over stdio, on Node 22 with
   no npm dependencies like the other tools. It reads the package's own files each call, so it
   can't drift.
   - Tools, each declared with an `inputSchema` and `readOnlyHint`:
     - `list_controls` and `get_control`: a control's UXML, classes, attributes, states and tokens,
       from `Documentation~/components.md`.
     - `get_tokens`: every token's value in each theme, from `hh-tokens*.uss`.
     - `check_contrast`: two colours or tokens, with a theme and a minimum, by `check.mjs`'s own
       maths, translucent colours and `over` included.
     - `check_uxml`: a snippet held to the reference's attribute lists plus the Unity base and
       common tables, as `check.mjs` holds the guides'.
   - Refactor first, with no feature change: the parsing and maths move into a shared module that
     takes the package root, returns data and problems instead of exiting, and leaves `check.mjs`'s
     git and `.meta` checks behind. `check.mjs`'s output and exit codes stay byte for byte, and
     `check.test.mjs` passes unchanged before any server code.
   - Protocol: newline-delimited JSON-RPC 2.0 on stdout, logs on stderr only.
     - `initialize` answers with a supported `protocolVersion` (2024-11-05, 2025-03-26, 2025-06-18),
       `capabilities.tools` and `serverInfo` (version from `package.json`).
     - Notifications get no reply, and `ping` returns `{}`.
     - Bad tool input is a result with `isError: true`. JSON-RPC errors are for protocol faults only
       (-32700, -32600, -32601, -32602), echoing the request's `id`.
   - Safety: it reads only inside the package root, found from its own location; it never writes,
     spawns a process or opens the network. No tool takes a path, names are checked against the
     reference and token lists, and input sizes are capped.
   - Check: `Tools~/mcp/server.test.mjs` drives it over stdio (initialize, the tool list, each tool
     on real input, and bad input including a `../` name and an oversize snippet), added to
     `verify.sh`'s test list. Also lint, a CHANGELOG line, a `decisions.md` entry for the tool set
     and the read-only rule, and an acceptance pack (a live Claude Code, Codex or Cursor connection
     stays unverified unless one is run).
   - Docs: the README shows registering it in Claude Code (`claude mcp add` or `.mcp.json`), Codex
     (`[mcp_servers]` in `config.toml`) and Cursor (`mcp.json`), from a local checkout, since a git
     install's `Library/PackageCache` path changes each version. The README and AGENTS.md verify
     sections name the new test.

## Blocked on owner

- A transparent cut-out of the studio mark. `Brand~/hh-logo.png` (and the website's copy) is
  opaque on a ground darker than `color.bg`, so a faint square shows around it on the splash; the
  owner supplies the cut-out (decided 2026-12-02).
- Open v0.2 in Unity 6 on the owner's machine: it compiles, the Basic UI sample runs, `hh-theme.tss`
  finds its two stylesheets, `HHProgressBar` takes `value` and `title` from UXML. Nothing here has
  run in Unity. Check the foldout's arrow tint while there.
- Run the EditMode tests (`Tests/Editor`) through unity-packages' `unity-verify` on the owner's
  machine (decided 2026-12-02); none has run, since batch mode in the cloud has no licence.
- Tag `v0.2.0` once it opens cleanly; tags wait on an ask. Then an OpenUPM submission, prepared for
  the owner to send (decided 2026-12-02).
- Captures of the component gallery and the samples in each theme, from an editor with graphics.

## Ideas

- Changelog sections: group `[Unreleased]` under Added, Changed and Fixed before a release. It
  changes how every session adds an entry, so it waits until the owner plans a tag.
- A shared compile smoke in unity-packages that takes any package path, so this repo's gate and
  `tools/smoke-artifacts.sh` become one tool.

## Done

- 2026-12-02: stacked dialogs and Escape: `HHDialog.HandleCancelOnce` lets one press, sent as a key and as a cancel, close only the top dialog, using up the second in the same frame within 0.1s; a two-dialog test with injected frame and time, the decision updated (branch `max/dialog-escape`).
- 2026-12-02: badge corner class: `HHBadge.Corner` and `.hh-badge--corner` pin a badge over its parent's top-right corner (a dot closer in); the HUD sample's bag badge and a gallery Inbox button use it; a test with a UXML fixture, the reference and the decision updated (branch `max/badge-corner`).
- 2026-12-02: one fade under a disabled container: an `opacity: 1` rule for each of the 13 fading controls under each of the four containers' `:disabled`, held by a new `check.mjs` rule that derives both lists from the stylesheet, with two planted cases (branch `max/single-fade`).
- 2026-12-02: tooltip edge flipping: `HHTooltip.Place` puts the label below-left, above near the bottom and shifted left near the right, kept inside the document, applied once the label is laid out; three placement tests (branch `max/tooltip-flip`).
- 2026-12-02: light theme draft: `hh-tokens-light.uss` and `hh-theme-light.tss`, every pair passing AA outright (76 pairs, a third theme in the check), dark text on white cards, violet buttons under a new `on-button` token, deep tones; the gallery picker finds it, the Basic UI sample's themes, the READMEs and the guides name it, and a planted light-theme case; the palette approved by the owner (branch `max/light-theme`).
- 2026-12-02: darker button violets (owner's choice): `button` #754EE6 and `button-hover` #6E4AD9 in the tokens, `HHTheme`, `tokens.json` and Godot; the two button exceptions are now plain AA pairs, the focus ring on a button is a new pair (accepted at 2.93 by the owner), the accepted-pair planted cases use the empty track, and GOAL's AA line is ticked (branch `max/button-violets`).
- 2026-12-02: owner decisions: the Blocked choices decided, the empty track's exception accepted, and the 52 defaults in `decisions.md` reviewed (20 look and feel one by one, the rest accepted); GOAL.md confirmed; six items added to Ready (branch `max/owner-decisions`).
- 2026-11-30: pause menu cancel: `NavigationCancelEvent` on the open menu resumes, or during a Hold to quit hold only releases it, and `Resume` releases any hold; a static Esc `HHKeyHint` after Resume; the sample table requires `HHKeyHint` for PauseMenu, with a planted case (branch `max/pause-cancel`).
- 2026-11-30: HUD sample's key prompt: a B `HHKeyHint` beside the bag button, in a row of their own, sinking while the button holds the pointer (its capture and capture-out, so only a press Clickable acts on sinks it); the sample table requires `HHKeyHint`, with a planted case (branch `max/hud-key-hint`).
- 2026-11-30: Settings sample's Advanced section: an `HHFoldout` on the Video tab, closed at first, of Vsync and Field of view, in the `Settings` struct with saved defaults, `Current` and `Revert`; the sample table requires `HHFoldout`, with a planted case (branch `max/settings-advanced`).
- 2026-11-30: `HHKeyHint`: a key cap for HUD input prompts with `key` and a `pressed` state that sinks it; tests, gallery (resting and pressed), reference, six contrast pairs (branch `max/key-hint`).
- 2026-11-30: `HHFoldout`: a settings section that opens and closes, its header taking the focus ring; tests, gallery (in the form, closed, and disabled), reference, three contrast pairs, and `Foldout` added to the focus check's focusable bases (branch `max/foldout`).
- 2026-11-30: indeterminate progress: `HHProgressBar`'s `indeterminate` hides the fill and slides a band in the tone's colour across the track, placed by a pure function on one cached scheduled item paused when idle; each tick reads `.hh-reduced-motion` on an ancestor and holds the band in the middle; three tests, the reference and a gallery bar (branch `max/indeterminate`).
- 2026-11-30: lint and a faster quick tier: `Tools~/lint.mjs` checks every tracked text file (trailing whitespace, tabs, final newline, CRLF, em dashes; `.meta` and `.gd` keep their own style), eight planted cases in `lint.test.mjs`; the quick tier is lint, `check.mjs` and the token mirror (0.2s, from 21s), the planted cases run in `verify.sh` (branch `max/lint`).
- 2026-11-26: HUD sample card: the HUD's health and lives sit in an `HHCard` titled `Player` (a const); the sample table requires `HHCard` for the HUD (branch `max/hud-card`).
- 2026-11-26: goal numbers check: `check.mjs` fails when GOAL.md's Controls, Tokens or contrast row disagrees with what it counts, naming the value expected; the other rows stay hand-kept (branch `max/goal-numbers`).
- 2026-11-26: adding a control guide: `Documentation~/adding-a-control.md` lists what the checks hold a new control to, naming `check.mjs` as the authority, with a doc-only example the gate compiles (branch `max/control-guide`).
- 2026-11-26: pause menu hold to quit: the Pause Menu sample's Quit is a Hold to quit `HHHoldButton` whose `Confirmed` shows the warning toast, in place of the dialog; the sample table requires it; `HHHoldButton.Begin` and `Release` became public so a game can drive a pad hold (branch `max/pause-hold`).
- 2026-11-26: gallery disabled test: `GalleryTests.ThePageHoldsEveryFocusableControlDisabled` builds the gallery page and finds a disabled instance of each of the twelve focusable controls (branch `max/gallery-disabled-test`).
- 2026-11-26: reference examples check: `check.mjs` builds the allowed attributes from each section's list, Unity base table and VisualElement's only, and holds `components.md`'s own examples to them; every example passes (branch `max/reference-examples`).
- 2026-11-26: hold to confirm: `HHHoldButton` confirms after `hold-seconds` (an attribute, so reduced motion never shortens it), its foot bar filling linearly from a pure `Advance` that five tests drive with explicit times, on one cached scheduled item; reference, gallery (and disabled), focus and disabled rules, and a fill pair (branch `max/hold-button`).
- 2026-11-26: tab badges: `HHTabs.SetBadge(tab, count)` puts an `HHBadge` on a tab's header, on the tab's one header, which Unity only reparents, found by class each call, and 0 removes it; two tests, two pairs, the reference and a gallery Items tab (branch `max/tab-badges`).
- 2026-11-26: theming guide: `Documentation~/theming.md` makes a theme in a game's project, from copied tokens to a theme sheet importing the package's component sheets, a contrast check by hand against `Tools~/contrast.json`, and switching with `HHThemes`; the gate compiles its C# (branch `max/theming-guide`).
- 2026-11-26: disabled states: the gallery's Disabled section builds every focusable control disabled, tabs, lists and scroll views gain a `:disabled` fade, and `check.mjs` fails on a focusable control with no `:disabled` rule or never disabled in the gallery, matched by type (branch `max/disabled-states`).
- 2026-11-26: toast action: `HHToast.SetAction` adds a ghost button that runs a callback and dismisses the toast, and `HHToastStack.Show` takes it after `seconds`; three tests, two pairs on the toast card, the reference and a gallery toast with Undo (branch `max/toast-action`).
- 2026-11-26: placeholder text: `HHTextField`'s placeholder (`.unity-base-text-field__input--placeholder`, which the gate's class reader confirms) is `--hh-color-text-dim`, with a pair held in every theme; the gallery shows one (branch `max/placeholder`).
- 2026-11-26: scroller focus: Unity 6000.0's IL shows a scroller is a plain `Slider`, so it takes focus (recorded in `decisions.md`); a focused scroller's handle in a scroll view or list turns the focus colour, with a 3:1 pair, and the focus check holds `ScrollView`. The IL was read once by hand rather than by the gate, since the lasting check is the focus rule (branch `max/scroller-focus`).
- 2026-11-26: Settings sample shows the newer controls: a Resolution `HHStepper` on the Video tab and a Difficulty `HHRadioGroup` on the Player tab, in the saved settings; the sample check requires both (branch `max/settings-newer`).
- 2026-11-26: `HHStepper`: an ordered list stepped with arrows or left and right when focused, clamped with the end arrow disabled; tests, gallery, reference, four contrast pairs, and `BaseField` added to the focus check's focusable bases (branch `max/stepper`).
- 2026-11-26: sample README check: `check.mjs` fails on a listed sample with no `README.md`, or with a `*.cs` its README doesn't name; all four samples pass (branch `max/sample-readmes`).
- 2026-11-26: switch toggle: `HHToggle`'s `switch` attribute draws a sliding switch, its knob a child added in C# sliding on the duration tokens; tests, reference attribute, four 3:1 pairs, gallery on and off, and the Settings sample's Music (branch `max/switch-toggle`).
- 2026-11-26: getting started guide: `Documentation~/getting-started.md` goes from install to a themed card with a toggle and a button, then themes and accessibility; the gate compiles its two C# blocks and `check.mjs` checks its UXML (branch `max/getting-started`).
- 2026-11-26: focus rule check: `check.mjs` fails on a control built on a focusable Unity base (from a table) with no `:focus` rule on it or a part; `HHListView`, the one without, gains a focus ring (branch `max/focus-rules`).
- 2026-11-26: doc snippet gate: `unity-compile.mjs` compiles each fenced `csharp` block in `Documentation~/*.md` as a sample-like assembly, errors at the guide's line; `check.mjs` fails on guide UXML naming an `hh:` element or attribute the reference doesn't have (branch `max/doc-snippets`).
- 2026-11-26: slider value: `HHSlider` writes its value beside the track with `show-value`, as a percentage (from a table, so dragging allocates nothing) or a number with `value-format`; tests, reference section and a contrast pair (branch `max/slider-value`).
- 2026-11-26: pause menu sample: `Samples~/PauseMenu/PauseMenu.cs`, an `HHCard` of Resume, Settings and Quit, Quit asking through a `require-choice` dialog, opened by its own Pause button so it needs neither input system; `check.mjs` holds its controls (branch `max/pause-menu`).
- 2026-11-26: accessibility modifiers: `.hh-reduced-motion` (every duration 0s) and `.hh-large-text` (every font size 1.25 times, as pixels) override tokens under any theme; `HHAccessibility` toggles them, the Settings sample has an Access tab and the gallery a toggle for each; `check.mjs` holds both to the tokens (branch `max/a11y-modifiers`).
- 2026-11-26: `HHCard`: the card as a control with a `title` attribute and a body; the gallery and the Basic UI and Settings samples use it instead of hand-built cards (branch `max/card`).
- 2026-11-26: `HHRadioGroup`: one choice of several as a segmented row, the checked choice teal with bg text; tests, gallery, reference and six contrast pairs (branch `max/radio-group`).
- 2026-11-26: dialog focus trap: while an `HHDialog` is open, Tab past its last stop wraps to the first and Shift+Tab before the first wraps to the last; focus that leaves by any other route comes back on the next tick (branch `max/dialog-focus`).
- 2026-11-26: non-text contrast: every state-bearing part the audit found has a 3:1 pair in `Tools~/contrast.json`, with new pairs for the slider's focus ring and the dropdown arrow; the one new failure, the empty track on a card at 1.39:1, is accepted and waits on the owner's palette choice (branch `max/non-text-contrast`).
- 2026-11-26: HUD sample: `Samples~/HUD/HudOverlay.cs`, a health bar, lives as a segmented bar, a bag button with a badge and toasts, driven by its own buttons so it needs neither input system; `check.mjs` fails if it stops using any of them (branch `max/hud-sample`).
- 2026-11-26: component reference: `Documentation~/components.md` gives each control and `HHTooltip` its UXML, classes, attributes, states and tokens; `check.mjs` fails on a missing section, class, attribute or token, a token that isn't defined, or a section for no control (branch `max/component-reference`).
- 2026-11-26: Settings sample: `Samples~/Settings/SettingsMenu.cs`, a settings screen of tabs, toggle, slider, dropdown and text field, Save with a toast and Back asking through a dialog before discarding; `check.mjs` fails if it stops using any of them (branch `max/settings-sample`).
- 2026-11-26: component gallery: `Editor/HHGallery.cs` (Hooton Heroics > Design System > Gallery) shows every control in its states under a picked token file; `check.mjs` fails on a control missing from it (branch `max/gallery`).
- 2026-11-26: runtime theme switching: `HHThemes.Apply` and `HHThemes.Next` set or cycle a PanelSettings' theme sheet; the Basic UI sample's Theme button cycles them on a runtime copy of its PanelSettings (branch `max/theme-switching`).
- 2026-11-26: high-contrast theme: `hh-tokens-high-contrast.uss` and `hh-theme-high-contrast.tss`; the contrast check runs every pair in every theme, and only the default theme may hold accepted exceptions (branch `max/high-contrast`).
- 2026-11-26: button tokens: `--hh-color-button` and `--hh-color-button-hover` split from `violet` and `violet-light`, at the same values, so a theme can set the button apart from accent text (branch `max/button-tokens`).
- 2026-11-26: `HHTokens`: read resolved token values (`TryGetColor`, `TryGetFloat`, `WhenResolved`) from a styled element at runtime (branch `max/runtime-tokens`).
- 2026-11-26: dropdown lists: `hh-dropdown-menu.uss`, imported by `hh-theme.tss`, styles Unity's `GenericDropdownMenu` (card, track hover, teal checkmark, separators) (branch `max/dropdown-menu`).
- 2026-11-26: Unity class names in the gate: `Tools~/unity-compile.mjs` reads every `*ussClassName` Unity 6000.0's UI Toolkit assembly assigns (`Tools~/unity-classes.cs`, Mono.Cecil) and fails on a `.unity-*` class a stylesheet styles that isn't one (branch `max/unity-class-check`).
- 2026-11-26: `HHScrollView` and `HHListView`: slim scrollers with a violet-light handle and no arrow buttons, rows with a track hover and a selection tint plus violet-light edge (branch `max/scroll-list`).
- 2026-11-26: `HHTabs`: Unity 6's `TabView` with dim unselected labels, white selected labels, a teal underline on the `:checked` tab, and headers made focusable with submit selecting the tab (branch `max/tabs`).
- 2026-11-26: `HHTooltip`: a manipulator that shows a label below its target after a 500ms hover or focus delay and hides on leave, blur, Escape or detach; `HHIconButton` carries one for its label (branch `max/tooltip`).
- 2026-11-26: `HHToast` and `HHToastStack`: cards with info, success, warning and danger edges, stacked in a corner, newest last, capped by `max-visible`, each dismissing itself after its time (branch `max/toast`).
- 2026-11-26: `HHDialog`: modal card on a `--hh-color-scrim` scrim, title, UXML body, `AddAction`; Escape, gamepad cancel and scrim clicks close it unless `require-choice`; focus moves to the first action and back on close (branch `max/dialog`).
- 2026-11-26: stylesheet check: `Tools~/check.mjs` fails on a stylesheet that doesn't parse as flat rules (a missing or stray brace, a declaration without a colon or semicolon) or uses a property Unity 6000.0 doesn't know (branch `max/stylesheet-check`).
- 2026-11-26: progress bar tones (violet, pink, peach; teal stays the default) and `HHSegmentedBar` (1 to 50 segments, filled count, tones) (branch `max/progress-variants`).
- 2026-11-26: first compile of `main` (057e229): every assembly compiles clean, so nothing to fix.
- 2026-11-26: Unity compile gate `Tools~/unity-compile.sh`: every asmdef compiled as Unity would with 6000.0.85f2's own compiler and UI Toolkit generators, editor and player builds, in `Tools~/verify.sh`, with ten planted failures in `Tools~/unity-compile.test.sh` (branch `max/unity-compile-gate`).
- 2026-11-26: `HHIconButton` (icon as tinted background, label as tooltip) and `HHBadge` (count capped at 99+, dot, four tones with dark text), with `HHTone` (branch `max/icon-button-badge`).
- 2026-11-26: motion tokens (`--hh-duration-fast`, `-normal`, `--hh-easing-standard`) on buttons, inputs and the progress fill; no font-weight token, since USS has none (branch `max/motion-tokens`).
- 2026-11-26: reference check: undefined tokens, classes without rules and controls without tests fail `Tools~/check.mjs` (branch `max/reference-check`).
- 2026-11-26: engine-neutral brand kit in `Brand~/` (tokens mirror, studio mark, splash, logo and credits rules), the Godot studio splash in `Godot~/addons/hh_studio` with its headless tests, and `Tools~/check-tokens.mjs` (branch `max/brand-kit`).
- 2026-11-26: `HHToggle`, `HHSlider`, `HHDropdown` and `HHTextField` with label, hover, focus,
  checked and disabled styles, a `--hh-color-track` token, and their tests (branch
  `max/form-controls`).
- 2026-11-26: EditMode tests for the controls' classes, the ghost toggle, UXML attributes and
  `HHStyles.Apply` (branch `max/editmode-tests`); written, not yet run.
- 2026-11-26: WCAG AA contrast check over `Tools~/contrast.json`; ghost hover tint to 22% and the
  progress title above the bar to pass it (branch `max/contrast-check`).
- 2026-11-26: Unity 6 and `UxmlElement`, `HHProgressBar`, `hh-theme.tss`, ghost hover fix, focus
  and disabled states, committed `.meta` files, `HHTheme` mirroring every token with a check and
  its test (branch `max/unity6-progress-bar`).
