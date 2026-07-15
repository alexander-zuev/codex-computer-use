import type { Readable, Writable } from 'node:stream'

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import type { ComputerUse } from '@stdio/computer-use/computer-use-service'
import { serveMcp } from '@stdio/mcp/serve-mcp'
import type { McpServerConnectionError } from '@stdio/runtime/errors'
import { Effect } from 'effect'

function waitForEnd(stdin: Readable): Effect.Effect<void> {
  if (stdin.readableEnded) {
    return Effect.void
  }

  return Effect.callback<void>((resume) => {
    const onEnd = () => resume(Effect.void)

    stdin.once('end', onEnd)

    return Effect.sync(() => stdin.off('end', onEnd))
  })
}

export function serveStdioMcp(
  stdin: Readable = process.stdin,
  stdout: Writable = process.stdout,
): Effect.Effect<void, McpServerConnectionError, ComputerUse> {
  const transport = new StdioServerTransport(stdin, stdout)

  return Effect.raceFirst(serveMcp(transport, 'stdio'), waitForEnd(stdin))
}
