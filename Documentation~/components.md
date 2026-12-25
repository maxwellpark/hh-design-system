# Component reference

Every control in the package: its UXML, the USS classes it carries, its attributes, its states and the tokens its rules use. Declare the namespaces once per UXML file: `xmlns:ui="UnityEngine.UIElements"` and `xmlns:hh="HootonHeroics.DesignSystem"`. `node Tools~/check.mjs` fails when a control, class, attribute or token here falls out of step with the code and `hh-components.uss`.

## HHCard

The surface every screen is built on: a rounded card with an optional title. Children go in its body, so `Clear()` keeps the title. The `.hh-card` class still works on its own for a plain panel. Extends `VisualElement`.

```xml
<hh:HHCard title="Settings">
  <hh:HHToggle label="Music" />
</hh:HHCard>
```

- **Classes:** `.hh-card`, `.hh-card__title`, `.hh-card__body`
- **Attributes:**
  - `title` (string, default empty): The heading, styled as `.hh-title`; empty hides it.
- **States:** No interactive states.
- **Tokens:** `--hh-color-card-edge`, `--hh-color-surface`, `--hh-radius-lg`, `--hh-space-3`, `--hh-space-6`

## HHButton

The main action button, with a ghost style for secondary actions. Extends `Button`.

```xml
<hh:HHButton text="Play" />
<hh:HHButton text="Back" ghost="true" />
```

- **Classes:** `.hh-button`, `.hh-button--ghost`
- **Attributes:**
  - `ghost` (bool, default false): A faint violet fill with violet text.
- **States:** `:hover`, `:active`, `:focus` (focus ring), `:disabled`.
- **Tokens:** `--hh-color-button`, `--hh-color-button-hover`, `--hh-color-focus`, `--hh-color-on-button`, `--hh-color-violet-ghost`, `--hh-color-violet-ghost-hover`, `--hh-color-violet-light`, `--hh-duration-fast`, `--hh-easing-standard`, `--hh-radius-md`, `--hh-space-2`, `--hh-space-3`, `--hh-space-6`

## HHHoldButton

A button that confirms only after it is held for `hold-seconds` (quit, skip a cutscene), raising `Confirmed`; a bar along its foot fills while held. Listen to `Confirmed`: it has no Clickable, so `clicked` never fires. The left pointer, Space and Enter hold it; letting go, leaving or losing focus cancels, and a confirmed hold waits for release before another. A pad's submit has no release, so it does nothing; a game drives a pad hold from its own binding with `Begin` and `Release` on an attached button, and moving focus away cancels it. It carries `.hh-button` too, so it looks like one, but keeps the button fill when hovered. Extends `Button`.

```xml
<hh:HHHoldButton text="Hold to quit" hold-seconds="1.5" />
```

- **Classes:** `.hh-hold-button`, `.hh-hold-button__fill`
- **Attributes:**
  - `hold-seconds` (float, default 1): How long to hold, at least 0.1; not a duration token, so reduced motion never shortens it.
- **States:** `:focus` and `:disabled` as a button; while held the bar fills linearly, driven each tick, so reduced motion changes nothing.
- **Tokens:** `--hh-color-button`, `--hh-color-focus`, `--hh-color-on-button`

## HHIconButton

A square button showing an icon, with its label as its tooltip. Extends `Button`.

```xml
<hh:HHIconButton icon="project://database/Assets/Icons/gear.png" tooltip="Settings" />
```

- **Classes:** `.hh-icon-button`
- **Attributes:**
  - `icon` (Texture2D, default none): The image drawn in the button.
- **States:** `:hover`, `:active`, `:focus`, `:disabled`. Hovering or focusing shows its `HHTooltip`.
- **Tokens:** `--hh-color-focus`, `--hh-color-violet-ghost`, `--hh-color-violet-ghost-hover`, `--hh-color-violet-light`, `--hh-duration-fast`, `--hh-easing-standard`, `--hh-radius-md`

## HHBadge

A count or dot pinned to something that needs attention. Extends `Label`.

```xml
<hh:HHBadge count="3" />
<hh:HHBadge dot="true" tone="Pink" />
<hh:HHButton text="Inbox">
  <hh:HHBadge count="3" corner="true" />
</hh:HHButton>
```

- **Classes:** `.hh-badge`, `.hh-badge--dot`, `.hh-badge--teal`, `.hh-badge--pink`, `.hh-badge--peach`, `.hh-badge--corner`
- **Attributes:**
  - `count` (int, default 0): Shown as text; above 99 it reads `99+`; ignored while `dot` is set.
  - `dot` (bool, default false): A small dot with no number.
  - `tone` (HHTone, default Violet): Violet, Teal, Pink or Peach.
  - `corner` (bool, default false): Pins it over its parent's top-right corner, out of the parent's layout, as on a button.
- **States:** No interactive states. Tone, dot and corner are classes.
- **Tokens:** `--hh-color-bg`, `--hh-color-peach`, `--hh-color-pink`, `--hh-color-teal`, `--hh-color-violet-light`, `--hh-font-size-sm`, `--hh-space-1`

## HHKeyHint

A key cap for input prompts in a HUD ("Press [E] to open"). A game sets `Pressed` while the key is held and the cap sinks. It ignores the pointer and doesn't take focus. Extends `Label`.

```xml
<hh:HHKeyHint key="E" />
<hh:HHKeyHint key="Space" pressed="true" />
```

- **Classes:** `.hh-key-hint`, `.hh-key-hint--pressed`
- **Attributes:**
  - `key` (string, default empty): The key's name on the cap; the label's `text` by another name.
  - `pressed` (bool, default false): Sinks the cap onto its foot and fills it violet-ghost, while the key is held.
- **States:** No interactive states. Pressed is a class a game sets.
- **Tokens:** `--hh-color-bg`, `--hh-color-text`, `--hh-color-violet`, `--hh-color-violet-ghost`, `--hh-color-violet-light`, `--hh-font-size-sm`, `--hh-radius-sm`, `--hh-space-1`

## HHProgressBar

A labelled progress bar, or with `indeterminate` a band sliding across the track for loading with no known end. Extends `ProgressBar`.

```xml
<hh:HHProgressBar title="Loading" value="40" />
<hh:HHProgressBar title="Health" value="70" tone="Pink" />
<hh:HHProgressBar title="Connecting" indeterminate="true" />
```

- **Classes:** `.hh-progress-bar`, `.hh-progress-bar--violet`, `.hh-progress-bar--pink`, `.hh-progress-bar--peach`, `.hh-progress-bar--indeterminate`, `.hh-progress-bar__band-host`, `.hh-progress-bar__band`
- **Attributes:**
  - `tone` (HHTone, default Teal): The fill colour, and the band's.
  - `indeterminate` (bool, default false): Hides the value's fill and slides a band across the track, once every 1.4 seconds; reduced motion holds it in the middle.
- **States:** No interactive states. The fill width animates over `--hh-duration-normal`; the band moves on one scheduled item, paused when not indeterminate or detached.
- **Tokens:** `--hh-color-peach`, `--hh-color-pink`, `--hh-color-teal`, `--hh-color-text`, `--hh-color-track`, `--hh-color-violet-light`, `--hh-duration-normal`, `--hh-easing-standard`, `--hh-font-size-sm`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-3`, `--hh-space-6`

## HHSegmentedBar

A bar of discrete segments, for lives, charges or steps. Extends `VisualElement`.

```xml
<hh:HHSegmentedBar segments="5" filled="3" tone="Peach" />
```

- **Classes:** `.hh-segmented-bar`, `.hh-segmented-bar__segment`, `.hh-segmented-bar__segment--filled`, `.hh-segmented-bar--violet`, `.hh-segmented-bar--pink`, `.hh-segmented-bar--peach`
- **Attributes:**
  - `segments` (int, default 5): How many segments, 1 to 50.
  - `filled` (int, default 0): How many are lit, clamped to `segments`; a larger value is kept and applied once `segments` grows.
  - `tone` (HHTone, default Teal): The lit colour.
- **States:** Each lit segment has `.hh-segmented-bar__segment--filled`.
- **Tokens:** `--hh-color-peach`, `--hh-color-pink`, `--hh-color-teal`, `--hh-color-track`, `--hh-color-violet-light`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-3`

## HHToggle

An on/off checkbox with a label, or with `switch` a sliding switch whose knob is added in C#. Extends `Toggle`.

```xml
<hh:HHToggle label="Music" value="true" />
<hh:HHToggle label="Subtitles" switch="true" />
```

- **Classes:** `.hh-toggle`, `.hh-toggle--switch`, `.hh-toggle__knob`
- **Attributes:**
  - `switch` (bool, default false): Draws a sliding switch: the box becomes a track and a knob slides across it on the duration tokens.
- **States:** `:checked` fills the box, or slides the switch's knob right and fills its track violet, plus `:hover`, `:focus` and `:disabled`.
- **Tokens:** `--hh-color-bg`, `--hh-color-focus`, `--hh-color-text`, `--hh-color-track`, `--hh-color-violet`, `--hh-color-violet-light`, `--hh-duration-fast`, `--hh-easing-standard`, `--hh-font-size-md`, `--hh-radius-sm`

## HHSlider

A horizontal value slider with a label, and optionally its value beside the track. Extends `Slider`.

```xml
<hh:HHSlider label="Volume" low-value="0" high-value="1" value="0.6" show-value="true" />
```

- **Classes:** `.hh-slider`, `.hh-slider__value`
- **Attributes:**
  - `show-value` (bool, default false): Writes the value beside the track.
  - `value-format` (HHSliderValueFormat, default Percent): Percent (where the value sits in the range, as a whole percentage) or Number (the value, to two places).
- **States:** `:focus` (dragger border) and `:disabled`; hover and active keep the resting look.
- **Tokens:** `--hh-color-teal`, `--hh-color-text`, `--hh-color-track`, `--hh-font-size-md`, `--hh-radius-sm`, `--hh-space-2`

## HHDropdown

A labelled choice list. Its open menu is drawn at the panel root, so its rules live in `hh-dropdown-menu.uss`, which only the theme (`hh-theme.tss`) imports. Extends `DropdownField`.

```xml
<hh:HHDropdown label="Quality" choices="Low,High" index="1" />
```

- **Classes:** `.hh-dropdown`
- **States:** `:hover`, `:focus`, `:disabled`. The open menu's rules and tokens are in `hh-dropdown-menu.uss`.
- **Tokens:** `--hh-color-bg`, `--hh-color-focus`, `--hh-color-text`, `--hh-color-violet-light`, `--hh-duration-fast`, `--hh-easing-standard`, `--hh-font-size-md`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-2`

## HHTextField

A single-line text input with a label, and an optional placeholder hint drawn dim while it's empty. Extends `TextField`.

```xml
<hh:HHTextField label="Name" value="Northwind" />
<hh:HHTextField label="Callsign" placeholder-text="Pick a callsign" />
```

- **Classes:** `.hh-text-field`
- **States:** `:hover`, `:focus` (focus ring), `:disabled`; an empty field with `placeholder-text` shows it in `--hh-color-text-dim`. The caret is the text colour and the selection violet-ghost-hover, in every theme.
- **Tokens:** `--hh-color-bg`, `--hh-color-focus`, `--hh-color-text`, `--hh-color-text-dim`, `--hh-color-violet-ghost-hover`, `--hh-color-violet-light`, `--hh-duration-fast`, `--hh-easing-standard`, `--hh-font-size-md`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-2`

## HHRadioGroup

One choice of several, for settings such as difficulty, shown as a segmented row: the radio circles are hidden and the checked choice fills teal. Extends `RadioButtonGroup`.

```xml
<hh:HHRadioGroup label="Difficulty" choices="Easy,Normal,Hard" value="1" />
```

- **Classes:** `.hh-radio-group`
- **States:** The checked choice is `:checked` (teal fill, bg text); `:hover` brightens a choice's text; `:focus` rings a choice in the focus colour, or in text colour on the checked one, since the focus colour can match the fill; `:disabled`.
- **Tokens:** `--hh-color-bg`, `--hh-color-focus`, `--hh-color-teal`, `--hh-color-text`, `--hh-color-text-dim`, `--hh-color-violet-light`, `--hh-duration-fast`, `--hh-easing-standard`, `--hh-font-size-md`, `--hh-radius-md`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-3`

## HHStepper

One value from an ordered list longer than a radio row suits (resolution, text size), stepped with its arrows or, when focused, left and right on a keyboard or gamepad. It stops at the ends, disabling the arrow there. Extends `BaseField<int>`.

```xml
<hh:HHStepper label="Resolution" choices="720p,1080p,1440p,4K" index="1" />
```

- **Classes:** `.hh-stepper`, `.hh-stepper__button`, `.hh-stepper__value`
- **Attributes:**
  - `choices` (List<string>, default empty): The values in order, comma-separated in UXML.
  - `index` (int, default 0): The chosen value's position, kept within the choices.
- **States:** `:focus` on the field rings the value; the arrows don't take focus, so left and right step instead of moving focus; `:disabled`.
- **Tokens:** `--hh-color-bg`, `--hh-color-focus`, `--hh-color-text`, `--hh-color-violet-light`, `--hh-font-size-md`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-2`

## HHFoldout

A section of settings that opens and closes under a header (Advanced, Accessibility). Children go in its content, indented under the header; `value` is whether it's open. The header is Foldout's toggle, which takes the focus. Extends `Foldout`.

```xml
<hh:HHFoldout text="Advanced" value="false">
  <hh:HHToggle label="Vsync" />
</hh:HHFoldout>
```

- **Classes:** `.hh-foldout`
- **States:** `:focus` on the header rings it; `:hover` on the header turns its arrow the text colour; `:disabled` fades the foldout and what's in it.
- **Tokens:** `--hh-color-focus`, `--hh-color-text`, `--hh-color-violet-light`, `--hh-font-size-md`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-2`, `--hh-space-6`

## HHTabs

Tabs whose headers take keyboard focus. `SetBadge(tab, count)` puts a count on a tab's header (new items), and 0 removes it. Extends `TabView`.

```xml
<hh:HHTabs>
  <ui:Tab label="Audio" />
  <ui:Tab label="Video" />
</hh:HHTabs>
```

- **Classes:** `.hh-tabs`, `.hh-tabs__badge`
- **States:** The selected header is `:checked`, with `:hover` and `:focus` on headers; `:disabled` fades the whole view.
- **Tokens:** `--hh-color-focus`, `--hh-color-teal`, `--hh-color-text`, `--hh-color-text-dim`, `--hh-font-size-md`, `--hh-radius-sm`, `--hh-space-2`, `--hh-space-4`

## HHScrollView

A scroll view with thin, token-coloured scrollers. Extends `ScrollView`.

```xml
<hh:HHScrollView />
```

- **Classes:** `.hh-scroll-view`
- **States:** Its scrollers are sliders Unity puts in the tab order; a focused one's handle turns the focus colour; `:disabled` fades it.
- **Tokens:** `--hh-color-focus`, `--hh-color-track`, `--hh-color-violet-light`, `--hh-radius-sm`, `--hh-space-2`

## HHListView

A virtualised list with hoverable rows and slim scrollers. Extends `ListView`.

```xml
<hh:HHListView fixed-item-height="32" />
```

- **Classes:** `.hh-list-view`
- **States:** `:focus` rings the list, which takes focus and moves its selection with the arrows, and a focused scroller's handle turns the focus colour; `:hover` on rows; the selected row (Unity's `--selected` item class) gets a violet edge; `:disabled` fades it.
- **Tokens:** `--hh-color-focus`, `--hh-color-text`, `--hh-color-text-dim`, `--hh-color-track`, `--hh-color-violet-ghost-hover`, `--hh-color-violet-light`, `--hh-radius-sm`, `--hh-space-2`, `--hh-space-3`

## HHDialog

A modal over a scrim, with a title, body and action buttons. Call `Open()`, `Close()` and `AddAction(label, onClick, ghost, closes)`; `Closed` fires on close. Extends `VisualElement`.

```xml
<hh:HHDialog title="Quit?" require-choice="true">
  <ui:Label text="Unsaved progress will be lost." />
</hh:HHDialog>
```

- **Classes:** `.hh-dialog`, `.hh-dialog--open`, `.hh-dialog__panel`, `.hh-dialog__title`, `.hh-dialog__body`, `.hh-dialog__actions`
- **Attributes:**
  - `title` (string, default empty): The heading.
  - `require-choice` (bool, default false): When true, Escape, cancel and scrim clicks leave it open; only an action closes it.
- **States:** Open adds `.hh-dialog--open` and focuses the first stop; closed dialogs aren't displayed. While open, Tab and Shift+Tab wrap inside it and focus that leaves comes back; Close returns focus to where it was. With dialogs stacked, one Escape closes only the top one.
- **Tokens:** `--hh-color-card-edge`, `--hh-color-scrim`, `--hh-color-surface`, `--hh-color-text`, `--hh-font-size-lg`, `--hh-font-size-md`, `--hh-radius-lg`, `--hh-space-2`, `--hh-space-3`, `--hh-space-6`

## HHToast

One notification card. `HHToastStack.Show` creates these; `Dismiss()` removes one and fires `Dismissed`. `SetAction(label, onAction)` adds a ghost button at its right (Undo, View) that runs the callback and dismisses it; an empty label removes it. Extends `VisualElement`.

```xml
<hh:HHToast text="Saved" tone="Success" />
```

- **Classes:** `.hh-toast`, `.hh-toast__text`, `.hh-toast--success`, `.hh-toast--warning`, `.hh-toast--danger`, `.hh-toast__action`
- **Attributes:**
  - `text` (string, default empty): The message.
  - `tone` (HHToastTone, default Info): Info, Success, Warning or Danger; Info has no modifier class.
- **States:** No interactive states. Tone is a class.
- **Tokens:** `--hh-color-card-edge`, `--hh-color-peach`, `--hh-color-pink`, `--hh-color-surface`, `--hh-color-teal`, `--hh-color-text`, `--hh-color-violet-light`, `--hh-font-size-md`, `--hh-radius-md`, `--hh-space-1`, `--hh-space-2`, `--hh-space-3`, `--hh-space-4`

## HHToastStack

The corner that holds toasts. `Show(text, tone, seconds, actionLabel, onAction)` adds one that dismisses itself after `seconds` (4 by default); 0 or less keeps it until dismissed, and an action label gives it a button and keeps it at least 8 seconds. Extends `VisualElement`.

```xml
<hh:HHToastStack max-visible="3" />
```

- **Classes:** `.hh-toast-stack`
- **Attributes:**
  - `max-visible` (int, default 4): At least 1; the oldest toasts beyond it are dismissed.
- **States:** No interactive states.
- **Tokens:** `--hh-space-4`

## HHTooltip

A manipulator, not an element: `element.AddManipulator(new HHTooltip("Save"))`. Without text it shows the element's `tooltip`. It shows after a hover or focus delay (500 ms by default), draws below the element, left-aligned with a 4 px gap, or above it near the bottom of the document and shifted left near its right edge, in the document just under the panel root so the HH stylesheets reach it, and hides on click, Escape, pointer leave, blur or detach. On a touch screen it shows once a finger has rested on the element for the same delay, hides when the finger lifts, and that lift does not click; a quick tap clicks as usual.

- **Classes:** `.hh-tooltip`
- **States:** Shown while hovered or focused; `IsShowing` reports it.
- **Tokens:** `--hh-color-bg`, `--hh-color-text`, `--hh-color-track`, `--hh-font-size-sm`, `--hh-radius-sm`, `--hh-space-1`, `--hh-space-2`

## HHAccessibility

Player accessibility settings as classes. `HHAccessibility.SetReducedMotion(root, on)` and `SetLargeText(root, on)` add or remove them; put them on the document root to cover a screen. They override tokens for everything under the element, under any theme. A dropdown's open menu is drawn at the panel root, outside the document, so it keeps the theme's sizes.

- **Classes:** `.hh-reduced-motion`, `.hh-large-text`
- **States:** `.hh-reduced-motion` sets every `--hh-duration-*` to 0s; `.hh-large-text` sets every `--hh-font-size-*` to 1.25 times its default, rounded to a whole pixel (15, 18, 23 and 35px).
- **Tokens:** none read; it overrides tokens instead
