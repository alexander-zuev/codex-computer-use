import type { Readable, Writable } from 'node:stream'

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import { ComputerUse } from '@stdio/computer-use/computer-use-service'
import { createMcpServer, mcpServerInfo } from '@stdio/mcp/create-mcp-server'
import { createToolExecutor } from '@stdio/mcp/tool-executor'
import { McpServerConnectionError } from '@stdio/runtime/errors'
import { Effect } from 'effect'

type ServeMcpOptions =
  | {
      readonly transport: Transport
      readonly stdin?: never
      readonly stdout?: never
    }
  | {
      readonly transport?: never
      readonly stdin?: Readable
      readonly stdout?: Writable
    }

function waitForInputEnd(stdin: Readable): Effect.Effect<void> {
  if (stdin.readableEnded) {
    return Effect.void
  }

  return Effect.callback<void>((resume) => {
    const onEnd = () => resume(Effect.void)

    stdin.once('end', onEnd)

    return Effect.sync(() => stdin.off('end', onEnd))
  })
}

/** Serves one MCP connection until its transport or stdio input closes. */
export function serveMcp(
  options: ServeMcpOptions = {},
): Effect.Effect<void, McpServerConnectionError, ComputerUse> {
  return Effect.scoped(
    Effect.gen(function* () {
      const computerUse = yield* ComputerUse
      const services = yield* Effect.context<ComputerUse>()
      const runInAppContext = Effect.runPromiseWith(services)
      const usesStdio = options.transport === undefined
      const stdin = usesStdio ? (options.stdin ?? process.stdin) : undefined
      const transport = usesStdio
        ? new StdioServerTransport(stdin, options.stdout ?? process.stdout)
        : options.transport
      const server = createMcpServer({
        computerUse,
        executeTool: createToolExecutor(runInAppContext),
      })
      const serverClosed = yield* Effect.sync(
        () =>
          new Promise<void>((resolve) => {
            server.server.onclose = resolve
            server.server.onerror = (error) => {
              void runInAppContext(
                Effect.logError('mcp_server_transport_failed').pipe(Effect.annotateLogs({ error })),
              )
            }
          }),
      )

      yield* Effect.acquireRelease(Effect.succeed(server), () =>
        Effect.promise(() => server.close()).pipe(
          Effect.tap(() => Effect.logInfo('mcp_server_stopped')),
        ),
      )

      yield* Effect.tryPromise({
        try: () => server.connect(transport),
        catch: (cause) => new McpServerConnectionError({ cause }),
      })

      yield* Effect.logInfo('mcp_server_started').pipe(
        Effect.annotateLogs({
          serverName: mcpServerInfo.name,
          serverVersion: mcpServerInfo.version,
        }),
      )

      const transportClosed = Effect.promise(() => serverClosed)

      yield* stdin === undefined
        ? transportClosed
        : Effect.raceFirst(transportClosed, waitForInputEnd(stdin))
    }),
  )
}
