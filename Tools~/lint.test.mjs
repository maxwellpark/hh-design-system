// Plants each problem the lint looks for in a scratch repo, and the exemptions it allows, then runs it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const lint = join(resolve(dirname(fileURLToPath(import.meta.url))), "lint.mjs");

function run(files) {
  const dir = mkdtempSync(join(tmpdir(), "hh-lint-"));
  try {
    spawnSync("git", ["init", "-q"], { cwd: dir });
    for (const [name, text] of Object.entries(files)) {
      writeFileSync(join(dir, name), text);
    }
    spawnSync("git", ["add", "-A"], { cwd: dir });
    const result = spawnSync(process.execPath, [lint], { cwd: dir, encoding: "utf8" });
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
