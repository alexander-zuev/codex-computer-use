import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import type { ToolExecutor } from '@stdio/mcp/tool-executor'
import { createToolRegistry } from '@stdio/mcp/tools/tool-registry'

interface CreateMcpServerOptions {
  computerUse: ComputerUseService
  executeTool: ToolExecutor
}

export const mcpServerInfo = {
  name: 'cufa-ai',
  version: '0.1.0',
} as const

export function createMcpServer({ computerUse, executeTool }: CreateMcpServerOptions): McpServer {
  const server = new McpServer(mcpServerInfo)

  for (const { definition, handler } of createToolRegistry({ computerUse, executeTool })) {
    server.registerTool(definition.name, definition.configuration, handler)
  }

  return server
}
