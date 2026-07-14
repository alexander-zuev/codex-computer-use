import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'

import { MacosComputerBackend } from './backends/macos/macos-computer-backend.js'
import { ComputerUseService } from './computer-use/computer-use-service.js'
import { createMcpServer } from './mcp/create-mcp-server.js'

export function createMcpApplication(): McpServer {
  const backend = new MacosComputerBackend()
  const computerUse = new ComputerUseService(backend)

  return createMcpServer({ computerUse })
}

export async function startMcpServer(transport: Transport): Promise<McpServer> {
  const server = createMcpApplication()

  await server.connect(transport)

  return server
}

if (import.meta.main) {
  startMcpServer(new StdioServerTransport()).catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
}
