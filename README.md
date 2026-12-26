# Bali Tech Pass — DevFest Bali 2026 Starter Kit

Starter project for the workshop **"Specs in Docs, QA in Sheets, Code in Git: Bridging the Gap with Workspace MCP & Antigravity 2.0"**.

You connect an AI agent to Google Docs and Google Sheets, let it build a feature from a real spec, try to break it, then turn the workflow into a reusable skill.

**Start here: [WORKSHOP.md](WORKSHOP.md)**

## What you need

| Tool | Check |
|---|---|
| **Antigravity App** (Antigravity 2.0) | Opens and you are signed in |
| **Node.js 22.18 or newer** | `node -v` |
| **Git** | `git --version` |
| **A personal Gmail account** | Campus and company accounts may block the setup |
| **A GitHub account** | Needed for your own copy of this project |

There is nothing to `npm install`. Run `npm test` and you should see 3 passing tests.

## What is inside

| Path | What it is |
|---|---|
| `src/`, `tests/` | A small ticket-pricing app in TypeScript |
| `AGENTS.md` | Rules the agent reads in every chat. You add one in Lab 3 |
| `labs/` | Helper scripts for the labs, including the guard you turn on in Lab 3 |
| `fixtures/` | Offline copies of the PRD and test cases |
| `mcp_config.example.json` | MCP server settings without real credentials |

## Branches

| Branch | Project state |
|---|---|
| `main` | Start of the workshop |
| `lab-3-start` | Student promo finished |
| `lab-4-start` | Student promo finished, guard on, rule added |
| `final` | Everything finished, including the skill |

## Know the limits

- **The guard is one layer, not a wall.** It blocks known secret file names. Commands that hide the name, such as wildcards, can get past it. Lab 3 shows this on purpose.
- **The Google Cloud setup here is for one person.** It uses Personal mode, where only the account that created the project can sign in. Teams should use a Manual or Internal setup with their own OAuth policies.
- **The guard only runs in a folder you trust.** After cloning, check **Settings → Projects** in Antigravity.

## Clean up

Finished experimenting? `labs/1-connect.mjs` copied your client secret into Antigravity's config, so deleting the download alone is not enough.

1. **Remove the access.** Open <https://myaccount.google.com/connections> and remove the app you created.
2. **Remove the servers.** In Antigravity, open **Plugins → Installed → MCP Servers** and delete `gws-docs` and `gws-sheets`. Then check that both are gone from `~/.gemini/config/mcp_config.json`. Keep the file itself if you use other servers.
3. **Delete the leftover copies of the secret:** the downloaded `client_secret*.json`, and `~/.gemini/config/mcp_config.json.bak` if it exists.
4. **Delete the Google Cloud project you created for this workshop** at <https://console.cloud.google.com/cloud-resource-manager>. Check the name first. It stops working immediately, and you can restore it for 30 days.

On Windows, `~` is your user folder, such as `C:\Users\you`. If you use Antigravity in WSL mode, it is your home folder inside WSL.
