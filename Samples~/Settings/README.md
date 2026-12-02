# Settings sample

A settings screen built from the design system: tabs of a music switch, a volume slider, a quality
dropdown, a resolution stepper and an Advanced foldout of vsync and field of view on a Video tab, a
name field and a difficulty radio row, reduced motion and large text on an Access tab, Save showing
a toast, and Back asking before it throws changes away.

Put `SettingsMenu.cs` on a GameObject with a `UIDocument` whose PanelSettings' Theme Style Sheet is
`hh-theme.tss` (or `hh-theme-high-contrast.tss` or `hh-theme-light.tss`), and press Play. Change
something and press Back: a dialog asks whether to discard it. Press Save: a toast confirms.
Advanced starts closed; open it on the Video tab.
