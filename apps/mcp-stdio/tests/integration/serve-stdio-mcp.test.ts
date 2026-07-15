import { PassThrough } from 'node:stream'

import { MacosComputerBackendLive } from '@stdio/backends/macos/macos-computer-backend'
import { ComputerUseLive } from '@stdio/computer-use/computer-use-service'
import { serveStdioMcp } from '@stdio/mcp/serve-stdio-mcp'
import { Effect, Layer, Logger } from 'effect'
import { describe, expect, test } from 'vitest'

const TestLive = Layer.merge(
  ComputerUseLive.pipe(Layer.provide(MacosComputerBackendLive)),
  Logger.replace(Logger.defaultLogger, Logger.none),
)

describe('serveStdioMcp', () => {
  test('stops when stdin ends', async () => {
    const stdin = new PassThrough()
    const server = Effect.runPromise(
      serveStdioMcp(stdin, new PassThrough()).pipe(Effect.provide(TestLive)),
    )

    stdin.end()

    await expect(server).resolves.toBeUndefined()
  })
})
