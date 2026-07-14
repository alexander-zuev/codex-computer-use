import { doctorInputSchema, doctorOutputSchema } from '@computer-use-for-agents/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import type { ComputerUseService } from '../computer-use/computer-use-service.js'

interface CreateMcpServerOptions {
  computerUse: ComputerUseService
}

export function createMcpServer({ computerUse }: CreateMcpServerOptions): McpServer {
  const server = new McpServer({
    name: 'computer-use-for-agents',
    version: '0.1.0',
  })

  server.registerTool(
    'doctor',
    {
      title: 'Check Computer Use',
      description:
        'Check whether the local runtime and required OS permissions are available. Makes no changes.',
      inputSchema: doctorInputSchema,
      outputSchema: doctorOutputSchema,
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      const status = await computerUse.doctor()

      return {
        content: [{ type: 'text', text: JSON.stringify(status) }],
        structuredContent: { runtime: status },
      }
    },
  )

  return server
}
