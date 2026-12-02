#!/usr/bin/env node
// A read-only MCP server for the design system, so an agent building a game's UI asks the package for its controls,
// tokens, contrast and UXML rather than guessing. Newline-delimited JSON-RPC 2.0 over stdio, no dependencies. It reads
// only the package it sits in, found from its own location, on each call, so it can't drift from the files; it never
// writes, spawns a process or opens the network, and no tool takes a path.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { allowedAttributes, contrast, elements, parseColour, stripComments, tokenList } from "../lib/design.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const versions = ["2025-06-18", "2025-03-26", "2024-11-05"];
const maxName = 200;
const maxUxml = 20000;

const read = (path) => readFileSync(join(root, path), "utf8");
const version = () => JSON.parse(read("package.json")).version;

// The component reference, one entry per `## Name` section, in file order
function controls() {
  return read("Documentation~/components.md")
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const name = section.split(/\s/)[0];
      const paragraph = section.split("\n\n")[1] ?? "";
      const base = paragraph.match(/Extends `([^`]+)`/)?.[1] ?? null;
      const about = paragraph.replace(/\s*Extends `[^`]+`\.\s*$/, "").trim();
      const summary = about.match(/^.*?\.(?=\s|$)/s)?.[0] ?? about;
      return { name, base, summary, text: `## ${section.trimEnd()}` };
    });
}

// Every theme's tokens: the default from hh-tokens.uss, then each hh-tokens-<name>.uss
function themes() {
  const styles = join(root, "Runtime", "Styles");
  const files = readdirSync(styles).filter((f) => /^hh-tokens-[\w-]+\.uss$/.test(f)).sort();
  const list = [{ name: "default", file: "hh-tokens.uss" }, ...files.map((file) => ({ name: file.slice("hh-tokens-".length, -".uss".length), file }))];
  return list.map(({ name, file }) => ({ name, tokens: tokenList(stripComments(readFileSync(join(styles, file), "utf8"))) }));
}

class ToolError extends Error {}
const fail = (message) => {
  throw new ToolError(message);
};

function text(args, key, { required = false, max = maxName } = {}) {
  const value = args[key];
  if (value === undefined || value === null) {
    return required ? fail(`${key} is required`) : undefined;
  }
  if (typeof value !== "string") {
    fail(`${key} must be a string`);
  }
  if (value.length > max) {
    fail(`${key} is ${value.length} characters; the limit is ${max}`);
  }
  return value;
}

function pickTheme(args) {
  const all = themes();
  const name = text(args, "theme") ?? "default";
  const theme = all.find((t) => t.name === name);
  return theme ?? fail(`no theme ${JSON.stringify(name)}; the themes are ${all.map((t) => t.name).join(", ")}`);
}

// A colour given as a token (`text`, `color-text` or `--hh-color-text`) or as #RRGGBB[AA] or rgb()/rgba()
function colourOf(value, theme) {
  const direct = parseColour(value.trim());
  if (direct) {
    return direct;
  }
  const name = value.trim().replace(/^--hh-/, "").replace(/^color-/, "");
  const raw = theme.tokens.find(([token]) => token === `color-${name}`)?.[1];
  if (raw === undefined) {
    const known = theme.tokens.filter(([token]) => token.startsWith("color-")).map(([token]) => token.slice(6));
    fail(`${JSON.stringify(value)} is neither a colour (#RRGGBB, #RRGGBBAA, rgb() or rgba()) nor a colour token; the tokens are ${known.join(", ")}`);
  }
  return parseColour(raw) ?? fail(`token ${name} has a value that isn't a colour: ${raw}`);
}

const hex = ([r, g, b, a]) => `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase()}${a < 255 ? a.toString(16).padStart(2, "0").toUpperCase() : ""}`;

const tools = [
  {
    name: "list_controls",
    description: "Lists every control and type in the design system's component reference, with the Unity type it extends and the first sentence of its description.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run: () => controls().map(({ name, base, summary }) => ({ name, extends: base, summary })),
  },
  {
    name: "get_control",
    description: "Returns one control's reference section: its UXML example, USS classes, attributes with types and defaults, states and the tokens its rules use.",
    inputSchema: { type: "object", properties: { name: { type: "string", description: "The control's name as list_controls gives it, such as HHButton." } }, required: ["name"], additionalProperties: false },
    run: (args) => {
      const name = text(args, "name", { required: true });
      const all = controls();
      const found = all.find((c) => c.name === name) ?? all.find((c) => c.name.toLowerCase() === name.toLowerCase());
      return found ? found.text : fail(`no control ${JSON.stringify(name)}; the controls are ${all.map((c) => c.name).join(", ")}`);
    },
  },
  {
    name: "get_tokens",
    description: "Returns the design tokens (colours, spacing, radii, font sizes, durations, easing) with their values in one theme, or in every theme when theme is omitted.",
    inputSchema: {
      type: "object",
      properties: {
        theme: { type: "string", description: "A theme name, such as default, high-contrast or light. Omit for every theme." },
        prefix: { type: "string", description: "Only tokens whose name starts with this, such as color- or space-." },
      },
      additionalProperties: false,
    },
    run: (args) => {
      const prefix = text(args, "prefix") ?? "";
      const chosen = args.theme === undefined ? themes() : [pickTheme(args)];
      return Object.fromEntries(chosen.map((t) => [t.name, Object.fromEntries(t.tokens.filter(([n]) => n.startsWith(prefix)).map(([n, raw]) => [`--hh-${n}`, raw]))]));
    },
  },
  {
    name: "check_contrast",
    description: "Measures WCAG contrast between a foreground and a background, each a colour token or a literal colour, by the same maths as the package's own check. A translucent background needs over, what it sits on.",
    inputSchema: {
      type: "object",
      properties: {
        foreground: { type: "string", description: "Text, icon or edge colour: a token such as text, or #RRGGBB, #RRGGBBAA, rgb() or rgba() (not three-digit #RGB)." },
        background: { type: "string", description: "The colour it sits on, as a token or literal." },
        over: { type: "string", description: "What a translucent background sits on, as a token or opaque literal." },
        theme: { type: "string", description: "The theme tokens are read from; default when omitted." },
        min: { type: "number", minimum: 1, maximum: 21, description: "The ratio to meet: 4.5 for text (the default), 3 for large text, edges, rings and icons." },
      },
      required: ["foreground", "background"],
      additionalProperties: false,
    },
    run: (args) => {
      const theme = pickTheme(args);
      const names = { foreground: text(args, "foreground", { required: true }), background: text(args, "background", { required: true }), over: text(args, "over") };
      const min = args.min ?? 4.5;
      if (typeof min !== "number" || !(min >= 1 && min <= 21)) {
        fail("min must be a number from 1 to 21");
      }
      // Keyed by the caller's own strings, so the check's messages name what they passed
      const colours = new Map(Object.values(names).filter((v) => v !== undefined).map((v) => [v, colourOf(v, theme)]));
      const result = contrast({ text: names.foreground, on: names.background, over: names.over }, colours);
      if (result.problem) {
        fail(result.problem);
      }
      const ratio = Math.round(result.ratio * 100) / 100;
      const resolved = (v) => hex(colours.get(v));
      return { theme: theme.name, foreground: resolved(names.foreground), background: resolved(names.background), ...(names.over ? { over: resolved(names.over) } : {}), ratio, min, passes: result.ratio >= min };
    },
  },
  {
    name: "check_uxml",
    description: "Checks a UXML snippet's hh: elements and attributes against the component reference, as the package checks its own guides: every hh: element must be documented, and each attribute must be in its reference section, its Unity base's or VisualElement's.",
    inputSchema: { type: "object", properties: { uxml: { type: "string", description: "The UXML to check, a whole file or a fragment." } }, required: ["uxml"], additionalProperties: false },
    run: (args) => {
      const uxml = text(args, "uxml", { required: true, max: maxUxml });
      const allowed = allowedAttributes(root);
      const problems = [];
      const found = elements(uxml);
      for (const { type, attributes, at } of found) {
        if (!allowed.has(type)) {
          problems.push(`line ${at + 1}: hh:${type} isn't in the component reference`);
          continue;
        }
        for (const { name, at: line } of attributes.filter((a) => !allowed.get(type).has(a.name))) {
          problems.push(`line ${line + 1}: hh:${type} has no ${name} attribute`);
        }
      }
      const note = found.length === 0 ? { note: "no hh: elements found, so nothing was checked" } : {};
      return { elements: found.length, ok: problems.length === 0, problems, ...note };
    },
  },
];

const send = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);
const reply = (id, result) => send({ jsonrpc: "2.0", id, result });
const error = (id, code, message) => send({ jsonrpc: "2.0", id, error: { code, message } });

function call(id, params) {
  const tool = tools.find((t) => t.name === params?.name);
  if (!tool) {
    return error(id, -32602, `unknown tool ${JSON.stringify(params?.name)}`);
  }
  const args = params.arguments ?? {};
  if (typeof args !== "object" || Array.isArray(args)) {
    return error(id, -32602, "arguments must be an object");
  }
  try {
    const out = tool.run(args);
    reply(id, { content: [{ type: "text", text: typeof out === "string" ? out : JSON.stringify(out, null, 2) }], isError: false });
  } catch (e) {
    if (!(e instanceof ToolError)) {
      process.stderr.write(`hh-design-system mcp: ${e.stack ?? e}\n`);
    }
    reply(id, { content: [{ type: "text", text: e instanceof ToolError ? e.message : `internal error: ${e.message}` }], isError: true });
  }
}

// Anything thrown outside a tool is answered, not fatal, so one bad request can't take the server down
function handleSafely(line) {
  let id;
  try {
    id = JSON.parse(line)?.id;
  } catch {
    id = undefined;
  }
  try {
    handle(line);
  } catch (e) {
    process.stderr.write(`hh-design-system mcp: ${e.stack ?? e}\n`);
    if (id !== undefined) {
      error(id, -32603, "internal error");
    }
  }
}

function handle(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return error(null, -32700, "parse error");
  }
  if (message === null || typeof message !== "object" || Array.isArray(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
    return error(message?.id ?? null, -32600, "invalid request");
  }
  const { id, method, params } = message;
  if (id === undefined) {
    return; // a notification, such as notifications/initialized: no reply
  }
  switch (method) {
    case "initialize": {
      const asked = params?.protocolVersion;
      return reply(id, {
        protocolVersion: versions.includes(asked) ? asked : versions[0],
        capabilities: { tools: {} },
        serverInfo: { name: "hh-design-system", version: version() },
        instructions: "The HootonHeroics UI Toolkit design system. Ask list_controls and get_control before writing UXML, get_tokens for colours and sizes, check_contrast for any new colour pair, and check_uxml on what you write.",
      });
    }
    case "ping":
      return reply(id, {});
    case "tools/list":
      return reply(id, { tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema, annotations: { readOnlyHint: true, openWorldHint: false } })) });
    case "tools/call":
      return call(id, params);
    default:
      return error(id, -32601, `unknown method ${method}`);
  }
}

if (!existsSync(join(root, "Documentation~", "components.md"))) {
  process.stderr.write(`hh-design-system mcp: no component reference under ${root}\n`);
}
const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
lines.on("line", (line) => {
  if (line.trim() !== "") {
    handleSafely(line);
  }
});
// No exit call on close: once stdin ends nothing keeps the process alive, and it exits after stdout drains
