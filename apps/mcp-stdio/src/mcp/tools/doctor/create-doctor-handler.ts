import { doctorTool } from '@cufa-ai/mcp'
import type { ToolCallback } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import type { RunEffect } from '@stdio/mcp/run-effect'
import { runToolEffect } from '@stdio/mcp/run-tool-effect'

export function createDoctorHandler(
  computerUse: ComputerUseService,
  runEffect: RunEffect,
): ToolCallback<typeof doctorTool.configuration.inputSchema> {
  return () =>
    runEffect(
      runToolEffect({
        effect: computerUse.getRuntimeStatus(),
        onSuccess: (status) => ({
          content: [{ type: 'text', text: JSON.stringify(status) }],
          structuredContent: { runtime: status },
        }),
      }),
    )
}
