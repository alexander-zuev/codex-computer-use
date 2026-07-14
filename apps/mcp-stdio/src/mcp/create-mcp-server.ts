import { registerDoctorTool } from '@computer-use-for-agents/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import type { ComputerUseService } from '../computer-use/computer-use-service'

interface CreateMcpServerOptions {
  computerUse: ComputerUseService
}

export function createMcpServer({ computerUse }: CreateMcpServerOptions): McpServer {
  const server = new McpServer({
    name: 'computer-use-for-agents',
    version: '0.1.0',
  })

  registerDoctorTool({ server, doctor: computerUse.doctor() })

  return server
}
