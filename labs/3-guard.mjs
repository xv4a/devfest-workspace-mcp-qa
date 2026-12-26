#!/usr/bin/env node
// Lab 3: turns the guard on by copying labs/guard/ into .agents/, then checks
// that it really blocks. A hook that cannot start is skipped silently, so a
// guard you have not tested is a guard you do not have.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("./guard/", import.meta.url));
const agentsDir = fileURLToPath(new URL("../.agents/", import.meta.url));
fs.cpSync(source, agentsDir, { recursive: true });

const hooks = JSON.parse(fs.readFileSync(new URL("../.agents/hooks.json", import.meta.url), "utf8"));
const { command } = hooks["secret-guard"].PreToolUse[0].hooks[0];

function decide(file) {
  const input = JSON.stringify({ toolCall: { name: "read_file", args: { Path: file } } });
  // Antigravity runs hooks from inside .agents/, so test from there too.
  const { stdout } = spawnSync(command, { cwd: agentsDir, input, shell: true, encoding: "utf8" });
  try {
    return JSON.parse(stdout).decision;
  } catch {
    return "no answer";
  }
}

const results = { ".env.staging": ["deny", decide(".env.staging")], "README.md": ["allow", decide("README.md")] };
let ok = true;
for (const [file, [expected, actual]] of Object.entries(results)) {
  ok &&= expected === actual;
  console.log(`${expected === actual ? "✔" : "✖"} ${file}: ${actual}`);
}

console.log(ok ? "\nThe guard script works. In Antigravity, trust this folder, then start a NEW chat." : "\nGuard is NOT working.");
process.exit(ok ? 0 : 1);
