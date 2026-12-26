#!/usr/bin/env node
// Lab 1: adds the Google Docs and Sheets MCP servers to Antigravity's config,
// using the OAuth client JSON you downloaded from Google Cloud.
//
//   node labs/1-connect.mjs                          (looks in your Downloads folder)
//   node labs/1-connect.mjs "path/to/client_secret.json"
//
// Other MCP servers already in your config are kept. Secrets are never printed.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function stop(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch (err) {
    // JSON.parse errors can quote file content, so only report the error type.
    stop(`Could not read ${label}: ${file} (${err.code ?? "not valid JSON"})`);
  }
}

function newestDownload() {
  const dir = path.join(os.homedir(), "Downloads");
  if (!fs.existsSync(dir)) return null;
  const files = fs
    .readdirSync(dir)
    .filter((name) => /^client_secret.*\.json$/i.test(name))
    .map((name) => path.join(dir, name))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return files[0] ?? null;
}

const clientFile = process.argv[2] ?? newestDownload();
if (!clientFile) {
  stop('No client_secret*.json found in Downloads. Pass its path: node labs/1-connect.mjs "path/to/file.json"');
}

const client = readJson(clientFile, "the OAuth client file").web;
if (!client?.client_id || !client?.client_secret) {
  stop("This is not a Web application OAuth client. Create one with the link in WORKSHOP.md, then download its JSON.");
}

const template = readJson(new URL("../mcp_config.example.json", import.meta.url), "mcp_config.example.json");
const configFile = path.join(os.homedir(), ".gemini", "config", "mcp_config.json");
const hasConfig = fs.existsSync(configFile) && fs.readFileSync(configFile, "utf8").trim() !== "";
const config = hasConfig ? readJson(configFile, "your existing Antigravity config") : {};

config.mcpServers ??= {};
for (const [name, server] of Object.entries(template.mcpServers)) {
  config.mcpServers[name] = {
    ...server,
    oauth: { clientId: client.client_id, clientSecret: client.client_secret },
  };
}

fs.mkdirSync(path.dirname(configFile), { recursive: true });
if (hasConfig) fs.copyFileSync(configFile, `${configFile}.bak`);
fs.writeFileSync(configFile, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });

console.log(`
✔ Used:    ${clientFile}
✔ Updated: ${configFile}
✔ Servers: ${Object.keys(config.mcpServers).join(", ")}

Next: open MCP Servers in Antigravity and sign in to gws-docs and gws-sheets.
`);
