// Runs check.mjs against a clean copy of the package and against copies broken one way each.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const check = join(root, "Tools~", "check.mjs");

function run(breakIt) {
  const dir = mkdtempSync(join(tmpdir(), "hh-check-"));
  try {
    cpSync(root, dir, { recursive: true, filter: (src) => !src.includes(`${join(root, ".git")}`) });
    breakIt(dir);
    const result = spawnSync(process.execPath, [check], { cwd: dir, encoding: "utf8" });
    return { code: result.status, out: result.stdout + result.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const append = (dir, file, text) => {
  const path = join(dir, file);
  writeFileSync(path, readFileSync(path, "utf8") + text);
};
const edit = (dir, file, from, to) => {
  const path = join(dir, file);
  const text = readFileSync(path, "utf8");
  assert.ok(text.includes(from), `${file} has no ${from}`);
  writeFileSync(path, text.replace(from, to));
};

const cases = [
  ["clean package passes", () => {}, 0, /tokens match HHTheme/],
  ["asset without a .meta", (d) => unlinkSync(join(d, "Runtime/HHButton.cs.meta")), 1, /HHButton\.cs: no \.meta/],
  ["new top-level folder without a .meta", (d) => { cpSync(join(d, "README.md"), join(d, "docs/x.md"), { recursive: true }); }, 1, /docs: no \.meta/],
  ["two .meta files share a guid", (d) => cpSync(join(d, "Editor.meta"), join(d, "Runtime.meta")), 1, /guid also used by/],
  [".meta without a guid", (d) => writeFileSync(join(d, "README.md.meta"), "fileFormatVersion: 2\n"), 1, /README\.md\.meta: no guid/],
  ["colour drifts", (d) => edit(d, "Runtime/HHTheme.cs", "0x82, 0x57, 0xFF, 0xFF", "0x80, 0x57, 0xFF, 0xFF"), 1, /--hh-color-violet is #8257FF/],
  ["alpha drifts", (d) => edit(d, "Runtime/HHTheme.cs", "0xF3, 0xF3, 0xFB, 0x9E", "0xF3, 0xF3, 0xFB, 0xA0"), 1, /--hh-color-text-dim/],
  ["size drifts", (d) => edit(d, "Runtime/HHTheme.cs", "radiusSm = 6f", "radiusSm = 7f"), 1, /--hh-radius-sm is 6px but HHTheme\.radiusSm is 7/],
  ["token with no field", (d) => edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-space-1: 4px;", "--hh-space-1: 4px;\n    --hh-space-8: 32px;"), 1, /--hh-space-8: no HHTheme\.space8/],
  ["field with no token", (d) => edit(d, "Runtime/Styles/hh-tokens.uss", "    --hh-space-1: 4px;\n", ""), 1, /HHTheme\.space1 has no matching token/],
  ["unparsable colour", (d) => edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-color-teal: #45D6C4;", "--hh-color-teal: teal;"), 1, /--hh-color-teal: can't parse teal/],
  ["size not in px", (d) => edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-space-2: 8px;", "--hh-space-2: 8em;"), 1, /--hh-space-2: can't parse 8em/],
  ["commented-out token is ignored", (d) => edit(d, "Runtime/Styles/hh-tokens.uss", ":root {", ":root {\n    /* --hh-space-9: 36px; */"), 0, /tokens match HHTheme/],
  [".meta with Windows line endings", (d) => writeFileSync(join(d, "README.md.meta"), readFileSync(join(d, "README.md.meta"), "utf8").replace(/\n/g, "\r\n")), 0, /tokens match HHTheme/],
  [".meta on disk but not committed", (d) => {
    const git = (...args) => assert.equal(spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: d }).status, 0);
    git("init", "-q");
    git("add", "-A");
    git("rm", "-q", "--cached", "Runtime/HHButton.cs.meta");
  }, 1, /Runtime\/HHButton\.cs\.meta: not committed/],
  ["contrast below AA fails", (d) => {
    edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-color-text-dim: rgba(243, 243, 251, 0.62);", "--hh-color-text-dim: rgba(243, 243, 251, 0.30);");
    edit(d, "Runtime/HHTheme.cs", "0xF3, 0xF3, 0xFB, 0x9E", "0xF3, 0xF3, 0xFB, 0x4C");
  }, 1, /Dim text on a card: text-dim on surface is [\d.]+:1, needs 4\.5/],
  ["accepted pair is reported, not failed", () => {}, 0, /accepted: Empty track of a slider, progress bar, segmented bar or scroller against a card: track on surface is 1\.39:1, needs 3 \(accepted by the owner/],
  ["pair naming an unknown token fails", (d) => edit(d, "Tools~/contrast.json", '"text": "focus"', '"text": "focs"'), 1, /Focus ring against a card: no token --hh-color-focs/],
  ["blended ratio is measured", (d) => {
    edit(d, "Runtime/Styles/hh-tokens.uss", "rgba(130, 87, 255, 0.22)", "rgba(130, 87, 255, 0.28)");
    edit(d, "Runtime/HHTheme.cs", "0x82, 0x57, 0xFF, 0x38", "0x82, 0x57, 0xFF, 0x47");
  }, 1, /Ghost button text, hovered: violet-light on violet-ghost-hover is 4\.4\d:1, needs 4\.5/],
  ["3:1 minimum applies to the focus ring", (d) => {
    edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-color-focus: #45D6C4;", "--hh-color-focus: #3A3D70;");
    edit(d, "Runtime/HHTheme.cs", "focus = new Color32(0x45, 0xD6, 0xC4, 0xFF)", "focus = new Color32(0x3A, 0x3D, 0x70, 0xFF)");
  }, 1, /Focus ring against a card: focus on surface is [\d.]+:1, needs 3$/m],
  ["accepted pair getting worse fails", (d) => {
    edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-color-track: #2E3166;", "--hh-color-track: #24264D;");
    edit(d, "Runtime/HHTheme.cs", "track = new Color32(0x2E, 0x31, 0x66, 0xFF)", "track = new Color32(0x24, 0x26, 0x4D, 0xFF)");
  }, 1, /Empty track of .*fell below its accepted 1\.39/],
  ["accepted pair that now passes fails", (d) => {
    edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-color-track: #2E3166;", "--hh-color-track: #6A6FB0;");
    edit(d, "Runtime/HHTheme.cs", "track = new Color32(0x2E, 0x31, 0x66, 0xFF)", "track = new Color32(0x6A, 0x6F, 0xB0, 0xFF)");
  }, 1, /Empty track of .*passes now, drop its accepted entry/],
  ["accepted without a ratio fails", (d) => edit(d, "Tools~/contrast.json", '"accepted": { "ratio": 1.39,', '"accepted": "palette from 0.1", "was": {'), 1, /Empty track of .*: accepted needs a numeric ratio and a why/],
  ["pair missing a key fails readably", (d) => edit(d, "Tools~/contrast.json", '{ "use": "Body text on the page", "text": "text", "on": "bg" }', '{ "use": "Body text on the page", "text": "text" }'), 1, /Body text on the page: needs both text and on/],
  ["translucent background without over fails", (d) => edit(d, "Tools~/contrast.json", ', "over": "surface" }', " }"), 1, /Ghost button text: violet-ghost is translucent, say what it sits over/],
  ["stylesheet using an undefined token fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "background-color: var(--hh-color-surface);", "background-color: var(--hh-color-surfce);"), 1, /hh-components\.uss: var\(--hh-color-surfce\) is not a token/],
  ["class with no rule fails", (d) => edit(d, "Runtime/HHProgressBar.cs", '"hh-progress-bar"', '"hh-progress-meter"'), 1, /HHProgressBar\.cs: UssClassName "hh-progress-meter" has no rule/],
  ["control with no test fails", (d) => {
    cpSync(join(d, "Runtime/HHToggle.cs"), join(d, "Runtime/HHSwitch.cs"));
    cpSync(join(d, "Runtime/HHToggle.cs.meta"), join(d, "Runtime/HHSwitch.cs.meta"));
    edit(d, "Runtime/HHSwitch.cs.meta", /guid: \w+/.exec(readFileSync(join(d, "Runtime/HHSwitch.cs.meta"), "utf8"))[0], "guid: 0123456789abcdef0123456789abcdef");
    edit(d, "Runtime/HHSwitch.cs", "public partial class HHToggle", "public partial class HHSwitch");
  }, 1, /HHSwitch\.cs: HHSwitch has no EditMode test/],
  ["ghost rule removed fails, though .hh-button remains", (d) => {
    edit(d, "Runtime/Styles/hh-components.uss", ".hh-button.hh-button--ghost:hover:active {", ".hh-button.hh-button-ghostly:hover:active {");
    edit(d, "Runtime/Styles/hh-components.uss", ".hh-button.hh-button--ghost:hover {", ".hh-button.hh-button-ghostly:hover {");
    edit(d, "Runtime/Styles/hh-components.uss", ".hh-button.hh-button--ghost {", ".hh-button.hh-button-ghostly {");
  }, 1, /HHButton\.cs: GhostUssClassName "hh-button--ghost" has no rule/],
  ["undefined token inside a comment is ignored", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", "/* var(--hh-nothing) */\n.hh-card {"), 0, /controls referenced/],
  ["undefined token with a fallback fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "background-color: var(--hh-color-surface);", "background-color: var(--hh-color-surfce, #000);"), 1, /var\(--hh-color-surfce\) is not a token/],
  ["control named only in a test comment fails", (d) => {
    edit(d, "Tests/Editor/ControlTests.cs", "new HHTextField().ClassListContains(HHTextField.UssClassName)", 'new TextField().ClassListContains("hh-text-field")');
    edit(d, "Tests/Editor/ControlTests.cs", 'root.Q<HHTextField>("text-field")', '/* HHTextField */ root.Q<TextField>("text-field")');
  }, 1, /HHTextField\.cs: HHTextField has no EditMode test/],
  ["control declared with extra attributes is still found", (d) => {
    cpSync(join(d, "Runtime/HHToggle.cs"), join(d, "Runtime/HHSwitch.cs"));
    cpSync(join(d, "Runtime/HHToggle.cs.meta"), join(d, "Runtime/HHSwitch.cs.meta"));
    edit(d, "Runtime/HHSwitch.cs.meta", /guid: \w+/.exec(readFileSync(join(d, "Runtime/HHSwitch.cs.meta"), "utf8"))[0], "guid: fedcba9876543210fedcba9876543210");
    edit(d, "Runtime/HHSwitch.cs", "[UxmlElement]\n    public partial class HHToggle", "[UxmlElement(\"switch\")]\n    [System.Serializable]\n    public sealed partial class HHSwitch");
  }, 1, /HHSwitch\.cs: HHSwitch has no EditMode test/],
  ["duration drifts", (d) => edit(d, "Runtime/HHTheme.cs", "durationFast = 0.12f", "durationFast = 0.15f"), 1, /--hh-duration-fast is 0\.12s but HHTheme\.durationFast is 0\.15/],
  ["duration in ms matches seconds", (d) => edit(d, "Runtime/Styles/hh-tokens.uss", "--hh-duration-normal: 0.2s;", "--hh-duration-normal: 200ms;"), 0, /tokens match HHTheme/],
  ["easing drifts", (d) => edit(d, "Runtime/HHTheme.cs", '"ease-out"', '"linear"'), 1, /--hh-easing-standard is ease-out but HHTheme\.easingStandard is linear/],
  ["// inside a stylesheet url() doesn't hide a bad token", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {\n", '.hh-card {\n    background-image: url("project://database/x.png"); color: var(--hh-color-nope);\n'), 1, /var\(--hh-color-nope\) is not a token/],
  ["a rule missing its closing brace fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    border-radius: var(--hh-radius-lg);\n    padding: var(--hh-space-6);\n}\n", "    border-radius: var(--hh-radius-lg);\n    padding: var(--hh-space-6);\n"), 1, /a rule opens inside another rule; a closing brace is missing above/],
  ["a misspelt property fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    background-color: var(--hh-color-surface);\n    border-radius: var(--hh-radius-lg);", "    background-colour: var(--hh-color-surface);\n    border-radius: var(--hh-radius-lg);"), 1, /unknown property background-colour/],
  ["a declaration without a colon fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    padding: var(--hh-space-6);\n}", "    padding var(--hh-space-6);\n}"), 1, /"padding var\(--hh-space-6\)" isn't a property: value pair/],
  ["a missing last semicolon fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    padding: var(--hh-space-6);\n}", "    padding: var(--hh-space-6)\n}"), 1, /the last declaration has no semicolon/],
  ["a stray closing brace fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", "}\n.hh-card {"), 1, /a closing brace with no rule open/],

  ["a semicolon or brace inside a quoted url passes", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", '.hh-logo {\n    background-image: url("data:image/png;base64,AA}A");\n}\n\n.hh-card {'), 0, /controls referenced/],
  ["a bad declaration is reported at its own line", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    border-radius: var(--hh-radius-lg);\n    padding: var(--hh-space-6);\n}\n\n.hh-card__title", "    border-radius: var(--hh-radius-lg);\n    paddin: var(--hh-space-6);\n}\n\n.hh-card__title"), 1, /hh-components\.uss:7: unknown property paddin/],
  ["a rule with no selector fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", "{\n}\n\n.hh-card {"), 1, /a rule has no selector/],
  ["a rule never closed fails", (d) => { const p = join(d, "Runtime/Styles/hh-components.uss"); writeFileSync(p, readFileSync(p, "utf8") + "\n.hh-open {\n    color: red;\n"); }, 1, /1 rule\(s\) never closed/],
  ["text after the last rule fails", (d) => { const p = join(d, "Runtime/Styles/hh-components.uss"); writeFileSync(p, readFileSync(p, "utf8") + "\nstray"); }, 1, /"stray" after the last rule isn't an @import/],
  ["a stray semicolon between rules fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", "foo;\n.hh-card {"), 1, /"foo" before a rule isn't an @import/],
  ["custom properties and an empty rule pass", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", ".hh-empty {\n}\n\n.hh-local {\n    --hh-local-gap: 4px;\n}\n\n.hh-card {"), 0, /controls referenced/],
  ["an @import missing its semicolon before a rule fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", '@import url("x.uss")\n.hh-card {'), 1, /an @import runs into a rule; it needs a semicolon/],
  ["an unterminated quote fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-card {", '.hh-quote {\n    background-image: url("x.png);\n}\n\n.hh-card {'), 1, /never closed|after the last rule/],
  ["a theme missing a token fails", (d) => edit(d, "Runtime/Styles/hh-tokens-high-contrast.uss", "    --hh-space-1: 4px;\n", ""), 1, /hh-tokens-high-contrast\.uss: no --hh-space-1/],
  ["a theme with an extra token fails", (d) => edit(d, "Runtime/Styles/hh-tokens-high-contrast.uss", "    --hh-space-1: 4px;", "    --hh-space-1: 4px;\n    --hh-space-9: 36px;"), 1, /--hh-space-9 isn't a token in hh-tokens\.uss/],
  ["a pair accepted in the default theme must pass in another", (d) => edit(d, "Runtime/Styles/hh-tokens-high-contrast.uss", "--hh-color-button: #5225C8;", "--hh-color-button: #8257FF;"), 1, /Button text \[high-contrast\]: on-button on button is [\d.]+:1, needs 4\.5/],
  ["a light theme pair below AA fails", (d) => edit(d, "Runtime/Styles/hh-tokens-light.uss", "--hh-color-teal: #074038;", "--hh-color-teal: #2FA594;"), 1, /Slider handle against its track \[light\]: teal on track is [\d.]+:1, needs 3/],
  ["a theme without its theme sheet fails", (d) => unlinkSync(join(d, "Runtime/Styles/hh-theme-high-contrast.tss")), 1, /hh-tokens-high-contrast\.uss: no hh-theme-high-contrast\.tss importing it/],
  ["a theme defining a token twice fails", (d) => edit(d, "Runtime/Styles/hh-tokens-high-contrast.uss", "    --hh-space-1: 4px;", "    --hh-space-1: 4px;\n    --hh-space-1: 5px;"), 1, /a token is defined twice/],
  ["a theme value that doesn't parse fails", (d) => edit(d, "Runtime/Styles/hh-tokens-high-contrast.uss", "--hh-color-teal: #5EEAD4;", "--hh-color-teal: teal;"), 1, /hh-tokens-high-contrast\.uss: --hh-color-teal: can't parse teal/],
  ["the settings sample dropping a control fails", (d) => {
    const p = join(d, "Samples~/Settings/SettingsMenu.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHSlider/g, "Slider"));
  }, 1, /SettingsMenu\.cs: doesn't use HHSlider/],
  ["the settings sample dropping the radio group fails", (d) => {
    const p = join(d, "Samples~/Settings/SettingsMenu.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHRadioGroup/g, "RadioButtonGroup"));
  }, 1, /SettingsMenu\.cs: doesn't use HHRadioGroup/],
  ["the settings sample dropping the stepper fails", (d) => {
    const p = join(d, "Samples~/Settings/SettingsMenu.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHStepper/g, "DropdownField"));
  }, 1, /SettingsMenu\.cs: doesn't use HHStepper/],
  ["the settings sample dropping the foldout fails", (d) => {
    const p = join(d, "Samples~/Settings/SettingsMenu.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHFoldout/g, "Foldout"));
  }, 1, /SettingsMenu\.cs: doesn't use HHFoldout/],
  ["the HUD sample dropping a control fails", (d) => {
    const p = join(d, "Samples~/HUD/HudOverlay.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHSegmentedBar/g, "ProgressBar").replace("Segments = MaxLives, Tone = HHTone.Peach", "").replace("lives.Filled = livesLeft;", ""));
  }, 1, /HudOverlay\.cs: doesn't use HHSegmentedBar/],
  ["the pause menu sample dropping a control fails", (d) => {
    const p = join(d, "Samples~/PauseMenu/PauseMenu.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHHoldButton/g, "Button"));
  }, 1, /PauseMenu\.cs: doesn't use HHHoldButton/],
  ["the pause menu sample dropping its key hint fails", (d) => {
    const p = join(d, "Samples~/PauseMenu/PauseMenu.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHKeyHint/g, "Label"));
  }, 1, /PauseMenu\.cs: doesn't use HHKeyHint/],
  ["the HUD sample dropping its card fails", (d) => {
    const p = join(d, "Samples~/HUD/HudOverlay.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace("new HHCard { Title = PlayerName }", "new VisualElement()"));
  }, 1, /HudOverlay\.cs: doesn't use HHCard/],
  ["the HUD sample dropping its key hint fails", (d) => {
    const p = join(d, "Samples~/HUD/HudOverlay.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHKeyHint/g, "Label"));
  }, 1, /HudOverlay\.cs: doesn't use HHKeyHint/],
  ["a listed sample that's been deleted fails", (d) => rmSync(join(d, "Samples~/Settings"), { recursive: true }), 1, /sample "Settings" path Samples~\/Settings is missing/],
  ["removing one of several uses from the gallery passes", (d) => edit(d, "Editor/HHGallery.cs", "            badges.Add(new HHBadge { Dot = true });\n", "            badges.Add(new Label());\n"), 0, /controls referenced/],
  ["a control never in the gallery fails", (d) => {
    const p = join(d, "Editor/HHGallery.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/HHSegmentedBar/g, "VisualElement").replace("Segments = 5, Filled = 3, Tone = HHTone.Peach", ""));
  }, 1, /HHSegmentedBar\.cs: HHSegmentedBar isn't in the gallery/],
  ["a control with no reference section fails", (d) => edit(d, "Documentation~/components.md", "## HHToggle\n", "## Toggle notes\n"), 1, /HHToggle\.cs: HHToggle has no section in Documentation~\/components\.md/],
  ["a reference section for no control fails", (d) => edit(d, "Documentation~/components.md", "## HHToggle\n", "## HHToggle\n\n## HHSwitch\n"), 1, /section HHSwitch has no matching control/],
  ["a class missing from the reference fails", (d) => edit(d, "Documentation~/components.md", ", `.hh-button--ghost`", ""), 1, /HHButton's Classes list is missing \.hh-button--ghost/],
  ["a class named only in prose fails", (d) => edit(d, "Documentation~/components.md", ", `.hh-dialog--open`", ""), 1, /HHDialog's Classes list is missing \.hh-dialog--open/],
  ["a modifier named only as a longer class fails", (d) => edit(d, "Documentation~/components.md", "`.hh-badge--dot`", "`.hh-badge--dotted`"), 1, /HHBadge's Classes list is missing \.hh-badge--dot$/m],
  ["a class the control doesn't have fails", (d) => edit(d, "Documentation~/components.md", "`.hh-button--ghost`", "`.hh-button--ghost`, `.hh-button--huge`"), 1, /HHButton's Classes list names \.hh-button--huge, which it doesn't have/],
  ["an attribute missing from the reference fails", (d) => edit(d, "Documentation~/components.md", "`require-choice` (bool", "`requireChoice` (bool"), 1, /HHDialog's Attributes list is missing require-choice/],
  ["an attribute named only in prose fails", (d) => edit(d, "Documentation~/components.md", "  - `segments` (int, default 5): How many segments, 1 to 50.\n", ""), 1, /HHSegmentedBar's Attributes list is missing segments/],
  ["an attribute the control doesn't have fails", (d) => edit(d, "Documentation~/components.md", "  - `dot` (bool", "  - `glow` (bool, default false): Gone.\n  - `dot` (bool"), 1, /HHBadge's Attributes list names glow, which it doesn't have/],
  ["an attribute with its own name or a second mark is read", (d) => {
    edit(d, "Runtime/HHToastStack.cs", "        [UxmlAttribute]\n        public int MaxVisible", "        [UxmlAttribute(\"limit\")]\n        [System.ComponentModel.Description(\"x\")]\n        public int MaxVisible");
  }, 1, /HHToastStack's Attributes list is missing limit\n.*names max-visible, which it doesn't have/],
  ["a token a control's rules use, missing from its section, fails", (d) => edit(d, "Documentation~/components.md", "`--hh-color-scrim`, ", ""), 1, /HHDialog's Tokens list is missing --hh-color-scrim/],
  ["a token a control's rules don't use fails", (d) => edit(d, "Documentation~/components.md", "`--hh-space-4`", "`--hh-space-4`, `--hh-space-9`"), 1, /HHTabs's Tokens list names --hh-space-9, which it doesn't have/],
  ["a modifier missing a token of its kind fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    --hh-duration-normal: 0s;\n", ""), 1, /\.hh-reduced-motion doesn't set --hh-duration-normal/],
  ["a large-text size off the 1.25 scale fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "--hh-font-size-md: 18px;", "--hh-font-size-md: 16px;"), 1, /\.hh-large-text sets --hh-font-size-md to 16px, expected 18px/],
  ["a modifier setting a token outside its kind fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    --hh-duration-normal: 0s;\n", "    --hh-duration-normal: 0s;\n    --hh-space-1: 0px;\n"), 1, /\.hh-reduced-motion sets --hh-space-1, outside its kind/],
  ["a modifier setting something that isn't a token fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", "    --hh-font-size-xl: 35px;\n", "    --hh-font-size-xl: 35px;\n    --hh-font-size-huge: 50px;\n"), 1, /\.hh-large-text sets --hh-font-size-huge, which isn't a token/],
  ["a second modifier rule fails", (d) => { const p = join(d, "Runtime/Styles/hh-components.uss"); writeFileSync(p, readFileSync(p, "utf8") + "\n.hh-reduced-motion {\n    --hh-duration-fast: 1s;\n}\n"); }, 1, /2 standalone \.hh-reduced-motion rules, needs exactly 1/],
  ["a focusable control with no focus rule fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-icon-button:focus {", ".hh-icon-button:checked {"), 1, /HHIconButton\.cs: HHIconButton can take focus \(a Button\) but no :focus rule/],
  ["a list whose own ring is gone fails, though its scroller shows focus", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-list-view:focus {", ".hh-list-view:hover {"), 1, /HHListView\.cs: HHListView can take focus \(a ListView\)/],
  ["another control's focus nested in a scroll view doesn't count for it", (d) => {
    edit(d, "Runtime/Styles/hh-components.uss", ".hh-scroll-view .unity-scroller .unity-slider:focus .unity-base-slider__dragger,", ".hh-scroll-view .unity-scroller .hh-button:focus .unity-base-slider__dragger,");
  }, 1, /HHScrollView\.cs: HHScrollView can take focus/],
  ["a scroll view without a focused scroller rule fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-scroll-view .unity-scroller .unity-slider:focus .unity-base-slider__dragger,", ".hh-scroll-view .unity-scroller .unity-slider:hover .unity-base-slider__dragger,"), 1, /HHScrollView\.cs: HHScrollView can take focus \(a ScrollView\)/],
  ["a focus rule on a part of the control passes", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-button:focus {", ".hh-button .unity-text-element:focus {"), 0, /controls referenced/],
  ["a focus rule written inside another control doesn't count", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-button:focus {", ".hh-dialog .hh-button:focus {"), 1, /HHButton can take focus \(a Button\) but no :focus rule/],
  ["a focus rule on a variant only doesn't count", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-button:focus {", ".hh-button--ghost:focus {"), 1, /HHButton can take focus/],
  ["a :not(:focus) rule doesn't count", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-button:focus {", ".hh-button:not(:focus) {"), 1, /HHButton can take focus/],
  ["a control on an unlisted base fails", (d) => edit(d, "Runtime/HHBadge.cs", "public partial class HHBadge : Label", "public partial class HHBadge : Image"), 1, /HHBadge's base Image isn't listed/],
  ["a guide's UXML using documented attributes passes", (d) => append(d, "Documentation~/index.md", "\n```xml\n<hh:HHButton text=\"Play\" ghost=\"true\" name=\"play\" />\n```\n"), 0, /controls referenced/],
  ["a guide's UXML naming an unknown hh element fails", (d) => append(d, "Documentation~/index.md", "\n```xml\n<hh:HHSwitch />\n```\n"), 1, /Documentation~\/index\.md:\d+: hh:HHSwitch isn't in the component reference/],
  ["a guide's UXML with a misspelt attribute fails", (d) => append(d, "Documentation~/index.md", "\n```xml\n<hh:HHButton text=\"Back\" ghots=\"true\" />\n```\n"), 1, /hh:HHButton has no ghots attribute/],
  ["a guide's UXML in a loosely written fence is still checked", (d) => append(d, "Documentation~/index.md", "\n  ```XML  \n  <hh:HHSwitch />\n  ```\n"), 1, /hh:HHSwitch isn't in the component reference/],
  ["a guide's UXML may use its Unity base's attributes", (d) => append(d, "Documentation~/index.md", "\n```uxml\n<hh:HHSlider label=\"Volume\" show-input-field=\"true\" binding-path=\"volume\" />\n```\n"), 0, /controls referenced/],
  ["an = or > inside a value isn't read as an attribute", (d) => append(d, "Documentation~/index.md", "\n```xml\n<hh:HHButton text=\"a=b > c\" ghots=\"true\" />\n```\n"), 1, /hh:HHButton has no ghots attribute/],
  ["a fence shown inside a longer fence isn't checked", (d) => append(d, "Documentation~/index.md", "\n````markdown\n```xml\n<hh:HHSwitch />\n```\n````\n"), 0, /controls referenced/],
  ["a misspelt attribute is reported at its own line", (d) => writeFileSync(join(d, "Documentation~/planted.md"), "```xml\n<hh:HHButton\n    text=\"Back\"\n    ghots=\"true\" />\n```\n"), 1, /planted\.md:4: hh:HHButton has no ghots/],
  ["a listed sample without a README fails", (d) => unlinkSync(join(d, "Samples~/HUD/README.md")), 1, /Samples~\/HUD: no README\.md/],
  ["a sample script its README doesn't name fails", (d) => writeFileSync(join(d, "Samples~/PauseMenu/PauseExtras.cs"), "public class PauseExtras { }\n"), 1, /Samples~\/PauseMenu\/README\.md: doesn't name PauseExtras\.cs/],
  ["a script named only inside a longer name fails", (d) => writeFileSync(join(d, "Samples~/PauseMenu/Menu.cs"), "public class Menu { }\n"), 1, /PauseMenu\/README\.md: doesn't name Menu\.cs/],
  ["a focusable control with no disabled rule fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-tabs.unity-tab-view:disabled,\n", ""), 1, /HHTabs\.cs: HHTabs can take focus but no :disabled rule/],
  ["a focusable control the gallery never disables fails", (d) => edit(d, "Editor/HHGallery.cs", "            lockedList.SetEnabled(false);\n", ""), 1, /HHListView\.cs: HHListView is never built disabled in the gallery/],
  ["a control left out of the single-fade rule fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-tabs.unity-tab-view:disabled .hh-stepper,\n", ""), 1, /a \.hh-stepper inside a disabled \.hh-tabs fades twice/],
  ["a fade written across two compounds fails", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-icon-button:disabled {", ".hh-card .hh-badge:disabled {\n    opacity: 0.4;\n}\n\n.hh-icon-button:disabled {"), 1, /`\.hh-card \.hh-badge:disabled` fades on :disabled across two compounds/],
  ["a new fading control must join the single-fade rule", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-icon-button:disabled {", ".hh-badge:disabled {\n    opacity: 0.4;\n}\n\n.hh-icon-button:disabled {"), 1, /a \.hh-badge inside a disabled \.hh-foldout fades twice/],
  ["a disabled control is matched by type, not variable name", (d) => {
    const p = join(d, "Editor/HHGallery.cs");
    writeFileSync(p, readFileSync(p, "utf8").replace(/\bstepper\b/g, "lockedPicker"));
  }, 0, /controls referenced/],
  ["a disable on a same-named variable elsewhere doesn't count", (d) => {
    edit(d, "Editor/HHGallery.cs", "            disabled.SetEnabled(false);\n", "");
    edit(d, "Editor/HHGallery.cs", "            iconButton.SetEnabled(false);\n", "            iconButton.SetEnabled(false);\n            var disabled = new Label();\n            disabled.SetEnabled(false);\n");
  }, 1, /HHButton\.cs: HHButton is never built disabled/],
  ["a disable written in a string doesn't count", (d) => edit(d, "Editor/HHGallery.cs", "            lockedList.SetEnabled(false);\n", "            var note = \"lockedList.SetEnabled(false);\";\n"), 1, /HHListView\.cs: HHListView is never built disabled/],
  ["a disabled control never added to the page doesn't count", (d) => edit(d, "Editor/HHGallery.cs", ", lockedTabs, lockedList, scroller }", ", lockedTabs, scroller }"), 1, /HHListView\.cs: HHListView is never built disabled/],
  ["a control declared with its type rather than var counts", (d) => edit(d, "Editor/HHGallery.cs", "var stepper = new HHStepper(", "HHStepper stepper = new HHStepper("), 0, /controls referenced/],
  ["a disabled rule on a child only doesn't count", (d) => edit(d, "Runtime/Styles/hh-components.uss", ".hh-list-view.unity-list-view:disabled,\n", ".hh-list-view:disabled .unity-label,\n"), 1, /HHListView\.cs: HHListView can take focus but no :disabled rule/],
  ["a typo in a reference example fails", (d) => edit(d, "Documentation~/components.md", '<hh:HHBadge count="3" />', '<hh:HHBadge cuont="3" />'), 1, /Documentation~\/components\.md:\d+: hh:HHBadge has no cuont attribute/],
  ["a reference example using an unknown element fails", (d) => edit(d, "Documentation~/components.md", '<hh:HHBadge count="3" />', '<hh:HHBadges count="3" />'), 1, /components\.md:\d+: hh:HHBadges isn't in the component reference/],
  ["a stale goal control count fails", (d) => {
    const p = join(d, "GOAL.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/^(\| Controls with a UXML element \|.*\| )\d+( \|)$/m, (_, head, tail) => `${head}18${tail}`));
  }, 1, /GOAL\.md: "Controls with a UXML element" says 18, the repo has \d+/],
  ["a stale goal contrast count fails", (d) => {
    const p = join(d, "GOAL.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/(\| Contrast pairs below AA \|[^|]*\| )\d+ of \d+/, (_, head) => `${head}2 of 80`));
  }, 1, /GOAL\.md: "Contrast pairs below AA" says 2 of 80/],
  ["a missing goal row fails", (d) => {
    const p = join(d, "GOAL.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/^\| Tokens \|.*\n/m, ""));
  }, 1, /GOAL\.md: no Numbers row "Tokens"/],
];

let failed = 0;
for (const [name, breakIt, code, pattern] of cases) {
  const got = run(breakIt);
  const ok = got.code === code && pattern.test(got.out);
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: exit ${got.code}, ${got.out.trim()}`}`);
  if (!ok) {
    failed += 1;
  }
}
console.log(`${cases.length - failed}/${cases.length} passed`);
process.exit(failed > 0 ? 1 : 0);
