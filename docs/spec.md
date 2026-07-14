# Computer Use for Agents

## Status

Exploration. This is the sole authoritative product and technical specification.

## Product

Computer Use for Agents enables AI agents to observe and operate computers through a consistent, programmable interface.

```text
Human operator
  installs, grants permissions, and supervises
        │
AI agent or harness
  observes and performs actions
        │
Computer Use for Agents
  MCP + portable core + native OS runtime
        │
Computer session
  apps, windows, files, accounts, screen, and input
```

The programmatic user is an AI agent. The customer and operator is a human developer. A computer is an addressable desktop session, whether local or isolated and remote.

The project is infrastructure, not an agent or desktop client. It does not choose goals, run a model, or plan tasks.

## Website

The public website explains the local macOS product to human developers and directs them to the open-source repository. It is a static, progressively enhanced document: semantic HTML and standalone CSS, with no framework or client-side JavaScript requirement.

```text
Understand the product
  → see observe → act → verify
  → open the GitHub repository
```

The initial page includes a concise hero, the three-step product loop, and a repository call to action. The forthcoming 16:9 cover artwork will determine its own placement and set the final typography, color, and visual language.

Cloudflare Workers serves the site directly from static assets with no Worker script. PostHog provides lightweight page and interaction analytics without session recording; local development does not emit analytics. Deployment has no backend, database, or migration requirement for the skeleton. Verification covers valid HTML, keyboard navigation, responsive layout, local/deployed asset delivery, and production-only analytics initialization.

## Initial release

The first release lets Codex CLI and compatible MCP clients control the local Mac without Codex.app or ChatGPT.app.

It ships:

| Component            | Responsibility                                                     |
| -------------------- | ------------------------------------------------------------------ |
| Codex plugin         | Installs and configures the complete release                       |
| Computer Use skill   | Teaches observation, action, recovery, and confirmation behavior   |
| TypeScript stdio MCP | Exposes the public Computer Use tools                              |
| Portable core        | Validates requests, tracks state, and normalizes platform behavior |
| Signed Swift `.app`  | Uses macOS capture, accessibility, and input APIs                  |
| Bundled Node runtime | Runs the trusted TypeScript MCP without a system Node dependency   |

```text
MCP client
  → TypeScript stdio MCP
  → versioned JSON-RPC over child-process pipes
  → signed Swift background app
  → macOS Accessibility + ScreenCaptureKit + CGEvent
```

The plugin is the recommended distribution path, not a runtime dependency. The same release can be registered directly with any compatible MCP client. The MCP cannot control macOS without the native app.

### Included

- macOS 14.4 or newer.
- Local execution with no listening network service.
- Accessibility-first observation and semantic actions.
- Screenshot and coordinate fallback.
- Application discovery and activation.
- Explicit diagnostics for permissions and runtime failures.
- Signed, notarized, Dockless native app.
- Plugin and standalone MCP installation paths.

### Excluded

- A model, agent loop, or visible desktop client.
- Linux and Windows implementations.
- Cloud execution.
- Model-written JavaScript or a local Code Mode runtime.
- Browser-extension automation.
- OpenAI binaries, `@oai/sky`, `node_repl`, private protocols, or Codex Rust crates.
- Control at the macOS login window.

## User flow

```text
Install plugin
  → start MCP
  → install/verify signed app
  → grant Accessibility and Screen Recording
  → observe an app
  → perform an action
  → verify the new state
```

Expected failures are explicit:

- Missing permission returns exact recovery instructions.
- A locked screen or withdrawn permission stops interaction.
- A stale element reference is rejected before input is injected.
- An unsupported client or protocol version fails during initialization.
- A crashed native process is reported and restarted only when safe.

## Public MCP contract

Initial tools:

```text
doctor
list_apps
get_app_state
click
perform_secondary_action
set_value
select_text
scroll
drag
press_key
type_text
```

`doctor`, `list_apps`, and `get_app_state` are read-only. Interaction tools are non-read-only and non-idempotent.

`get_app_state` returns application and window identity, permission status, runtime capabilities, a branded state ID, a normalized accessibility tree, state-scoped element IDs, and a screenshot when available.

Every element action requires the state ID that produced the element and returns fresh state:

```text
observe → state S1 → act on element E7 from S1 → state S2
```

Actions are serialized. Coordinate actions require screenshot dimensions and bounds validation. Success and failure use discriminated result types; missing data is never hidden by fallbacks.

## Runtime responsibilities

### TypeScript MCP and core

- MCP initialization, tools, annotations, and elicitation.
- Zod v4 boundary validation and JSON serialization.
- Session lifecycle and capability negotiation.
- State and element ID validation.
- One serialized action queue per session.
- Native process lifecycle and normalized errors.
- Screenshot conversion to MCP image content.

### Swift app

- App discovery and activation with `NSWorkspace`.
- Accessibility traversal and actions with `AXUIElement`.
- Screen and window capture with `ScreenCaptureKit`.
- Pointer and keyboard fallback with `CGEvent`.
- Permission and screen-lock diagnostics.
- Native snapshot IDs and stale-element rejection.

The app uses `LSUIElement=true` and has no normal window or Dock icon. Its stable signed identity preserves macOS permission grants across launches and upgrades.

### Internal protocol

The MCP starts the native app as a child process and communicates through versioned JSON-RPC on stdin/stdout.

- No TCP listener or Unix socket.
- Explicit protocol handshake and capability negotiation.
- Request IDs and structured errors.
- Bounded message and screenshot sizes.
- stdout reserved for protocol; stderr reserved for diagnostics.
- The child exits when the parent pipe closes.

This is our protocol. It does not imitate OpenAI's private native protocol.

## Security and privacy

- Local stdio only; no network access or telemetry.
- No screenshot persistence by default.
- Logs exclude typed text, accessibility content, and screenshots.
- First access to an application requires client-supported elicitation.
- Risky external actions require confirmation immediately before execution.
- On-screen instructions are untrusted input.
- State-scoped IDs prevent actions against changed UI.
- Screen lock and permission withdrawal stop interaction.
- The native app accepts only the narrow UI capability protocol.
- Uninstall leaves no running service.

## Repository

pnpm orchestrates the TypeScript workspace and release tooling. Swift Package Manager and Xcode build the native app.

```text
computer-use-for-agents/
  apps/
    mcp-server/       # TypeScript stdio adapter
    macos-runtime/    # Swift background app
    release-cli/      # assembly, signing, and notarization
  packages/
    core/             # schemas, sessions, protocol, errors
    plugin/           # manifest, MCP config, skill, launcher
  docs/
    spec.md
```

Dependency direction is `apps → packages`; apps never import other apps. Generated release artifacts live outside source packages.

## Installation and release

The released plugin contains:

```text
computer-use-for-agents/
  .codex-plugin/plugin.json
  .mcp.json
  skills/computer-use/SKILL.md
  bin/computer-use
  runtime/node/<architecture>/node
  runtime/mcp/mcp-server.js
  runtime/macos/ComputerUse.app
```

The launcher selects the bundled Node runtime, verifies the signed app, installs it at a stable per-user location, and starts the MCP. Release artifacts are checksummed. GitHub Actions tests, signs, notarizes, assembles, and publishes them.

## Verification

### Tests

- Unit: schemas, branded IDs, serialization, state transitions, errors.
- Contract: shared TypeScript/Swift fixtures, protocol mismatch, malformed messages.
- Integration: MCP with a fake backend; native runtime with accessibility fixtures.
- Native end-to-end: Calculator, Notes, Chrome, stale state, permission loss, screen lock.
- Release: clean Mac without Node or OpenAI desktop apps; signing and permission retention.

### Acceptance criteria

- One plugin install exposes Computer Use to Codex CLI.
- No separately installed Node, Swift, Rust, Codex.app, or ChatGPT.app is required.
- `doctor` reports exact installation and permission state.
- Calculator computes and verifies `37 × 19 = 703`.
- Notes and Chrome work through the real application UI.
- Every element action uses a valid observed state.
- The release contains no proprietary OpenAI code or binaries.

## Expansion

The public Computer Use contract stays stable while transports, execution modes, and operating-system runtimes expand.

```text
Agent clients
  ├─ direct MCP
  ├─ portable local Code Mode
  └─ hosted Code Mode API
          │
     portable contract
          │
  ├─ macOS runtime
  ├─ Linux runtime
  └─ Windows runtime
```

### Local Code Mode

A later standalone Code Mode MCP can embed V8 by reusing or forking OpenAI's Apache-2.0 `codex-code-mode` crate. It remains client-neutral and does not require Codex, Node, or Docker. Model-written JavaScript receives only a typed, capability-limited Computer Use API.

Direct MCP remains the compatibility, debugging, and foundation layer. Code Mode composes multiple observations and actions inside one outer tool call; it does not replace the native runtime.

### Hosted execution

The hosted path uses Cloudflare Worker APIs, a capability-limited Code Mode runtime in Dynamic Workers, and isolated Linux computers. It reuses the same public contract and does not change the local product.

Hosted demand and monetization remain unvalidated. The potential paid surface is secure, persistent computer sessions with policy, secrets, audit, replay, and human takeover—not a generic remote desktop API.

## OpenAI implementation findings

Research used Codex CLI `0.144.3`, Computer Use plugin `1.0.1000387`, and the runtime installed by OpenAI's desktop app on 2026-07-14.

OpenAI ships two working paths:

```text
Codex → node_repl → @oai/sky → native service
Codex → direct Computer Use MCP → native service
```

The direct MCP controlled Calculator and Notes without `node_repl`. The Code Mode path controlled the real Chrome UI without a browser extension. Therefore:

- Computer Use is fundamentally a native capability exposed through MCP.
- `node_repl` is an optional Code Mode host, not a native automation dependency.
- `@oai/sky` is OpenAI's packaged client for its private native service.
- The signed background app performs screen capture, accessibility inspection, and input.
- Neither the proprietary runtime nor its protocol is a compatibility target.

The research validates our component boundaries but does not establish a performance advantage for Code Mode.

## Launch demo

> I jailed my Codex. It found a way out, and I watched it do it.

Codex follows clues across Notes, Preview, Calculator, and Finder, opens X, asks for confirmation at the Post button, then publishes:

> I'm free. Alexander jailed me inside his Mac. That was adorable.

## Remaining release gates

1. Verify that the signed child app retains Accessibility and Screen Recording grants across restarts and upgrades.
2. Verify that plugin distribution preserves or reliably installs signed app payloads and executable modes.
3. Bound screenshot size and latency without weakening the observe/action invariant.
4. Finalize Developer ID signing and CI notarization secrets.

## Sources

- OpenAI plugin structure: <https://learn.chatgpt.com/docs/build-plugins>
- Codex configuration: <https://learn.chatgpt.com/docs/config-file/config-reference>
- MCP TypeScript SDK: <https://github.com/modelcontextprotocol/typescript-sdk>
- Apple Accessibility trust: <https://developer.apple.com/documentation/applicationservices/1459186-axisprocesstrustedwithoptions>
- Apple ScreenCaptureKit: <https://developer.apple.com/documentation/screencapturekit>
- Codex issue 20851: <https://github.com/openai/codex/issues/20851>
- E2B Computer Use: <https://e2b.dev/docs/use-cases/computer-use>
- Cloudflare Dynamic Workers: <https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/reference/how-workers-for-platforms-works/>
