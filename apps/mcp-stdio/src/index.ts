import { serveStdioMcp } from '@stdio/mcp/serve-stdio-mcp'
import { MainLive } from '@stdio/runtime/app'
import { StderrLoggerLive } from '@stdio/runtime/logger'
import { Cause, Effect } from 'effect'

/** Runs the stdio server and converts unhandled failures into one fatal process-level log. */
const main = serveStdioMcp().pipe(
  Effect.provide(MainLive),
  Effect.catchAllCause((cause) =>
    Cause.isInterruptedOnly(cause)
      ? Effect.void
      : Effect.logFatal('mcp_server_failed').pipe(
          Effect.annotateLogs({ cause: Cause.pretty(cause), transport: 'stdio' }),
          Effect.zipRight(
            Effect.sync(() => {
              process.exitCode = 1
            }),
          ),
        ),
  ),
  Effect.provide(StderrLoggerLive),
)

if (import.meta.main) {
  void Effect.runPromise(main)
}
