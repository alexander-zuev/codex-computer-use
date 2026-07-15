import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import { ComputerUse } from '@stdio/computer-use/computer-use-service'
import { createMcpServer, mcpServerInfo } from '@stdio/mcp/create-mcp-server'
import { createToolExecutor } from '@stdio/mcp/tool-executor'
import { McpServerCloseError, McpServerConnectionError } from '@stdio/runtime/errors'
import { Effect } from 'effect'

type RunProgram = <A, E>(program: Effect.Effect<A, E>) => Promise<A>

function configureLifecycle(
  server: McpServer,
  runProgram: RunProgram,
  transportName: string,
): Effect.Effect<Promise<void>> {
  return Effect.sync(
    () =>
      new Promise<void>((resolve) => {
        server.server.oninitialized = () => {
          const client = server.server.getClientVersion()
          const clientMetadata =
            client === undefined
              ? {}
              : {
                  clientName: client.name,
                  clientVersion: client.version,
                }

          void runProgram(
            Effect.logInfo('mcp_client_initialized').pipe(
              Effect.annotateLogs({ transport: transportName, ...clientMetadata }),
            ),
          )
        }
        server.server.onerror = (error) => {
          void runProgram(
            Effect.logError('mcp_server_transport_failed').pipe(
              Effect.annotateLogs({ error, transport: transportName }),
            ),
          )
        }
        server.server.onclose = () => resolve()
      }),
  )
}

function closeMcpServer(server: McpServer): Effect.Effect<void, McpServerCloseError> {
  return Effect.tryPromise({
    try: () => server.close(),
    catch: (cause) => new McpServerCloseError({ cause }),
  })
}

function reportCloseFailure(error: McpServerCloseError, transportName: string) {
  return Effect.logError('mcp_server_close_failed').pipe(
    Effect.annotateLogs({ error, transport: transportName }),
  )
}

function releaseMcpServer(server: McpServer, transportName: string): Effect.Effect<void> {
  return closeMcpServer(server).pipe(
    Effect.tap(() =>
      Effect.logInfo('mcp_server_stopped').pipe(Effect.annotateLogs({ transport: transportName })),
    ),
    Effect.catch((error) => reportCloseFailure(error, transportName)),
  )
}

/** Owns one MCP connection from transport startup through deterministic shutdown. */
export function serveMcp(
  transport: Transport,
  transportName = 'unknown',
): Effect.Effect<void, McpServerConnectionError, ComputerUse> {
  return Effect.scoped(
    Effect.gen(function* () {
      const computerUse = yield* ComputerUse
      const services = yield* Effect.context<ComputerUse>()
      const runProgram = Effect.runPromiseWith(services)
      const server = createMcpServer({
        computerUse,
        executeTool: createToolExecutor(runProgram),
      })
      const closeSignal = yield* configureLifecycle(server, runProgram, transportName)

      yield* Effect.acquireRelease(
        Effect.tryPromise({
          try: () => server.connect(transport),
          catch: (cause) => new McpServerConnectionError({ cause }),
        }).pipe(
          Effect.tapError(() =>
            closeMcpServer(server).pipe(
              Effect.catch((error) => reportCloseFailure(error, transportName)),
            ),
          ),
          Effect.as(server),
        ),
        () => releaseMcpServer(server, transportName),
      )

      yield* Effect.logInfo('mcp_server_started').pipe(
        Effect.annotateLogs({
          serverName: mcpServerInfo.name,
          serverVersion: mcpServerInfo.version,
          transport: transportName,
        }),
      )
      yield* Effect.promise(() => closeSignal)
    }),
  )
}
