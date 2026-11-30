// Plants each problem the lint looks for in a scratch repo, and the exemptions it allows, then runs it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const lint = join(resolve(dirname(fileURLToPath(import.meta.url))), "lint.mjs");

// Without git's own variables, so a run from inside a hook can't reach the real repo's index
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));

function run(files) {
  const dir = mkdtempSync(join(tmpdir(), "hh-lint-"));
  try {
    spawnSync("git", ["init", "-q"], { cwd: dir, env });
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    spawnSync("git", ["-c", "core.autocrlf=false", "add", "-A"], { cwd: dir, env });
    const result = spawnSync(process.execPath, [lint], { cwd: dir, env, encoding: "utf8" });
    return { code: result.status, out: result.stdout };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("clean files pass", () => {
  const { code, out } = run({ "a.cs": "class A { }\n", "b.md": "# B\n" });
  assert.equal(code, 0, out);
});

for (const [name, files, message] of [
  ["trailing whitespace fails", { "a.cs": "class A { }  \n" }, /a\.cs:1: trailing whitespace/],
  ["a tab fails", { "a.uss": ".a {\n\tcolor: red;\n}\n" }, /a\.uss:2: a tab/],
  ["a missing final newline fails", { "a.md": "# A" }, /a\.md: no final newline/],
  ["CRLF fails", { "a.cs": "class A { }\r\n" }, /a\.cs: CRLF line endings/],
  ["an em dash fails", { "a.md": "one \u2014 two\n" }, /a\.md:1: an em dash/],
]) {
  test(name, () => {
    const { code, out } = run(files);
    assert.equal(code, 1, out);
    assert.match(out, message);
  });
}

test("a meta may keep trailing spaces and GDScript its tabs", () => {
  const { code, out } = run({ "a.meta": "folderAsset: yes \n", "a.gd": "func f():\n\tpass\n" });
  assert.equal(code, 0, out);
});

test("binary files are skipped", () => {
  const { code, out } = run({ "a.png": "\u0000\u0001 \t" });
  assert.equal(code, 0, out);
});

test("a file with a NUL byte is binary, whatever its extension", () => {
  const { code, out } = run({ "a.wav": "RIFF\u0000 \t\n" });
  assert.equal(code, 0, out);
});

test("a file that isn't UTF-8 fails", () => {
  const { code, out } = run({ "a.txt": Buffer.from([0x41, 0xff, 0x0a]) });
  assert.equal(code, 1, out);
  assert.match(out, /a\.txt: not UTF-8/);
});

test("a path with spaces and accents is read", () => {
  const { code, out } = run({ "sp ace/\u00e9.md": "trailing \n" });
  assert.equal(code, 1, out);
  assert.match(out, /sp ace\/\u00e9\.md:1: trailing whitespace/);
});
