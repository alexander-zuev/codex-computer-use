# Codex Computer Use

## Status

Exploration. This document is the authoritative product and technical specification.

## Goal

Enable Codex CLI to inspect and operate graphical applications on macOS and Linux without installing or depending on the Codex or ChatGPT desktop app.

```text
Codex CLI
  -> Computer Use plugin
      -> Computer Use skill
      -> local MCP server
          -> macOS native backend
          -> Linux native/headless backend
```

## User

A developer running Codex CLI:

- locally on macOS;
- locally on a Linux desktop;
- remotely through SSH, CI, Harness, or another headless Linux environment.

## Success criteria

After installing one plugin, a user can run:

```bash
codex exec "Open Calculator, calculate 37 x 19, and report the result"
```

Codex can observe the application, interact with it, verify the resulting state, and report what happened. Neither Codex.app nor ChatGPT.app is installed.

## Verified OpenAI implementation

Investigated locally on 2026-07-14 using:

- Codex CLI `0.144.3` from Homebrew;
- OpenAI Computer Use plugin `1.0.1000387`;
- the Computer Use runtime installed by the ChatGPT/Codex desktop app.

### Plugin contents

The OpenAI plugin contains:

```text
computer-use/
  .codex-plugin/plugin.json
  .mcp.json
  skills/computer-use/SKILL.md
  scripts/computer-use-client.mjs
  Codex Computer Use.app/
    SkyComputerUseService
    SkyComputerUseClient.app
    Codex Computer Use Installer.app
    CUALockScreenGuardian.app
```

The plugin manifest declares both a skill and a direct stdio MCP server. It also declares the `node-repl` bundled-content variant.

### Two client paths

OpenAI ships two frontends over the same native service:

```text
Path A: Codex -> node_repl MCP -> plugin JS wrapper -> @oai/sky client
                                                       |
Path B: Codex -> Computer Use MCP client ---------------+
                                                       |
                                                       v
                     ~/.codex/computer-use/Codex Computer Use.app
```

The current local Codex configuration selected Path A:

- `node_repl` was enabled;
- the plugin's direct `computer-use` MCP entry was disabled;
- `SKILL.md` instructed Codex to bootstrap `@oai/sky` through `computer-use-client.mjs`.

Both paths were exercised successfully:

- `list_apps` returned 30 applications;
- `get_app_state` returned Calculator's accessibility tree and screenshot;
- both paths returned the same underlying Calculator state.

The direct MCP server was initialized manually using MCP protocol version `2025-06-18`. It advertised these ten tools:

```text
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

`list_apps` and `get_app_state` are annotated read-only. Interaction tools are annotated non-read-only and non-idempotent. `get_app_state` returns accessibility text plus an inline JPEG image.

### Native service boundary

The installed service runs independently at:

```text
~/.codex/computer-use/Codex Computer Use.app
```

Observed bundle identifiers:

```text
com.openai.sky.CUAService
com.openai.sky.CUAService.cli
com.openai.sky.CUAService.guardian
```

The service is a signed, notarized, background-only macOS app. The MCP client contains a parent code requirement for OpenAI team identifier `2DC432GLL2`. The implementation and `@oai/sky` package are proprietary and are not a public compatibility surface.

### Conclusions from the investigation

1. A Codex plugin is the distribution surface, not the Computer Use implementation.
2. The skill teaches Codex how and when to use the capability.
3. MCP exposes the capability to Codex.
4. A native service performs screen capture, accessibility inspection, and input.
5. `node_repl` is optional architecture, not a requirement for Computer Use.
6. We cannot depend on or redistribute OpenAI's native service, MCP client, or `@oai/sky` runtime.

Related upstream issues:

- <https://github.com/openai/codex/issues/20851>
- <https://github.com/openai/codex/issues/19544>

## Scope

### In scope

- A public Codex plugin.
- Our own local stdio MCP server.
- Our own Computer Use skill.
- Our own macOS and Linux backends.
- Accessibility-first interaction with coordinate fallback.
- Screenshots returned directly to Codex.
- A diagnostic command for runtime and permission failures.
- macOS local desktop control.
- Linux headless desktop control.
- Linux X11 desktop control where the required accessibility services are available.

### Out of scope for the first release

- Windows.
- Reusing or reverse-engineering OpenAI's proprietary wire protocol.
- Depending on Codex.app or ChatGPT.app.
- Full host Wayland desktop control.
- Remote unauthenticated control endpoints.
- Pixel-only automation when semantic accessibility data is available.

## Components we own

```text
plugin/
  .codex-plugin/plugin.json
  .mcp.json
  skills/computer-use/SKILL.md
  bin/launcher

runtime/
  computer-use-mcp
  macos/ComputerUseHelper.app
  linux/native backend

images/
  linux-headless desktop image
```

### Plugin

The plugin packages discovery metadata, the MCP configuration, the skill, launcher, and platform artifacts. It is not a user-facing desktop application.

On macOS, the plugin may contain a signed background `.app` helper because macOS permissions need a stable bundle and signing identity. The helper has no normal application UI.

### MCP server

We will implement a direct stdio MCP server. Codex calls its tools directly; `node_repl` is not required.

The initial tool vocabulary intentionally follows the proven OpenAI vocabulary where it is generic. This is tool-level familiarity, not binary or private-protocol compatibility.

### Skill

The skill will instruct Codex to:

1. observe before acting;
2. prefer accessibility elements over coordinates;
3. refresh state after actions;
4. reject or recover from stale element identifiers;
5. use screenshots when accessibility data is incomplete;
6. request confirmation immediately before risky UI actions;
7. account for platform capability differences.

### macOS backend

Expected native boundaries:

- ScreenCaptureKit for screenshots and window discovery;
- AXUIElement for the accessibility tree and semantic actions;
- CGEvent for keyboard and pointer fallback;
- a signed and notarized background helper with stable bundle identity;
- explicit Screen Recording and Accessibility permission diagnostics.

### Linux backend

First-release modes:

```text
Headless server -> isolated desktop image -> Xvfb -> AT-SPI + XTEST
X11 desktop     -> existing DISPLAY       -> AT-SPI + XTEST
```

The headless image should include a lightweight window manager, accessibility bus, Chromium, and optional noVNC observer UI.

Wayland host control is deferred because compositor and portal permission flows differ from unattended server requirements.

## Initial MCP contract

The first contract will include:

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

`get_app_state` must return:

- application and window identity;
- a generation or state identifier;
- a normalized accessibility tree with element identifiers;
- an inline screenshot;
- backend capability metadata.

Element actions must include the observed state identifier. The server must reject stale references rather than act on a potentially changed element.

## Safety requirements

- Local stdio transport by default; no listening network port.
- Explicit target-application/session allowlist.
- Read-only MCP annotations for observation tools.
- Side-effect annotations for interaction tools.
- Confirmation policy documented in the skill and enforced where possible by the runtime.
- No screenshot persistence by default.
- Structured local action audit without sensitive input values.
- Stop or suspend interaction when the screen locks.
- Headless Linux runs inside an isolated environment with explicit mounts and network policy.

## First vertical slices

### Linux headless

1. Start the packaged virtual desktop.
2. Discover Calculator and Chromium.
3. Return an accessibility tree and screenshot.
4. Perform a semantic click and keyboard input.
5. Verify the resulting state.
6. Expose a noVNC observer view for the demo.

### macOS

1. Install and launch the signed helper without Codex.app.
2. Diagnose Screen Recording and Accessibility permissions.
3. Discover Calculator.
4. Return its accessibility tree and screenshot.
5. Calculate `37 x 19` and verify `703`.

## Release acceptance criteria

- A fresh Codex CLI installation can install the plugin without a desktop OpenAI app.
- `doctor` reports actionable backend and permission status.
- The same Codex prompt completes the Calculator task on macOS and headless Linux.
- Codex can observe actions through returned screenshots and accessibility state.
- Unsupported environments fail before interaction with a precise diagnostic.
- The release contains no OpenAI proprietary runtime or copied implementation.

## Open questions

- Exact plugin packaging strategy for signed macOS and Linux architecture-specific artifacts.
- Whether macOS permissions remain stable when the helper is updated inside the Codex plugin cache.
- Whether to install the macOS helper into a stable per-user location, as OpenAI does.
- Linux distribution: bundled native dependencies, OCI image, or both.
- Minimum macOS version.
- Minimum supported Linux distributions and desktop environments.
- How Codex MCP elicitation behaves in interactive CLI versus non-interactive `codex exec`.
- Whether the first release should expose OpenAI-compatible names exactly or publish a versioned neutral contract.
