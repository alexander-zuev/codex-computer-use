import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { MacosComputerBackendLive } from '@stdio/backends/macos/macos-computer-backend'
import { ComputerUseLive } from '@stdio/computer-use/computer-use-service'
import { serveMcp } from '@stdio/mcp/serve-mcp'
import { Effect, Layer, Logger } from 'effect'
import { test as baseTest } from 'vitest'

export { describe, expect } from 'vitest'

export const test = baseTest.extend<{ client: Client }>({
  // Vitest requires destructuring to statically resolve fixture dependencies.
  // oxlint-disable-next-line no-empty-pattern
  client: async ({}, use) => {
    const client = new Client({ name: 'test-client', version: '0.1.0' })
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    const TestLive = Layer.merge(
      ComputerUseLive.pipe(Layer.provide(MacosComputerBackendLive)),
      Logger.replace(Logger.defaultLogger, Logger.none),
    )
    const server = Effect.runPromise(serveMcp(serverTransport).pipe(Effect.provide(TestLive)))

    try {
      await client.connect(clientTransport)
      await use(client)
    } finally {
      await client.close()
      await server
    }
  },
})
