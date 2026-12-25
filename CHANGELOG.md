# Changelog

## [Unreleased]
- `HHTooltip` works on a touch screen: it shows once a finger or pen has rested on its target for the
  delay, hides when it lifts, and that lift does not click. Before, a press always hid it.
- `HHWebPage.MarkReady()` in Unity and `hh_web_page.gd`'s `mark_ready()` in Godot tell a web build's page
  that the game can be used, which shipwright's `web-check --ready-marker` waits for.
- `Tools~/mcp/server.mjs`: a read-only MCP server so an AI coding agent can list the controls, read
  one's reference, get each theme's tokens, check a colour pair's contrast and check UXML against
  the reference. The README shows how to register it in Claude Code, Codex and Cursor. The parsing
  and maths it shares with `Tools~/check.mjs` moved into `Tools~/lib/design.mjs`, with the check's
  output unchanged.
- `HHTextField`'s caret and text selection take their colours from the tokens (`text` and
  `violet-ghost-hover`) through Unity's `--unity-cursor-color` and `--unity-selection-color`, so they
  read on the input in every theme, the light one included.
- With two `HHDialog`s open, one Escape closes only the top one: Unity sends the press as a key and
  as a cancel, and the second is now used up in that frame instead of closing the dialog beneath.
- `HHBadge` gains `corner`: it pins the badge over its parent's top-right corner, out of the
  parent's layout, as on a button. The HUD sample's bag badge uses it in place of inline styles.
- A control inside a disabled tab view, list, scroll view or foldout fades once, to 0.4, instead
  of twice; `Tools~/check.mjs` fails on a fading control left out of that rule.
- `HHTooltip` stays on screen: near the bottom of its document it shows above its target, and near
  the right edge it shifts left, once it knows its own size.
- A light theme, `hh-theme-light.tss` with `hh-tokens-light.uss`, a draft for review: dark text on
  white cards, violet buttons under white text, a deep navy focus ring, and deep teal, pink and
  peach, with every contrast pair passing AA outright.
- `--hh-color-on-button`: buttons and the hold button's bar draw in their own text colour. It
  equals `--hh-color-text` in the default and high-contrast themes; a custom theme sets it too. The gallery's theme picker and the Basic UI sample's Theme button offer it.
- Buttons use darker violets, `--hh-color-button` #754EE6 and `--hh-color-button-hover` #6E4AD9,
  so their white text meets AA (4.8:1 and 5.2:1, from 4.0 and 2.5); hover is now slightly darker
  than rest rather than lighter. Games that set these tokens themselves are unaffected.
- The Pause menu sample closes on cancel (Escape, or a pad's back button), with an Esc
  `HHKeyHint` beside Resume; during a Hold to quit hold, cancel only lets go of the hold.
- The HUD sample has a B `HHKeyHint` beside the bag button, which sinks while the button is held,
  standing in for the key; the sample still needs neither input system.
- The Settings sample's Video tab has an Advanced `HHFoldout`, closed at first, of Vsync and
  Field of view, saved and reverted with the rest.
- `HHKeyHint`: a key cap for input prompts ("Press [E] to open"), with `key` and a `pressed`
  state a game sets while the key is held, which sinks the cap.
- `HHFoldout`: a section of settings that opens and closes under a bold header, its arrow
  violet-light, its controls indented under it; the header takes the focus ring.
- `HHProgressBar` gains `indeterminate`: a band in the tone's colour slides across the track for
  loading with no known end, and reduced motion holds it in the middle.
- `Tools~/lint.mjs` lints every tracked text file, and runs in the contract's quick tier, which now
  leaves the planted cases to the full tier.
- HUD sample: the health and lives sit in a Player `HHCard`, on the card's surface rather than the scene.
- `Tools~/check.mjs` fails when GOAL.md's Numbers rows for controls, tokens and contrast pairs
  disagree with what it counts.
- Adding a control: `Documentation~/adding-a-control.md` lists what `check.mjs` and the gate hold
  a new control to, with a compiled minimal example.
- Pause Menu sample: Quit is now a Hold to quit `HHHoldButton` in place of a confirm dialog.
  `HHHoldButton.Begin` and `Release` are public, so a game can drive a pad hold from its own input.
- An EditMode test holds the gallery page itself to a disabled instance of every focusable control,
  alongside `check.mjs`'s check of its source.
- `Tools~/check.mjs` holds the component reference's own UXML examples to its attribute lists and
  Unity's base attributes, so a typo there can no longer widen what guides may use.
- `HHHoldButton`: a button that confirms only after it is held for `hold-seconds`, with a bar
  filling along its foot; pointer, Space and Enter hold it. Reduced motion never shortens the hold.
- Tab badges: `HHTabs.SetBadge(tab, count)` puts an `HHBadge` on a tab's header, updates it in
  place, and removes it at 0. The gallery's Items tab shows one.
- Theming guide: `Documentation~/theming.md` makes a theme in a game's own project (tokens, a
  theme sheet importing the package's components, a contrast check by hand against the pairs) and
  switches to it with `HHThemes`. The gate compiles its C#.
- Disabled states: the gallery's Disabled section builds every focusable control disabled; tabs,
  lists and scroll views fade when disabled, and `check.mjs` holds both.
- Toast actions: `HHToast.SetAction(label, onAction)` adds a ghost button (Undo, View) that runs the
  callback and dismisses the toast, and `HHToastStack.Show` takes the label and callback after
  `seconds`, so existing calls compile; a toast with an action stays at least 8 seconds. A toast now lays out as a row, its text wrapping beside the button.
- `HHTextField`'s placeholder (`placeholder-text`) is drawn in `--hh-color-text-dim`, with a contrast
  pair against the field; the gallery shows one.
- A focused scroller in an `HHScrollView` or `HHListView` shows it: its handle turns the focus colour.
  Unity puts scrollers in the tab order, and `check.mjs` now holds scroll views to a focus rule.
- Settings sample: a Resolution `HHStepper` on the Video tab and a Difficulty `HHRadioGroup` on the
  Player tab, saved and reverted with the rest.
- `HHStepper`: one value from an ordered list, stepped with its arrows or, when focused, left and
  right on a keyboard or gamepad; it stops at the ends, disabling the arrow there.
- `Tools~/check.mjs` fails on a listed sample without a README, or with a script its README doesn't
  name, so a sample's setup steps can't miss one.
- `HHToggle` gains `switch="true"`: a sliding switch for on/off settings, its knob sliding on the
  duration tokens so reduced motion holds. The gallery shows it on and off, and the Settings
  sample's Music uses it.
- Getting started guide: `Documentation~/getting-started.md` builds a themed card with a toggle and a
  button, then theme and accessibility switching. Its C# is compiled by the gate and its UXML
  checked against the component reference.
- `HHListView` shows focus with a ring in the focus colour, and `check.mjs` now fails on any control
  built on a focusable Unity base without a `:focus` rule.
- Doc snippets: the compile gate compiles each fenced `csharp` block in `Documentation~/*.md`, with
  errors reported at the guide's line, and `check.mjs` fails on guide UXML using an `hh:` element
  or attribute the component reference doesn't have.
- `HHSlider` can show its value beside the track: `show-value` turns it on, and `value-format`
  picks Percent (the default) or Number. The gallery and the Settings sample's volume show it.
- Pause menu sample: a card of Resume, Settings and Quit, with Quit confirmed through a dialog only
  its buttons can close.
- Accessibility: `HHAccessibility.SetReducedMotion` and `SetLargeText` add `.hh-reduced-motion`
  (every duration 0s) and `.hh-large-text` (every font size 1.25 times) to an element, under any
  theme. The Settings sample gains an Access tab with both (applied on Save), and the gallery a toggle
  for each.
- `HHCard`: the `.hh-card` surface as a control with a `title` attribute; children go in its body.
  The gallery and the Basic UI and Settings samples now use it. The `.hh-card` class alone still works.
- `HHRadioGroup`: one choice of several, such as difficulty, shown as a segmented row. The checked
  choice fills teal with dark text; every pair it adds passes AA in both themes.
- `HHDialog` keeps focus inside while open: Tab past the last stop wraps to the first, and
  Shift+Tab before the first wraps to the last. Focus moved outside by a pointer or code, or
  cleared, comes back on the next tick. With two open, only the one on top traps. A dialog with no
  focusable stops doesn't trap. Opening focuses the first stop, not only the first action.
- Contrast: the slider's focus ring and the dropdown arrow now have 3:1 pairs, and the empty
  track of a slider, progress bar, segmented bar or scroller is checked against the card at WCAG
  1.4.11's 3:1. It's 1.39:1 in the default theme, accepted until the owner picks a
  fix in BACKLOG.md, and passes in high contrast.
- HUD sample: a health bar, lives as a segmented bar, a bag button with a badge and toasts, driven
  by its own buttons so it runs under either input system.
- Component reference: `Documentation~/components.md` lists each control's UXML, classes,
  attributes, states and tokens. `Tools~/check.mjs` fails when it falls out of step with the code
  or `hh-components.uss`.
- Settings sample: a settings screen built from tabs, a toggle, a slider, a dropdown and a text field;
  Save shows a toast and Back asks through a dialog before throwing changes away.
- Component gallery: Hooton Heroics > Design System > Gallery opens an editor window with every
  control in its states, previewed under the default or high-contrast tokens. `Tools~/check.mjs`
  fails on a control missing from it.
- `HHThemes.Apply(panelSettings, theme)` and `HHThemes.Next(panelSettings, themes)` switch a panel's
  theme sheet at runtime. They change the PanelSettings asset, so in the editor the change outlives
  Play mode; the Basic UI sample cycles themes on a runtime copy instead.
- High-contrast theme: `hh-theme-high-contrast.tss` with `hh-tokens-high-contrast.uss`, black and near
  black surfaces, white text, a yellow focus ring and darker buttons. Every contrast pair passes AA
  in it outright; `Tools~/check.mjs` now checks each pair in each `hh-tokens-*.uss` theme, which must
  define the same tokens as `hh-tokens.uss`.
- `--hh-color-button` and `--hh-color-button-hover` (mirrored in `HHTheme`, `Brand~/tokens.json` and
  Godot) now colour the button; they take today's violet values, so nothing changes on screen.
- `HHTokens` reads the tokens an element resolves at runtime: `TryGetColor(element, "color-teal",
  out c)`, `TryGetFloat` for sizes, and `WhenResolved` to run code each time styles resolve, so
  code can follow the live theme.
- Dropdown lists: `hh-dropdown-menu.uss` styles the list a dropdown opens (a card with a track
  hover, white labels and a teal checkmark). `hh-theme.tss` imports it; documents styled with the
  two stylesheets alone keep Unity's list, since it opens at the panel root.
- The compile gate also checks every `.unity-*` class the stylesheets style against the class
  names Unity's own UI Toolkit assembly defines, read by `Tools~/unity-classes.cs`.
- `HHScrollView` and `HHListView`: slim scrollers without arrow buttons and a violet-light handle;
  list rows with a track-coloured hover and, when selected, a violet tint with a violet-light edge.
- `HHTabs`: Unity 6's `TabView` styled through the tokens: dim labels, white for the hovered and
  selected tab, a teal underline under the selected one and a teal focus edge. Unlike `TabView`,
  its headers take keyboard and gamepad focus, and Enter, Space or submit selects the tab. Use
  `ui:Tab` children as with `TabView`.
- `HHTooltip`, a manipulator: `element.AddManipulator(new HHTooltip("Text"))` shows the text below
  the element after a 500ms hover or focus, and hides it on leave, blur, Escape, a click or detach. It draws in the element's document root. With no
  text it shows the element's `tooltip`. `HHIconButton` carries one, since runtime panels don't show
  `tooltip` themselves.
- `HHToastStack.Show(text, tone, seconds)` shows an `HHToast` in the bottom-right corner of its
  parent, newest last, and dismisses it after its time (0 keeps it). Past `max-visible` the oldest
  go. Tones are info, success, warning and danger, shown as a coloured edge on the card.
- `HHDialog`: a modal that covers its parent with a `--hh-color-scrim` scrim and shows a card with
  a title, its UXML children as the body, and actions from `AddAction`. Escape, gamepad cancel and
  clicks on the scrim close it unless `require-choice` is set; opening focuses the first action and
  closing returns focus. `Closed` fires once per close.
- `Tools~/check.mjs` fails on a stylesheet with a missing or stray brace, a declaration without a
  colon or final semicolon, or a property not in `Tools~/uss-properties.txt`, Unity 6000.0's list.
- `HHProgressBar.Tone` (`tone` in UXML): violet, pink or peach fills; teal stays the default.
- `HHSegmentedBar`: separate segments for health, ammo or charges, with `segments`, `filled` and
  `tone`.
- `Tools~/unity-compile.sh` compiles every asmdef as Unity would (references, platforms, define
  constraints, editor and player builds) with Unity's compiler and generators, warnings as errors,
  and `Tools~/verify.sh` runs it; `Tools~/unity-compile.test.sh` plants ten cases.
- `HHIconButton`: an icon-only button tinted like ghost text, whose label becomes its tooltip.
- `HHBadge`: a count (capped at `99+`) or a dot, in violet, teal, pink or peach, always with dark
  text, since white is under 3:1 on every tone. `HHTone` names the tones.
- Motion tokens `--hh-duration-fast` (0.12s), `--hh-duration-normal` (0.2s) and
  `--hh-easing-standard` (ease-out), mirrored in `HHTheme`, `Brand~/tokens.json` (`motion`) and
  the Godot constants, with `Tools~/check-tokens.mjs` checking the new group. Buttons and inputs
  ease their colour changes, and the progress fill eases its width.
- `Tools~/check.mjs` fails on a stylesheet using an undefined token, a control's class with no
  rule in `hh-components.uss`, or a control with no EditMode test.
- `Brand~/`: the engine-neutral brand kit. `tokens.json` mirrors `hh-tokens.uss` for engines other than Unity and adds the studio splash timing; `hh-logo.png` is the studio mark; `README.md` has the splash, logo and credits rules.
- `Godot~/addons/hh_studio`: the studio splash for Godot 4 (`hh_splash.gd`) and the tokens as GDScript constants, with a headless test harness.
- `Tools~/check-tokens.mjs` fails when `tokens.json` or the Godot constants drift from `hh-tokens.uss`; `Tools~/verify.sh` runs it, `Tools~/check.mjs` and the Godot tests. Unity ignores folders ending in `~`, so Unity projects see no change.
- `HHToggle`, `HHSlider`, `HHDropdown` and `HHTextField`, styled through the tokens, with hover,
  focus and disabled states. The dropdown's open list keeps Unity's default look for now.
- New `--hh-color-track` token for slider and progress tracks, which were invisible on a card.
- Form-control selectors carry `.unity-base-field` and `:enabled` so they outrank Unity's defaults.
- EditMode tests in `Tests/Editor`. Run them by adding the package to a project's `testables`.
- `Tools~/check.mjs` checks WCAG AA contrast for every text and focus pair listed in
  `Tools~/contrast.json`, blending translucent colours onto what they sit over.
- The ghost button's hover tint drops from 28% to 22%, lifting its text from 4.4:1 to 4.8:1.
- The progress bar's title sits above the bar instead of on it: no colour reads on both the teal
  fill and the track (white on teal is 1.6:1).

## [0.2.0] - 2026-11-26
- Requires Unity 6 (6000.0). `HHButton` uses `[UxmlElement]` in place of the deprecated
  `UxmlFactory`, and gains a `Ghost` property (`ghost="true"` in UXML).
- New `HHProgressBar` control and `.hh-progress-bar` styles.
- New `hh-theme.tss`: pick it as the PanelSettings theme instead of adding stylesheets per document.
- Fix: hovering a ghost button turned its background the same colour as its text.
- Buttons show a focus ring (`--hh-color-focus`), have a pressed state, and dim when disabled.
  UI Toolkit has no `:focus-visible`, so the ring also shows after a pointer click.
- `HHTheme` mirrors every token (adds `violetGhost`, `violetGhostHover`, `textDim`, `focus`,
  `space1`, `space3`, `radiusSm` and the font sizes), checked by `Tools~/check.mjs`, which also fails on a `.meta` that isn't committed.
- Commit `.meta` files, without which Unity skipped the package's assets when installed from git.

## [0.1.0] - 2026-07-31
- Initial package: design tokens (USS), `HHTheme` ScriptableObject, `.hh-*` component styles,
  `HHButton` control, `HHStyles.Apply` helper, editor docs menu, and a Basic UI sample.
