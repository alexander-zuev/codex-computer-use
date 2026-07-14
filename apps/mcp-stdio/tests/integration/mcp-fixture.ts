import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { test as baseTest } from 'vitest'

import { startMcpServer } from '../../src/index.js'

export { describe, expect } from 'vitest'

export const test = baseTest.extend<{ client: Client }>({
  // Vitest requires destructuring to statically resolve fixture dependencies.
  // oxlint-disable-next-line no-empty-pattern
  client: async ({}, use) => {
    const client = new Client({ name: 'test-client', version: '0.1.0' })
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    const [server] = await Promise.all([
      startMcpServer(serverTransport),
      client.connect(clientTransport),
    ])

    try {
      await use(client)
    } finally {
      await Promise.all([client.close(), server.close()])
    }
  },
})
