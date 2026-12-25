# Hooton Heroics Design System

A small, themeable **UI Toolkit** design system for Unity: design tokens (USS variables), a
ScriptableObject theme, and ready-to-use components. Change a token, everything follows.
Open-core, MIT. Part of a family of Hooton Heroics Unity packages (`com.hootonheroics.*`).

## Install (UPM via Git URL)
Package Manager → **+** → **Add package from git URL**:
```
https://github.com/maxwellpark/hh-design-system.git
```
Pin a version with a tag: `...hh-design-system.git#v0.2.0`.

## Use
1. Add a **UIDocument** to a GameObject (with PanelSettings).
2. Give it the styles, either way:
   - **Theme (simplest):** set the PanelSettings' **Theme Style Sheet** to
     `Runtime/Styles/hh-theme.tss`, or `hh-theme-high-contrast.tss` or `hh-theme-light.tss` for the
     high-contrast or light theme. It
     brings Unity's default control styles plus the tokens and components, for every document on
     that panel.
   - **Per document:** add `Runtime/Styles/hh-tokens.uss` and `Runtime/Styles/hh-components.uss`
     to the document, or call `HHStyles.Apply(root, tokens, components)`.
     Dropdown lists open at the panel root, so only the theme styles them.
3. Use the classes / components:
```xml
<hh:HHCard title="Hooton Heroics">
  <hh:HHProgressBar title="Loading" value="40" />
  <hh:HHButton text="Play" />
  <hh:HHButton text="Back" ghost="true" />
</hh:HHCard>
```
Import the **Basic UI**, **Settings**, **HUD** or **Pause Menu** sample from the Package Manager for a working demo, or open **Hooton Heroics >
Design System > Gallery** to see every control in its states.

For a first screen step by step, see `Documentation~/getting-started.md`. To make a theme of your own,
see `Documentation~/theming.md`.

## Theming
All components are styled through `var(--hh-*)` tokens in `hh-tokens.uss`, so restyling is a
one-file change. `HHTheme` (a ScriptableObject) mirrors the palette for driving non-UI-Toolkit
colours from the same source. Create via **Assets → Create → Hooton Heroics → Design System → Theme**.

## What's in v0.2
Tokens (colour, spacing, radius, type, motion; read at runtime with `HHTokens`) · `hh-theme.tss` · `.hh-card` / `.hh-title` /
`.hh-text[-dim]` / `.hh-button` (+ ghost, focus, disabled) / `.hh-progress-bar` and the form
controls · `HHButton`, `HHProgressBar`, `HHToggle`, `HHSlider`, `HHDropdown` and `HHTextField` ·
`HHTheme` asset · `HHStyles.Apply` helper · Basic UI sample.

## Notes
- Target: Unity **6** (6000.0)+. Controls use `[UxmlElement]`, which replaced `UxmlFactory`.
- Every imported file needs a committed `.meta`: a package installed from git is read-only, so
  Unity skips any asset without one. When adding a file, open the package embedded under
  `Packages/` and commit the `.meta` Unity generates.
- `node Tools~/check.mjs` checks the `.meta` files and that `HHTheme`'s defaults still match
  `hh-tokens.uss`. Run it before every commit; change a token in both places.
  It also checks WCAG AA contrast for the pairs in `Tools~/contrast.json`; add a pair when a
  control puts text on a new colour. It also fails on:
  - undefined tokens, classes without rules and controls without a test;
  - stylesheets that don't parse or use an unknown property;
  - a component reference (`Documentation~/components.md`) out of step with the code;
  - guide UXML using an `hh:` element or attribute the reference doesn't have;
  - a focusable control with no `:focus` or `:disabled` rule, or one the gallery never disables;
  - a listed sample without a README, or with a script its README doesn't name.
  `node Tools~/check.test.mjs` tests the check itself.
- `node Tools~/lint.mjs` fails on trailing whitespace, tabs, a missing final newline, CRLF and em
  dashes in any tracked text file (Unity's `.meta` files and GDScript keep their own style).
  `node --test Tools~/lint.test.mjs` tests it.
- `bash Tools~/unity-compile.sh` compiles every committed asmdef, following its references,
  platforms and define constraints, plus each sample, with Unity's own compiler and UI Toolkit
  source generators, warnings as errors; runtime code is built for the editor and for a player.
  Unity's test runner is compiled from the editor's copy, so tests see their real references. No
  licence is needed. Each fenced C# block in `Documentation~/*.md` (`csharp`, `cs` or `c#`) is
  compiled the same way, as its own runtime assembly with warnings as errors, so a guide's code
  can't rot. `Tools~/verify.sh` runs it. It finds Unity 6000.0 under Unity Hub, or takes
  `HH_UNITY_EDITOR`. It doesn't import USS or UXML, but it does fail on a `.unity-*` class the
  stylesheets style that Unity doesn't define.
- EditMode tests live in `Tests/Editor`. To run them in a project, add
  `"testables": ["com.hootonheroics.designsystem"]` to its `Packages/manifest.json`.
- Roadmap: full component set, a theme-switcher, an editor preview window, OpenUPM + Asset Store,
  then a paid "Pro" pack (open-core). Siblings planned: `com.hootonheroics.ai`, `...procgen`.

## Design system MCP server

`Tools~/mcp/server.mjs` lets an AI coding agent ask the package rather than guess. It's a read-only
MCP server over stdio on Node 22, with no dependencies. It reads only the package it sits in, on each
call, never writes, spawns a process or opens the network, and no tool takes a path. Its tools:

- `list_controls` and `get_control`: each control's UXML, classes, attributes, states and tokens,
  from `Documentation~/components.md`.
- `get_tokens`: every token's value in each theme, optionally filtered by a prefix such as `color-`.
- `check_contrast`: WCAG contrast of two colours or tokens in a theme, by the package check's maths.
- `check_uxml`: a UXML snippet's `hh:` elements and attributes against the reference.

Point it at a local checkout of this repository (or a copy embedded under a project's `Packages/`).
A git install's `Library/PackageCache` path changes with each version, so don't register that one.
With the checkout at `/path/to/hh-design-system`:

- **Claude Code:** `claude mcp add hh-design-system -- node /path/to/hh-design-system/Tools~/mcp/server.mjs`,
  or in a project's `.mcp.json`:
  ```json
  { "mcpServers": { "hh-design-system": { "command": "node", "args": ["/path/to/hh-design-system/Tools~/mcp/server.mjs"] } } }
  ```
- **Codex:** in `~/.codex/config.toml`:
  ```toml
  [mcp_servers.hh-design-system]
  command = "node"
  args = ["/path/to/hh-design-system/Tools~/mcp/server.mjs"]
  ```
- **Cursor:** in `.cursor/mcp.json` or `~/.cursor/mcp.json`, the same `mcpServers` object as Claude
  Code's.

`node --test Tools~/mcp/server.test.mjs` drives it over stdio; `Tools~/verify.sh` runs it.

## Brand kit and other engines

`Runtime/Styles/hh-tokens.uss` is the source of the look; `Brand~/tokens.json` carries it to every other engine with the studio splash values, and `Brand~/README.md` has the studio splash, logo and credits rules. Unity ignores folders ending in `~`, so these ride along without touching a Unity project.

- **Godot 4:** copy `Godot~/addons/hh_studio` into the game's `addons/` from a release tag, and record the tag in the game's `shared.json` as `"hh-design-system": "<tag>"`. Show the splash first:
  ```gdscript
  const HHSplash := preload("res://addons/hh_studio/hh_splash.gd")
  var splash := HHSplash.create(null)  # or a sized Russell studio-host texture
  add_child(splash)  # any root: it draws on its own canvas layer
  await splash.finished
  ```
- **Unity:** the tokens are `Runtime/Styles/hh-tokens.uss` and `HHTheme`. The splash component is planned and needs a Unity compile and play check before it ships.
- **Web builds, both engines:** call `HHWebPage.MarkReady()` in Unity, or `preload("res://addons/hh_studio/hh_web_page.gd").mark_ready()` in Godot, once the first screen can be used; shipwright's `web-check --ready-marker` waits for it, and its `web-phone` fits the page to a phone.
- **Check:** `bash Tools~/verify.sh` runs `Tools~/check.mjs`, both check test files, `Tools~/check-tokens.mjs` and the Godot tests (Node and a Godot 4.7 binary as `godot` or `GODOT`).

## Licence
MIT. Built by [Hooton Heroics](https://hootonheroics.com).
