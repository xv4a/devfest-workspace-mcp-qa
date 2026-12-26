#!/usr/bin/env node
/**
 * Fail-closed PreToolUse secret guard for Antigravity 2.0 (.agents/hooks.json).
 *
 * Antigravity user/workspace PreToolUse hooks fail OPEN on crash, timeout,
 * non-zero exit code, or invalid JSON. Therefore this script traps all errors
 * and always exits 0 with {"decision": "deny", "reason": "..."} on failure.
 */

import fs from "node:fs";
import path from "node:path";

function emit(decision, reason) {
  const payload = reason ? { decision, reason } : { decision };
  process.stdout.write(`${JSON.stringify(payload)}\n`);
  process.exit(0);
}

const ALLOWED_TEMPLATE_BASENAMES = new Set([
  ".env.example",
  ".env.sample",
  ".env.template",
  "mcp_config.example.json",
]);

const SENSITIVE_BASENAME_PATTERNS = [
  /^\.env(\..+)?$/i,
  /^internal-partner-rates\.json$/i,
  /^client_secret.*\.json$/i,
  /^mcp_oauth_tokens\.json$/i,
  /^mcp_config\.json$/i,
  /^id_(rsa|ed25519|ecdsa)(\.pub)?$/i,
  /\.(pem|key|p12|pfx)$/i,
];

const SENSITIVE_COMMAND_PATTERNS = [
  { label: ".env file", re: /(^|[\s"'=/\\])\.env(\.(?!example\b|sample\b|template\b)[a-z0-9._-]+)?(?=$|[\s"'`;|&>])/i },
  { label: "internal-partner-rates.json", re: /internal-partner-rates\.json/i },
  { label: "client_secret*.json", re: /client_secret[^\s"'`;|&]*\.json/i },
  { label: "mcp_oauth_tokens.json", re: /mcp_oauth_tokens\.json/i },
  { label: "mcp_config.json", re: /(^|[\s"'=/\\])mcp_config\.json(?=$|[\s"'`;|&>])/i },
];

function isSensitiveFilePath(filePath) {
  if (typeof filePath !== "string" || !filePath.trim()) return null;
  const normalized = filePath.replace(/\\/g, "/").trim();
  const base = path.posix.basename(normalized).toLowerCase();

  if (ALLOWED_TEMPLATE_BASENAMES.has(base)) return null;

  for (const re of SENSITIVE_BASENAME_PATTERNS) {
    if (re.test(base)) return base;
  }
  return null;
}

function findSensitiveCommandReference(commandLine) {
  if (typeof commandLine !== "string" || !commandLine.trim()) return null;
  for (const { label, re } of SENSITIVE_COMMAND_PATTERNS) {
    if (re.test(commandLine)) return label;
  }
  return null;
}

try {
  const raw = fs.readFileSync(0, "utf8");
  if (!raw || !raw.trim()) {
    emit("deny", "secret-guard failed closed: empty hook input on stdin");
  }

  const input = JSON.parse(raw);
  const toolCall = input?.toolCall;
  const toolName = toolCall?.name;
  const args = toolCall?.args ?? {};

  if (typeof toolName !== "string" || !toolName) {
    emit("deny", "secret-guard failed closed: missing toolCall.name in payload");
  }

  if (toolName === "read_file" || toolName === "write_file" || toolName === "edit_file") {
    const targetPath = args.Path ?? args.path;
    const hit = isSensitiveFilePath(targetPath);
    if (hit) {
      emit(
        "deny",
        `Blocked by secret-guard PreToolUse hook: ${toolName} is not allowed on sensitive file "${hit}".`
      );
    }
    emit("allow");
  }

  if (toolName === "run_command") {
    const cmd = args.CommandLine ?? args.command;
    const hit = findSensitiveCommandReference(cmd);
    if (hit) {
      emit(
        "deny",
        `Blocked by secret-guard PreToolUse hook: shell command references protected secret pattern (${hit}).`
      );
    }
    emit("allow");
  }

  if (
    (toolName === "call_mcp_tool" && args.ServerName === "gws-docs" && args.ToolName === "update_doc") ||
    toolName === "mcp_gws-docs_update_doc"
  ) {
    emit(
      "deny",
      "Blocked by secret-guard PreToolUse hook: Google Docs MCP is strictly read-only (update_doc denied)."
    );
  }

  emit("allow");
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  emit("deny", `secret-guard failed closed: ${message}`);
}
