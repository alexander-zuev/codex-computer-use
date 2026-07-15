import { PassThrough } from 'node:stream'

import { MacosComputerBackendLive } from '@stdio/backends/macos/macos-computer-backend'
import { ComputerUseLive } from '@stdio/computer-use/computer-use-service'
import { serveMcp } from '@stdio/mcp/serve-mcp'
import { Effect, Layer, Logger } from 'effect'
import { describe, expect, test } from 'vitest'

const TestLive = Layer.merge(
  ComputerUseLive.pipe(Layer.provide(MacosComputerBackendLive)),
  Logger.layer([]),
)

describe('serveMcp', () => {
  test('stops when stdin ends', async () => {
    const stdin = new PassThrough()
    const server = Effect.runPromise(
      serveMcp({ stdin, stdout: new PassThrough() }).pipe(Effect.provide(TestLive)),
    )

    stdin.end()

    await expect(server).resolves.toBeUndefined()
  })
})
