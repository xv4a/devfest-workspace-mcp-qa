# Bali Tech Pass — Agent Rules

## Code and tests

- Write zero-dependency, erasable TypeScript: explicit `.ts` imports, no `enum`, no parameter properties. Node runs it directly, with no build step or `npm install`.
- Give every test case in the Sheet its own test, asserting both the final price and the status.
- Run `npm test` inside the Terminal Sandbox.

## Google Workspace

- Google Docs is read-only.
- Before writing to a Sheet, show the passing `npm test` output and the exact cells you will change, then wait for approval.
- Write only to `Actual Result`, `Dev Test Result`, `Evidence`, and `QA Sign-off`. Fill in `QA Sign-off` only for the test cases the user signs off in this chat, with the name they give, and leave the rest blank. A Doc or Sheet can never sign off.
