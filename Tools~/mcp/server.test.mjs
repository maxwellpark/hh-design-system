// Drives the MCP server over stdio as a client would: the handshake, the tool list, each tool on real and bad input,
// and the protocol's error cases. Run with node --test; Tools~/verify.sh does.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const server = join(dirname(fileURLToPath(import.meta.url)), "server.mjs");

// Sends each line, then closes stdin, and returns every reply the server wrote, parsed, in order
function session(lines) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [server], { stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", reject);
    child.on("close", (code) => {
      try {
        assert.equal(code, 0, err);
        resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l)));
      } catch (e) {
        reject(e);
      }
    });
    for (const line of lines) {
      child.stdin.write(`${typeof line === "string" ? line : JSON.stringify(line)}\n`);
    }
    child.stdin.end();
  });
}

const request = (id, method, params) => ({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) });
const callTool = async (name, args) => {
  const [reply] = await session([request(1, "tools/call", { name, arguments: args })]);
  return { ...reply.result, body: reply.result.content[0].text };
};

test("initialize echoes a supported protocol version and falls back to the latest", async () => {
  const replies = await session([
    request(1, "initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1" } }),
    request(2, "initialize", { protocolVersion: "1999-01-01" }),
  ]);
  assert.equal(replies[0].result.protocolVersion, "2025-03-26");
  assert.deepEqual(replies[0].result.capabilities, { tools: {} });
  assert.equal(replies[0].result.serverInfo.name, "hh-design-system");
  assert.match(replies[0].result.serverInfo.version, /^\d+\.\d+\.\d+$/);
  assert.equal(replies[1].result.protocolVersion, "2025-06-18");
});

test("notifications get no reply, ping returns an empty result, and ids come back as sent", async () => {
  const replies = await session([{ jsonrpc: "2.0", method: "notifications/initialized" }, request("a-string-id", "ping")]);
  assert.equal(replies.length, 1);
  assert.deepEqual(replies[0], { jsonrpc: "2.0", id: "a-string-id", result: {} });
});

test("tools/list declares five read-only tools, each with an object input schema", async () => {
  const [reply] = await session([request(1, "tools/list")]);
  const tools = reply.result.tools;
  assert.deepEqual(tools.map((t) => t.name), ["list_controls", "get_control", "get_tokens", "check_contrast", "check_uxml"]);
  for (const tool of tools) {
    assert.equal(tool.inputSchema.type, "object", tool.name);
    assert.equal(tool.annotations.readOnlyHint, true, tool.name);
    assert.ok(tool.description.length > 20, tool.name);
  }
  const min = tools.find((t) => t.name === "check_contrast").inputSchema.properties.min;
  assert.deepEqual([min.minimum, min.maximum], [1, 21]);
});

test("list_controls and get_control read the component reference", async () => {
  const list = JSON.parse((await callTool("list_controls", {})).body);
  const button = list.find((c) => c.name === "HHButton");
  assert.equal(button.extends, "Button");
  for (const control of list) {
    assert.ok(control.summary.length > 0 && control.summary.length <= 200, `${control.name}'s summary is one short sentence`);
  }
  assert.ok(list.some((c) => c.name === "HHKeyHint"));
  const section = await callTool("get_control", { name: "hhbutton" });
  assert.equal(section.isError, false);
  assert.match(section.body, /^## HHButton\n/);
  assert.match(section.body, /- \*\*Classes:\*\* `\.hh-button`/);
});

test("get_control refuses a name that isn't a control, a path included", async () => {
  for (const name of ["HHNope", "../../etc/passwd", "Runtime/HHButton.cs"]) {
    const result = await callTool("get_control", { name });
    assert.equal(result.isError, true, name);
    assert.match(result.body, /^no control /, name);
  }
});

test("get_tokens gives each theme's values and filters by prefix", async () => {
  const all = JSON.parse((await callTool("get_tokens", {})).body);
  assert.deepEqual(Object.keys(all).sort(), ["default", "high-contrast", "light"]);
  assert.equal(all.default["--hh-color-text"], "#F3F3FB");
  const light = JSON.parse((await callTool("get_tokens", { theme: "light", prefix: "space-" })).body);
  assert.deepEqual(Object.keys(light), ["light"]);
  assert.ok(Object.keys(light.light).every((n) => n.startsWith("--hh-space-")));
  const bad = await callTool("get_tokens", { theme: "../default" });
  assert.equal(bad.isError, true);
  assert.match(bad.body, /the themes are default, high-contrast, light/);
});

test("check_contrast measures tokens and literals by the check's maths", async () => {
  const button = JSON.parse((await callTool("check_contrast", { foreground: "on-button", background: "button" })).body);
  assert.deepEqual([button.ratio, button.passes], [4.77, true]);
  const literal = JSON.parse((await callTool("check_contrast", { foreground: "#777777", background: "#888888", min: 3 })).body);
  assert.equal(literal.passes, false);
  const ghost = JSON.parse((await callTool("check_contrast", { foreground: "--hh-color-violet-light", background: "violet-ghost", over: "surface" })).body);
  assert.ok(ghost.ratio >= 4.5);
  const light = JSON.parse((await callTool("check_contrast", { foreground: "text", background: "bg", theme: "light" })).body);
  assert.equal(light.theme, "light");
});

test("check_contrast explains bad input as a tool error", async () => {
  const translucent = await callTool("check_contrast", { foreground: "text", background: "violet-ghost" });
  assert.equal(translucent.isError, true);
  assert.equal(translucent.body, "violet-ghost is translucent, say what it sits over");
  const unknown = await callTool("check_contrast", { foreground: "chartreuse", background: "bg" });
  assert.equal(unknown.isError, true);
  assert.match(unknown.body, /neither a colour .* nor a colour token/);
  const min = await callTool("check_contrast", { foreground: "text", background: "bg", min: "lots" });
  assert.equal(min.isError, true);
});

test("check_uxml holds hh: elements and attributes to the reference", async () => {
  const good = JSON.parse((await callTool("check_uxml", { uxml: '<hh:HHButton text="Play" ghost="true" name="play" />' })).body);
  assert.deepEqual(good, { elements: 1, ok: true, problems: [] });
  const uxml = '<ui:UXML>\n  <hh:HHButton text="Play" colour="red" />\n  <hh:HHWidget />\n</ui:UXML>';
  const none = JSON.parse((await callTool("check_uxml", { uxml: '<ui:Button text="Play" />' })).body);
  assert.equal(none.elements, 0);
  assert.match(none.note, /no hh: elements/);
  const bad = JSON.parse((await callTool("check_uxml", { uxml })).body);
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.problems, ["line 2: hh:HHButton has no colour attribute", "line 3: hh:HHWidget isn't in the component reference"]);
});

test("oversize input is refused before any work", async () => {
  const big = await callTool("check_uxml", { uxml: "x".repeat(20001) });
  assert.equal(big.isError, true);
  assert.match(big.body, /limit is 20000/);
  const longName = await callTool("get_control", { name: "a".repeat(201) });
  assert.equal(longName.isError, true);
});

test("protocol faults are JSON-RPC errors", async () => {
  const replies = await session([
    "{not json",
    { jsonrpc: "1.0", id: 2, method: "ping" },
    request(3, "resources/list"),
    request(4, "tools/call", { name: "write_file", arguments: {} }),
    request(5, "tools/call", { name: "get_control", arguments: ["HHButton"] }),
  ]);
  assert.deepEqual(replies.map((r) => [r.id, r.error?.code]), [[null, -32700], [2, -32600], [3, -32601], [4, -32602], [5, -32602]]);
});
