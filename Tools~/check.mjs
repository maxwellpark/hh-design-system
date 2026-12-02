// Fails on an asset without a .meta (Unity skips it in a git install) or HHTheme drifting from the tokens.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { allowedAttributes, classConstants, contrast, elements, fencedBlocks, parseColour, parseToken, readColours, stripComments, tokenList } from "./lib/design.mjs";

// Unity ignores hidden names and names ending in ~, and never imports a .meta itself
const imported = (name) => !name.startsWith(".") && !name.endsWith("~") && !name.endsWith(".meta");
const roots = readdirSync(".").filter(imported);
const problems = [];

// A .meta that exists on disk but was never committed still leaves the asset out of a git install
const listed = spawnSync("git", ["ls-files", "-z"], { encoding: "utf8" });
const tracked = listed.status === 0 ? new Set(listed.stdout.split("\0").filter(Boolean)) : null;
const slashed = (path) => path.replaceAll("\\", "/");
const isTracked = (path) => [...tracked].some((file) => file === slashed(path) || file.startsWith(`${slashed(path)}/`));

function walk(path) {
  if (!existsSync(`${path}.meta`)) {
    problems.push(`${path}: no .meta`);
  } else if (tracked && isTracked(path) && !tracked.has(`${slashed(path)}.meta`)) {
    problems.push(`${path}.meta: not committed`);
  }
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path).filter(imported)) {
      walk(join(path, name));
    }
  }
}

const guids = new Map();
function collectGuids(path) {
  if (!existsSync(path)) {
    return;
  }
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path)) {
      if (!name.startsWith(".") && !name.endsWith("~")) {
        collectGuids(join(path, name));
      }
    }
    return;
  }
  if (!path.endsWith(".meta")) {
    return;
  }
  const guid = readFileSync(path, "utf8").match(/^guid: ([0-9a-f]{32})\r?$/m)?.[1];
  if (!guid) {
    problems.push(`${path}: no guid`);
  } else if (guids.has(guid)) {
    problems.push(`${path}: guid also used by ${guids.get(guid)}`);
  } else {
    guids.set(guid, path);
  }
}

for (const root of roots) {
  walk(root);
  collectGuids(`${root}.meta`);
  if (statSync(root).isDirectory()) {
    collectGuids(root);
  }
}

// Unity serializes fields by name, so 0.1's `background` keeps its name to keep saved themes
const aliases = { "color-bg": "background" };
const fieldFor = (token) =>
  aliases[token] ?? token.replace(/^color-/, "").replace(/-(\w)/g, (_, c) => c.toUpperCase());


const byte = (s) => parseInt(s.trim(), s.trim().startsWith("0x") ? 16 : 10);
const theme = readFileSync("Runtime/HHTheme.cs", "utf8");
const fields = new Map();
for (const m of theme.matchAll(/public Color (\w+) = new Color32\(([^)]*)\);/g)) {
  fields.set(m[1], { type: "colour", value: m[2].split(",").map(byte) });
}
for (const m of theme.matchAll(/public float (\w+) = ([\d.]+)f;/g)) {
  fields.set(m[1], { type: "number", value: +m[2] });
}
for (const m of theme.matchAll(/public string (\w+) = "([^"]*)";/g)) {
  fields.set(m[1], { type: "keyword", value: m[2] });
}


const uss = readFileSync("Runtime/Styles/hh-tokens.uss", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = tokenList(uss);
const mirrored = new Set();
for (const [name, raw] of tokens) {
  const field = fieldFor(name);
  const f = fields.get(field);
  mirrored.add(field);
  if (!f) {
    problems.push(`--hh-${name}: no HHTheme.${field}`);
    continue;
  }
  const want = parseToken(name, raw);
  if (want === null) {
    problems.push(`--hh-${name}: can't parse ${raw}`);
  } else if (f.type === "colour" ? !Array.isArray(want) || want.some((c, i) => c !== f.value[i]) : f.value !== want) {
    problems.push(`--hh-${name} is ${raw} but HHTheme.${field} is ${f.value}`);
  }
}
for (const field of fields.keys()) {
  if (!mirrored.has(field)) {
    problems.push(`HHTheme.${field} has no matching token`);
  }
}

// WCAG contrast for each pair in contrast.json, in every theme; translucent colours blend onto what they sit over

// The default theme may hold accepted exceptions; every other theme defines the same tokens and passes outright
const themeFiles = readdirSync("Runtime/Styles").filter((f) => /^hh-tokens-[\w-]+\.uss$/.test(f)).sort();
const themes = [{ name: "default", tokens }];
for (const file of themeFiles) {
  const text = readFileSync(join("Runtime/Styles", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const list = tokenList(text);
  const names = new Set(list.map(([name]) => name));
  if (names.size !== list.length) {
    problems.push(`${file}: a token is defined twice`);
  }
  const sheet = `hh-theme-${file.slice("hh-tokens-".length, -".uss".length)}.tss`;
  if (!existsSync(join("Runtime/Styles", sheet)) || !readFileSync(join("Runtime/Styles", sheet), "utf8").includes(`url("${file}")`)) {
    problems.push(`${file}: no ${sheet} importing it`);
  }
  for (const [name] of tokens) {
    if (!names.has(name)) {
      problems.push(`${file}: no --hh-${name}, which hh-tokens.uss defines`);
    }
  }
  for (const name of names) {
    if (!tokens.some(([n]) => n === name)) {
      problems.push(`${file}: --hh-${name} isn't a token in hh-tokens.uss`);
    }
  }
  for (const [name, raw] of list) {
    if (parseToken(name, raw) === null) {
      problems.push(`${file}: --hh-${name}: can't parse ${raw}`);
    }
  }
  themes.push({ name: file.slice("hh-tokens-".length, -".uss".length), tokens: list });
}

const accepted = [];
let pairs = 0;
const pairList = JSON.parse(readFileSync("Tools~/contrast.json", "utf8")).pairs;
for (const theme of themes) {
  const colours = readColours(theme.tokens);
  const isDefault = theme.name === "default";
  const where = isDefault ? "" : ` [${theme.name}]`;
  for (const pair of pairList) {
    const { problem, ratio } = contrast(pair, colours);
    if (problem) {
      problems.push(`${pair.use}${where}: ${problem}`);
      continue;
    }
    pairs += 1;
    const min = pair.min ?? 4.5;
    const shown = ratio.toFixed(2);
    const line = `${pair.use}${where}: ${pair.text} on ${pair.on} is ${shown}:1, needs ${min}`;
    // An accepted pair holds its recorded ratio, so it can't quietly get worse or outlive its reason
    if (isDefault && pair.accepted && (typeof pair.accepted.ratio !== "number" || typeof pair.accepted.why !== "string")) {
      problems.push(`${pair.use}: accepted needs a numeric ratio and a why`);
    } else if (isDefault && pair.accepted && ratio >= min) {
      problems.push(`${line}: passes now, drop its accepted entry`);
    } else if (isDefault && pair.accepted && Number(shown) < pair.accepted.ratio) {
      problems.push(`${line}, and fell below its accepted ${pair.accepted.ratio}`);
    } else if (isDefault && pair.accepted) {
      accepted.push(`accepted: ${line} (${pair.accepted.why})`);
    } else if (ratio < min) {
      problems.push(line);
    }
  }
}

// Every token a stylesheet uses is defined, every control's class has rules, and every control has a test
const styles = readdirSync("Runtime/Styles").filter((name) => /\.(uss|tss)$/.test(name));
const defined = new Set(tokens.map(([name]) => name));
for (const name of styles) {
  const text = stripComments(readFileSync(join("Runtime/Styles", name), "utf8"));
  for (const [, token] of text.matchAll(/var\(\s*--hh-([\w-]+)\s*[,)]/g)) {
    if (!defined.has(token)) {
      problems.push(`${name}: var(--hh-${token}) is not a token`);
    }
  }
}

const componentRules = stripComments(readFileSync("Runtime/Styles/hh-components.uss", "utf8"));
// The gallery's test names every control by design, so it can't stand in for a control's own test
const testSource = readdirSync("Tests/Editor")
  .filter((name) => name.endsWith(".cs") && name !== "GalleryTests.cs")
  .map((name) => stripComments(readFileSync(join("Tests/Editor", name), "utf8"), true))
  .join("\n");


// Every sample package.json lists must exist, with a README naming every script in its folder, so its setup steps can't
// miss one; the settings, HUD and pause menu samples must also use the controls those screens need
for (const sample of JSON.parse(readFileSync("package.json", "utf8")).samples ?? []) {
  if (!existsSync(sample.path)) {
    problems.push(`package.json: sample "${sample.displayName}" path ${sample.path} is missing`);
    continue;
  }
  const readmePath = join(sample.path, "README.md");
  if (!existsSync(readmePath)) {
    problems.push(`${sample.path}: no README.md`);
    continue;
  }
  const readme = readFileSync(readmePath, "utf8");
  for (const script of readdirSync(sample.path).filter((file) => file.endsWith(".cs"))) {
    // A whole name, so Menu.cs isn't found inside PauseMenu.cs
    if (!new RegExp(`(?<![\\w.-])${script.replace(/\./g, "\\.")}(?![\\w])`).test(readme)) {
      problems.push(`${readmePath}: doesn't name ${script}`);
    }
  }
}
const sampleControls = {
  "Samples~/Settings/SettingsMenu.cs": ["HHTabs", "HHToggle", "HHSlider", "HHDropdown", "HHTextField", "HHDialog", "HHToastStack", "HHAccessibility", "HHRadioGroup", "HHStepper", "HHFoldout"],
  "Samples~/HUD/HudOverlay.cs": ["HHProgressBar", "HHSegmentedBar", "HHBadge", "HHButton", "HHToastStack", "HHCard", "HHKeyHint"],
  "Samples~/PauseMenu/PauseMenu.cs": ["HHCard", "HHButton", "HHHoldButton", "HHToastStack", "HHKeyHint"],
};
for (const [path, needed] of Object.entries(sampleControls)) {
  const source = existsSync(path) ? stripComments(readFileSync(path, "utf8"), true) : null;
  for (const control of needed) {
    if (source !== null && !new RegExp(`\\b${control}\\b`).test(source)) {
      problems.push(`${path}: doesn't use ${control}`);
    }
  }
}

// The gallery must show every control
const gallery = existsSync("Editor/HHGallery.cs") ? stripComments(readFileSync("Editor/HHGallery.cs", "utf8"), true) : null;
let controls = 0;
for (const name of readdirSync("Runtime").filter((file) => file.endsWith(".cs"))) {
  const source = stripComments(readFileSync(join("Runtime", name), "utf8"), true);
  for (const [constant, className] of classConstants(source)) {
    if (className === undefined) {
      problems.push(`${name}: can't resolve ${constant}`);
    } else if (!new RegExp(`\\.${className}(?![\\w-])`).test(componentRules)) {
      problems.push(`${name}: ${constant} "${className}" has no rule in hh-components.uss`);
    }
  }
  const marked = [...source.matchAll(/\[\s*UxmlElement\b/g)].length;
  const declared = [...source.matchAll(/\[\s*UxmlElement\b[^\]]*\][\s\S]*?\bclass\s+(\w+)/g)].map((m) => m[1]);
  if (declared.length !== marked) {
    problems.push(`${name}: ${marked} [UxmlElement] marks but ${declared.length} classes found after them`);
  }
  for (const control of declared) {
    controls += 1;
    if (!new RegExp(`\\b${control}\\b`).test(testSource)) {
      problems.push(`${name}: ${control} has no EditMode test in Tests/Editor`);
    }
    if (gallery !== null && !new RegExp(`\\b${control}\\b`).test(gallery)) {
      problems.push(`${name}: ${control} isn't in the gallery, Editor/HHGallery.cs`);
    }
  }
}

// Every control built on a focusable Unity base shows focus. A rule counts when its selector starts with the control's own
// class (not a variant, not inside another control) and :focus sits on that element or the part right after it, as the tab
// headers' and radio choices' do. TabView stands for the headers HHTabs makes focusable, and ScrollView for its
// scrollers, which are sliders Unity puts in the tab order, and Foldout for its header toggle, which it hands focus
// to; HHDialog takes focus outside the tab
// order on purpose, on a base that isn't listed as focusable. A base in neither list fails, so a new one gets decided.
const focusableBases = new Set(["Button", "Toggle", "Slider", "DropdownField", "TextField", "RadioButtonGroup", "ListView", "TabView", "BaseField", "ScrollView", "Foldout"]);
const unfocusableBases = new Set(["VisualElement", "Label", "ProgressBar"]);
const focusSelectors = [...componentRules.matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(",")).map((sel) => sel.trim().split(/\s*>\s*|\s+/));
// Most controls show focus on themselves or the part right after; a scroll view shows it deeper, on a scroller's Unity
// part, so only it may, and only on a .unity-* compound, never on another control nested in it
const deepFocusBases = new Set(["ScrollView"]);
const isFocus = (c) => /:focus(?![\w-])/.test(c);
const showsFocus = (compounds, className, deep) =>
  !compounds.some((c) => c.includes(":not(")) &&
  new RegExp(`\\.${className}(?![\\w-])`).test(compounds[0]) &&
  (compounds.slice(0, 2).some(isFocus) || (deep && compounds.slice(2).some((c) => isFocus(c) && /^\.unity-/.test(c))));
for (const name of readdirSync("Runtime").filter((file) => file.endsWith(".cs"))) {
  const source = stripComments(readFileSync(join("Runtime", name), "utf8"), true);
  const own = classConstants(source).get("UssClassName");
  for (const [, control, base] of source.matchAll(/\[\s*UxmlElement\b[^\]]*\][\s\S]*?\bclass\s+(\w+)\s*:\s*(\w+)/g)) {
    if (!focusableBases.has(base) && !unfocusableBases.has(base)) {
      problems.push(`${name}: ${control}'s base ${base} isn't listed as focusable or not in check.mjs`);
    } else if (focusableBases.has(base) && !focusSelectors.some((compounds) => own && showsFocus(compounds, own, deepFocusBases.has(base)))) {
      problems.push(`${name}: ${control} can take focus (a ${base}) but no :focus rule in hh-components.uss shows it`);
    }
  }
}

// Every focusable control has a :disabled rule on its own class, and the gallery builds one disabled, so the look is seen.
// A disable counts when a variable declared once in the gallery (`var x = new HHType` or `HHType x = new`) is added to the
// page and has x.SetEnabled(false) called on it, outside string literals; a rule counts when it is a single compound
const disabledSelectors = [...componentRules.matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(",")).map((sel) => sel.trim().split(/\s*>\s*|\s+/));
const galleryDisabled = new Set();
if (gallery !== null) {
  const code = gallery.replace(/"(?:[^"\\\n]|\\.)*"/g, '""');
  const declarations = [...code.matchAll(/\b(?:var|(HH\w+))\s+(\w+)\s*=\s*new\s*(HH\w+)?/g)].map(([, declared, variable, built]) => ({ variable, type: built ?? declared }));
  for (const { variable, type } of declarations) {
    const once = declarations.filter((d) => d.variable === variable).length === 1;
    const disabled = new RegExp(`\\b${variable}\\.SetEnabled\\(\\s*false\\s*\\)`).test(code);
    const added = new RegExp(`\\.Add\\(\\s*${variable}\\s*\\)|new\\s+VisualElement\\[\\]\\s*\\{[^}]*\\b${variable}\\b`).test(code);
    if (type && once && disabled && added) {
      galleryDisabled.add(type);
    }
  }
}
for (const name of readdirSync("Runtime").filter((file) => file.endsWith(".cs"))) {
  const source = stripComments(readFileSync(join("Runtime", name), "utf8"), true);
  const own = classConstants(source).get("UssClassName");
  for (const [, control, base] of source.matchAll(/\[\s*UxmlElement\b[^\]]*\][\s\S]*?\bclass\s+(\w+)\s*:\s*(\w+)/g)) {
    if (!focusableBases.has(base) || !own) {
      continue;
    }
    const hasRule = disabledSelectors.some((compounds) => compounds.length === 1 && !compounds[0].includes(":not(") && new RegExp(`\\.${own}(?![\\w-])`).test(compounds[0]) && /:disabled(?![\w-])/.test(compounds[0]));
    if (!hasRule) {
      problems.push(`${name}: ${control} can take focus but no :disabled rule on its own class in hh-components.uss`);
    }
    if (gallery !== null && !galleryDisabled.has(control)) {
      problems.push(`${name}: ${control} is never built disabled in the gallery, Editor/HHGallery.cs (a uniquely named variable, added to the page, with SetEnabled(false))`);
    }
  }
}

// A control inside a disabled container fades once: every class with a single-compound :disabled rule under 1 opacity
// keeps opacity 1 under each container's :disabled compound, since Unity marks the container's descendants disabled too
const ruleBodies = [...componentRules.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selector, body]) => [selector.split(",").map((s) => s.trim()), body]);
const opacityOf = (body) => {
  const m = body.match(/(?:^|;|\s)opacity\s*:\s*([\d.]+)/);
  return m ? parseFloat(m[1]) : null;
};
const fadeCompounds = new Map();
for (const [selectors, body] of ruleBodies) {
  const opacity = opacityOf(body);
  for (const selector of selectors) {
    const compounds = selector.split(/\s*>\s*|\s+/);
    const own = compounds[0].match(/^\.(hh-[\w-]+)/);
    if (/:disabled(?![\w-])/.test(selector) && opacity !== null && opacity < 1 && compounds.length > 1) {
      problems.push(`hh-components.uss: \`${selector}\` fades on :disabled across two compounds; write a control's fade as one compound so the single-fade check sees it`);
    }
    if (compounds.length === 1 && own && /:disabled(?![\w-])/.test(compounds[0]) && opacity !== null && opacity < 1) {
      fadeCompounds.set(own[1], compounds[0]);
    }
  }
}
const fadeContainers = ["hh-foldout", "hh-tabs", "hh-list-view", "hh-scroll-view"];
const restored = new Set();
for (const [selectors, body] of ruleBodies) {
  if (opacityOf(body) !== 1) {
    continue;
  }
  for (const selector of selectors) {
    const compounds = selector.split(/\s+/);
    const inner = compounds.length === 2 && compounds[1].match(/^\.(hh-[\w-]+)$/);
    if (inner) {
      restored.add(`${compounds[0]} ${inner[1]}`);
    }
  }
}
for (const container of fadeContainers) {
  const outer = fadeCompounds.get(container);
  if (!outer) {
    problems.push(`hh-components.uss: container .${container} has no single-compound :disabled fade`);
    continue;
  }
  for (const control of fadeCompounds.keys()) {
    if (!restored.has(`${outer} ${control}`)) {
      problems.push(`hh-components.uss: a .${control} inside a disabled .${container} fades twice; add \`${outer} .${control}\` to the opacity: 1 rule`);
    }
  }
}

// Accessibility modifiers override every token of their kind, and only tokens: motion to 0s, type to 1.25x rounded
const modifiers = { "hh-reduced-motion": ["duration-", () => "0s"], "hh-large-text": ["font-size-", (raw) => `${Math.round(parseFloat(raw) * 1.25)}px`] };
for (const [className, [kind, expect]] of Object.entries(modifiers)) {
  const bodies = [...componentRules.matchAll(new RegExp(`(?:^|\\})\\s*\\.${className}\\s*\\{([^}]*)\\}`, "g"))].map((m) => m[1]);
  if (bodies.length !== 1) {
    problems.push(`hh-components.uss: ${bodies.length} standalone .${className} rules, needs exactly 1`);
    continue;
  }
  const body = bodies[0];
  const set = new Map([...body.matchAll(/--hh-([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
  for (const [name, raw] of tokens.filter(([n]) => n.startsWith(kind))) {
    if (!set.has(name)) {
      problems.push(`hh-components.uss: .${className} doesn't set --hh-${name}`);
    } else if (set.get(name) !== expect(raw)) {
      problems.push(`hh-components.uss: .${className} sets --hh-${name} to ${set.get(name)}, expected ${expect(raw)}`);
    }
  }
  for (const name of set.keys()) {
    if (!defined.has(name)) {
      problems.push(`hh-components.uss: .${className} sets --hh-${name}, which isn't a token`);
    } else if (!name.startsWith(kind)) {
      problems.push(`hh-components.uss: .${className} sets --hh-${name}, outside its kind (${kind}*)`);
    }
  }
}

// The component reference has a section per class-bearing type, naming its classes, UXML attributes and every token its rules use
const referencePath = "Documentation~/components.md";
const documented = new Set();
if (!existsSync(referencePath)) {
  problems.push(`${referencePath} is missing`);
} else {
  const sections = new Map(readFileSync(referencePath, "utf8").split(/^## /m).slice(1).map((s) => [s.split(/\s/)[0], s]));
  const rules = [...componentRules.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({ selectors: m[1].split(","), body: m[2] }));
  for (const name of readdirSync("Runtime").filter((file) => file.endsWith(".cs"))) {
    const source = stripComments(readFileSync(join("Runtime", name), "utf8"), true);
    const classes = [...classConstants(source).values()].filter((value) => value !== undefined);
    if (classes.length === 0) {
      continue;
    }
    const type = name.slice(0, -3);
    const section = sections.get(type);
    documented.add(type);
    if (section === undefined) {
      problems.push(`${name}: ${type} has no section in ${referencePath}`);
      continue;
    }
    // Only the three lists count, so a mention in prose or an example can't stand in for an entry
    const listed = (label) => [...(section.match(new RegExp(`^- \\*\\*${label}:\\*\\*(.*)$`, "m"))?.[1] ?? "").matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    const attributeBlock = section.match(/^- \*\*Attributes:\*\*\n((?: {2}- .*\n?)*)/m)?.[1] ?? "";
    const listedAttributes = [...attributeBlock.matchAll(/^ {2}- `([^`]+)`/gm)].map((m) => m[1]);
    const attributes = [...source.matchAll(/\[\s*UxmlAttribute\b\s*(?:\(\s*"([^"]+)"\s*\))?\s*\]\s*(?:\[[^\]]*\]\s*)*public\s+[\w.<>?\[\],]+\s+(\w+)/g)].map(
      ([, explicit, property]) => explicit ?? property.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
    );
    const owns = (selector) => classes.some((className) => new RegExp(`\\.${className}(?![\\w-])`).test(selector));
    const used = new Set();
    for (const rule of rules.filter((r) => r.selectors.some(owns))) {
      for (const [, token] of rule.body.matchAll(/var\(\s*--hh-([\w-]+)/g)) {
        used.add(`--hh-${token}`);
      }
    }
    const compare = (what, expected, found) => {
      for (const item of expected.filter((x) => !found.includes(x))) {
        problems.push(`${referencePath}: ${type}'s ${what} list is missing ${item}`);
      }
      for (const item of found.filter((x) => !expected.includes(x))) {
        problems.push(`${referencePath}: ${type}'s ${what} list names ${item}, which it doesn't have`);
      }
    };
    compare("Classes", classes.map((c) => `.${c}`), listed("Classes"));
    compare("Attributes", attributes, listedAttributes);
    compare("Tokens", [...used], listed("Tokens"));
  }
  for (const type of sections.keys()) {
    if (!documented.has(type)) {
      problems.push(`${referencePath}: section ${type} has no matching control`);
    }
  }
}

// UXML in the guides and the reference's examples may only use documented hh: elements, with attributes from their
// reference section's Attributes list, their Unity base's own, or VisualElement's
if (existsSync(referencePath)) {
  const allowed = allowedAttributes(".");
  // The reference's own examples are held to the same lists, so a typo there can't pass as documented
  for (const doc of readdirSync("Documentation~").filter((n) => n.endsWith(".md"))) {
    for (const { code, line } of fencedBlocks(readFileSync(join("Documentation~", doc), "utf8"), ["xml", "uxml"])) {
      for (const { type, attributes, at: elementAt } of elements(code)) {
        if (!allowed.has(type)) {
          problems.push(`Documentation~/${doc}:${line + elementAt}: hh:${type} isn't in the component reference`);
          continue;
        }
        for (const { name, at } of attributes.filter((a) => !allowed.get(type).has(a.name))) {
          problems.push(`Documentation~/${doc}:${line + at}: hh:${type} has no ${name} attribute in the component reference`);
        }
      }
    }
  }
}

// Each stylesheet parses as flat rules: selectors, then one brace block of known `property: value;` lines
const knownProperties = new Set(readFileSync("Tools~/uss-properties.txt", "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#")));

// Splits on a character only outside quotes and parentheses, keeping each piece's starting line
function splitTop(text, startLine, separator) {
  const pieces = [];
  let quote = null;
  let parens = 0;
  let line = startLine;
  let piece = "";
  let pieceLine = startLine;
  for (const ch of text) {
    if (!piece.trim() && ch.trim()) {
      pieceLine = line;
    }
    if (quote) {
      quote = ch === quote ? null : quote;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "(") {
      parens += 1;
    } else if (ch === ")") {
      parens -= 1;
    } else if (ch === separator && parens === 0) {
      pieces.push({ text: piece, line: pieceLine, closed: true });
      piece = "";
      continue;
    }
    piece += ch;
    if (ch === "\n") {
      line += 1;
    }
  }
  pieces.push({ text: piece, line: pieceLine, closed: false });
  return pieces;
}

function checkStylesheet(name, source) {
  const text = stripComments(source);
  let depth = 0;
  let line = 1;
  let chunk = "";
  let chunkLine = 1;
  let quote = null;
  let parens = 0;
  for (const ch of text) {
    if (quote || parens > 0 || (ch !== "{" && ch !== "}")) {
      if (quote) {
        quote = ch === quote ? null : quote;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === "(") {
        parens += 1;
      } else if (ch === ")") {
        parens -= 1;
      }
      chunk += ch;
      if (ch === "\n") {
        line += 1;
      }
      continue;
    }
    if (ch === "{") {
      if (depth > 0) {
        problems.push(`${name}:${line}: a rule opens inside another rule; a closing brace is missing above`);
      } else {
        // Before a selector only whole `@import url(...);` statements may sit
        const parts = splitTop(chunk, chunkLine, ";");
        const selector = parts.at(-1).text.trim();
        for (const part of parts.slice(0, -1)) {
          const piece = part.text.trim();
          if (!piece) {
            problems.push(`${name}:${part.line}: a stray ; before a rule`);
          } else if (!/^@import\s+url\([^)]*\)$/.test(piece)) {
            problems.push(`${name}:${part.line}: "${piece.replace(/\s+/g, " ")}" before a rule isn't an @import`);
          }
        }
        if (selector.startsWith("@import")) {
          problems.push(`${name}:${line}: an @import runs into a rule; it needs a semicolon`);
        } else if (!selector) {
          problems.push(`${name}:${line}: a rule has no selector`);
        }
      }
      depth += 1;
      chunk = "";
      chunkLine = line;
    } else {
      if (depth === 0) {
        problems.push(`${name}:${line}: a closing brace with no rule open`);
      } else {
        const declarations = splitTop(chunk, chunkLine, ";");
        for (const { text: declaration, line: at, closed } of declarations) {
          const trimmed = declaration.trim();
          if (!trimmed) {
            continue;
          }
          const match = trimmed.match(/^(-{0,2}[a-z][a-z0-9-]*)\s*:\s*(.+)$/s);
          if (!match) {
            problems.push(`${name}:${at}: "${trimmed.replace(/\s+/g, " ")}" isn't a property: value pair`);
          } else if (!match[1].startsWith("--") && !knownProperties.has(match[1])) {
            problems.push(`${name}:${at}: unknown property ${match[1]}`);
          } else if (!closed) {
            problems.push(`${name}:${at}: the last declaration has no semicolon`);
          }
        }
      }
      depth = Math.max(0, depth - 1);
      chunk = "";
      chunkLine = line;
    }
  }
  if (depth !== 0) {
    problems.push(`${name}: ${depth} rule(s) never closed`);
  }
  for (const part of splitTop(chunk, chunkLine, ";")) {
    const trimmed = part.text.trim();
    if (trimmed && !(part.closed && /^@import\s+url\([^)]*\)$/.test(trimmed))) {
      problems.push(`${name}:${part.line}: "${trimmed.slice(0, 40)}" after the last rule isn't an @import`);
    }
  }
}

for (const name of styles) {
  checkStylesheet(name, readFileSync(join("Runtime/Styles", name), "utf8"));
}

// GOAL.md's Numbers rows this check can count must match it, so the table can't drift from the repo; the rest stay hand-kept
if (existsSync("GOAL.md")) {
  const goal = readFileSync("GOAL.md", "utf8");
  // A row's last cell is its Latest; the command cell may hold an escaped \\| of its own
  const latest = (what) => goal.match(new RegExp(`^\\| ${what} \\|.*\\| ([^|]*?) \\|$`, "m"))?.[1];
  const expected = [
    ["Controls with a UXML element", String(controls)],
    ["Tokens", String(tokens.length)],
    ["Contrast pairs below AA", `${accepted.length} of ${pairs}`],
  ];
  for (const [what, value] of expected) {
    const row = latest(what);
    if (row === undefined) {
      problems.push(`GOAL.md: no Numbers row "${what}"`);
    } else if (row !== value && !row.startsWith(`${value},`)) {
      problems.push(`GOAL.md: "${what}" says ${row}, the repo has ${value}; set that row's Latest to ${value}`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const summary = `${guids.size} .meta files ok, ${tokens.length} tokens match HHTheme, ${pairs} contrast pairs checked across ${themes.length} theme(s), ${controls} controls referenced, ${documented.size} types in the component reference`;
console.log([...accepted, summary].join("\n"));
