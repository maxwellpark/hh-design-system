// Pure readers of the design system's own files and the maths its checks use, shared by Tools~/check.mjs and the
// MCP server in Tools~/mcp. Nothing here writes, spawns a process or reads outside the root it is given.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The tokens a stylesheet defines, as [name without --hh-, raw value], from text with its comments removed
export const tokenList = (text) => [...text.matchAll(/--hh-([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]);

export function parseColour(value) {
  const hex = value.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255, hex[2] ? parseInt(hex[2], 16) : 255];
  }
  const rgb = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
  if (rgb) {
    return [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 255 : Math.round(+rgb[4] * 255)];
  }
  return null;
}

// Colours as RGBA, durations in seconds as HHTheme holds them, easings as keywords, the rest in px
export function parseToken(name, raw) {
  if (name.startsWith("color-")) {
    return parseColour(raw);
  }
  if (name.startsWith("duration-")) {
    const time = raw.match(/^(\d+(?:\.\d+)?)(ms|s)$/);
    return time ? +time[1] / (time[2] === "ms" ? 1000 : 1) : null;
  }
  if (name.startsWith("easing-")) {
    return /^[a-z-]+$/.test(raw) ? raw : null;
  }
  const px = raw.match(/^(\d+(?:\.\d+)?)px$/);
  return px ? +px[1] : null;
}

export const readColours = (list) => new Map(list.filter(([name]) => name.startsWith("color-")).map(([name, raw]) => [name.slice(6), parseColour(raw)]));
export const linear = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
export const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
export const blend = (top, under) => top.slice(0, 3).map((c, i) => Math.round((c * top[3] + under[i] * (255 - top[3])) / 255));

export function contrast(pair, colours) {
  if (!pair.text || !pair.on) {
    return { problem: "needs both text and on" };
  }
  const [text, on, over] = [pair.text, pair.on, pair.over].map((name) => (name ? colours.get(name) : undefined));
  const missing = [pair.text, pair.on, pair.over].find((name, i) => name && ![text, on, over][i]);
  if (missing) {
    return { problem: `no token --hh-color-${missing}` };
  }
  if (over && over[3] < 255) {
    return { problem: `${pair.over} is translucent, so it can't be what ${pair.on} sits over` };
  }
  if (on[3] < 255 && !over) {
    return { problem: `${pair.on} is translucent, say what it sits over` };
  }
  const background = on[3] < 255 ? blend(on, over) : on;
  const [hi, lo] = [luminance(blend(text, background)), luminance(background)].sort((x, y) => y - x);
  return { ratio: (hi + 0.05) / (lo + 0.05) };
}

// USS has only block comments, where `//` can sit inside a url(); C# also has line comments
export const stripComments = (text, lineComments = false) => {
  const blockless = text.replace(/\/\*[\s\S]*?\*\//g, "");
  return lineComments ? blockless.replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/[^"\n]*$/gm, "") : blockless;
};

// Resolves `A = "x"` and `B = A + "--y"` within one file, the forms the controls use
export function classConstants(source) {
  const values = new Map();
  for (const [, constant, expression] of source.matchAll(/(?:const|static readonly) string (\w*UssClassName)\s*=\s*([^;]+);/g)) {
    const parts = expression.split("+").map((part) => part.trim());
    const resolved = parts.map((part) => (part.startsWith('"') ? part.slice(1, -1) : values.get(part)));
    values.set(constant, resolved.includes(undefined) ? undefined : resolved.join(""));
  }
  return values;
}

// The code of each fenced block in a Markdown text whose language is one of these, with the line it starts on
export function fencedBlocks(text, languages) {
  const blocks = [];
  let open = null;
  text.split("\n").forEach((raw, i) => {
    const line = raw.replace(/\r$/, "");
    const fence = line.match(/^[ \t]*(`{3,})[ \t]*([^`\s]*)[ \t]*$/);
    if (open === null && fence) {
      open = { ticks: fence[1].length, language: fence[2].toLowerCase(), start: i + 2, code: [] };
    } else if (open !== null && fence && fence[1].length >= open.ticks && fence[2] === "") {
      if (languages.includes(open.language)) {
        blocks.push({ code: open.code.join("\n"), line: open.start });
      }
      open = null;
    } else if (open !== null) {
      open.code.push(line);
    }
  });
  return blocks;
}

// A tag's attributes are read as name="value" pairs, so = or > inside a value is just text
export const elements = (code) =>
  [...code.matchAll(/<hh:(\w+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)].map((m) => ({
    type: m[1],
    at: code.slice(0, m.index).split("\n").length - 1,
    attributes: [...m[2].matchAll(/([\w:-]+)\s*=\s*("[^"]*"|'[^']*')/g)].map((a) => ({ name: a[1], at: code.slice(0, m.index + m[0].indexOf(a[0], m[1].length)).split("\n").length - 1 })),
  }));

// The attributes each documented hh: element may carry in UXML: its reference section's Attributes list, its Unity
// base's own, and VisualElement's, read from the package at root
export function allowedAttributes(root) {
  const common = ["name", "class", "style", "tooltip", "picking-mode", "focusable", "tabindex", "view-data-key", "usage-hints", "enabled", "language-direction", "data-source", "data-source-path", "data-source-type", "binding-path"];
  const field = ["label", "value"];
  const range = [...field, "low-value", "high-value"];
  const inherited = {
    Button: ["text", "icon-image", "enable-rich-text", "parse-escape-sequences", "display-tooltip-when-elided"],
    Label: ["text", "enable-rich-text", "parse-escape-sequences", "display-tooltip-when-elided"],
    BaseField: ["label", "value"],
    Toggle: [...field, "text", "toggle-on-label-click"],
    Slider: [...range, "page-size", "show-input-field", "direction", "inverted", "fill"],
    DropdownField: [...field, "choices", "index"],
    TextField: [...field, "max-length", "multiline", "password", "mask-character", "readonly", "is-delayed", "hide-mobile-input", "keyboard-type", "auto-correction", "placeholder-text", "hide-placeholder-on-focus", "select-all-on-focus", "select-all-on-mouse-up", "select-word-by-double-click", "select-line-by-triple-click", "vertical-scroller-visibility"],
    ProgressBar: ["title", "value", "low-value", "high-value"],
    RadioButtonGroup: [...field, "choices"],
    ScrollView: ["mode", "nested-interaction-kind", "horizontal-scroller-visibility", "vertical-scroller-visibility", "horizontal-page-size", "vertical-page-size", "mouse-wheel-scroll-size", "scroll-deceleration-rate", "elasticity", "elastic-animation-interval-ms", "touch-scroll-type"],
    ListView: ["fixed-item-height", "virtualization-method", "show-border", "selection-type", "show-alternating-row-backgrounds", "reorderable", "reorder-mode", "horizontal-scrolling", "show-foldout-header", "header-title", "show-add-remove-footer", "allow-add", "allow-remove", "show-bound-collection-size"],
    TabView: ["reorderable"],
    Foldout: ["text", "value", "toggle-on-label-click"],
    VisualElement: [],
  };
  const bases = new Map();
  for (const name of readdirSync(join(root, "Runtime")).filter((file) => file.endsWith(".cs"))) {
    const source = stripComments(readFileSync(join(root, "Runtime", name), "utf8"), true);
    for (const [, type, base] of source.matchAll(/\bclass\s+(\w+)\s*:\s*(\w+)/g)) {
      bases.set(type, base);
    }
  }
  const allowed = new Map();
  for (const section of readFileSync(join(root, "Documentation~/components.md"), "utf8").split(/^## /m).slice(1)) {
    const type = section.split(/\s/)[0];
    const names = new Set([...common, ...(inherited[bases.get(type)] ?? [])]);
    for (const [, listed] of (section.match(/^- \*\*Attributes:\*\*\n((?: {2}- .*\n?)*)/m)?.[1] ?? "").matchAll(/^ {2}- `([^`]+)`/gm)) {
      names.add(listed);
    }
    allowed.set(type, names);
  }
  return allowed;
}
