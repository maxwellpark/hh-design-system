// Lints every tracked text file: trailing whitespace, tabs, a missing final newline, CRLF and em dashes.
// Unity writes trailing spaces into its .meta files and GDScript is indented with tabs, so those keep them.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const BINARY = /\.(png|jpe?g|gif|ttf|otf|ico|psd|unitypackage|zip)$/i;
const listed = spawnSync("git", ["ls-files", "-z"], { encoding: "utf8" });
if (listed.status !== 0) {
  console.log("lint: run from inside the repo");
  process.exit(2);
}
const problems = [];
let files = 0;
for (const path of listed.stdout.split("\0").filter(Boolean)) {
  if (BINARY.test(path)) {
    continue;
  }
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    continue;
  }
  files += 1;
  const meta = path.endsWith(".meta");
  const gdscript = path.endsWith(".gd");
  if (text.includes("\r\n")) {
    problems.push(`${path}: CRLF line endings`);
  }
  if (text.length > 0 && !text.endsWith("\n")) {
    problems.push(`${path}: no final newline`);
  }
  text.split("\n").forEach((line, i) => {
    const at = `${path}:${i + 1}`;
    if (!meta && /[ \t]+\r?$/.test(line)) {
      problems.push(`${at}: trailing whitespace`);
    }
    if (!gdscript && line.includes("\t")) {
      problems.push(`${at}: a tab`);
    }
    if (line.includes("\u2014")) {
      problems.push(`${at}: an em dash`);
    }
  });
}
if (problems.length > 0) {
  console.log(problems.slice(0, 50).join("\n"));
  console.log(`lint: ${problems.length} problem(s) in ${files} files`);
  process.exit(1);
}
console.log(`lint: ${files} files clean`);
