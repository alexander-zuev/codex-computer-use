# Computer Use for Agents

`docs/spec.md` is the sole product and architecture specification. Update it in place; do not create competing specs.

## Current scope

- Ship local macOS Computer Use through a TypeScript stdio MCP and signed Swift background app.
- Codex CLI is the first supported and tested client.
- Do not add Linux, Windows, cloud execution, Code Mode, an agent loop, or model-written code to the initial release.
- Bootstrap files prove tooling only. Implement behavior only through an approved vertical-slice plan.

## Boundaries

- TypeScript owns MCP transport, validation, sessions, state IDs, and native-process lifecycle.
- Swift owns macOS accessibility, capture, input, permissions, and screen-lock behavior.
- The MCP must not contain macOS implementation details. Swift must not contain MCP transport or agent behavior.
- Observe before acting. Reject stale state before injecting input.
- Add brief JSDoc to key modules and exported boundaries describing ownership, purpose, or non-obvious constraints; never duplicate code or `docs/spec.md`.

## Dependencies

- Every pnpm registry dependency uses `catalog:`; versions live only in `pnpm-workspace.yaml`.
- Node is managed only by pnpm through `devEngines.runtime`.
- Native dependencies belong in `Package.swift`; prefer the Apple toolchain before adding one.
- Do not add Effect TS until lifecycle or concurrency complexity justifies its programming model.

## Web deployment

- Cloudflare Workers Builds deploys `apps/web` after a push to `main` by running `pnpm --filter @cufa-ai/web deploy` from the repository root.
- Production release flow is commit, push `main`, then verify the Git-triggered Cloudflare deployment.
- Do not run a manual production deployment. Use Wrangler manually only when the user explicitly asks to test the deployment path.
- Local development and `wrangler deploy --dry-run` checks do not deploy and remain part of normal verification.
