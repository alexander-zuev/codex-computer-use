import { NodeRuntime } from '@effect/platform-node'
import { serveMcp } from '@stdio/mcp/serve-mcp'
import { AppDependencies } from '@stdio/runtime/app-dependencies'
import { Cause, Console, Effect } from 'effect'

/** Runs the stdio server and reports unhandled failures once at the process boundary. */
const main = serveMcp().pipe(
  Effect.provide(AppDependencies),
  Effect.tapCause((cause) =>
    Cause.hasInterruptsOnly(cause)
      ? Effect.void
      : Console.error('mcp_server_failed', Cause.pretty(cause)),
  ),
)

if (import.meta.main) {
  NodeRuntime.runMain(main, { disableErrorReporting: true })
}
