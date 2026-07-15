import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import type { RunEffect } from '@stdio/mcp/run-effect'
import { createToolRegistry } from '@stdio/mcp/tool-registry'

interface CreateMcpServerOptions {
  computerUse: ComputerUseService
  runEffect: RunEffect
}

export const mcpServerInfo = {
  name: 'cufa-ai',
  version: '0.1.0',
} as const

export function createMcpServer({ computerUse, runEffect }: CreateMcpServerOptions): McpServer {
  const server = new McpServer(mcpServerInfo)

  for (const { definition, handler } of createToolRegistry({ computerUse, runEffect })) {
    server.registerTool(definition.name, definition.configuration, handler)
  }

  return server
}
