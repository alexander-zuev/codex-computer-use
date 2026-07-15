import { doctorTool } from '@cufa-ai/mcp'
import type { ToolCallback } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import type { ToolExecutor } from '@stdio/mcp/tool-executor'

export function createDoctorHandler(
  computerUse: ComputerUseService,
  executeTool: ToolExecutor,
): ToolCallback<typeof doctorTool.configuration.inputSchema> {
  return () =>
    executeTool({
      operation: computerUse.getRuntimeStatus(),
      onSuccess: (status) => ({
        content: [{ type: 'text', text: JSON.stringify(status) }],
        structuredContent: { runtime: status },
      }),
    })
}
