import { NodeRuntime } from '@effect/platform-node'
import { serveStdioMcp } from '@stdio/mcp/serve-stdio-mcp'
import { MainLive } from '@stdio/runtime/app'
import { Cause, Console, Effect } from 'effect'

/** Runs the stdio server and reports unhandled failures once at the process boundary. */
const main = serveStdioMcp().pipe(
  Effect.provide(MainLive),
  Effect.tapCause((cause) =>
    Cause.hasInterruptsOnly(cause)
      ? Effect.void
      : Console.error('mcp_server_failed', Cause.pretty(cause)),
  ),
)

if (import.meta.main) {
  NodeRuntime.runMain(main, { disableErrorReporting: true })
}
