import { doctorTool, type DoctorOutput } from '@cufa-ai/mcp'
import type { ToolCallback } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import { createToolSuccessResult, type ToolExecutor } from '@stdio/mcp/tool-executor'
import { Effect } from 'effect'

export function createDoctorHandler(
  computerUse: ComputerUseService,
  executeTool: ToolExecutor,
): ToolCallback<typeof doctorTool.configuration.inputSchema> {
  return () =>
    executeTool({
      toolName: doctorTool.name,
      effect: computerUse.getRuntimeStatus().pipe(
        Effect.map((status) =>
          createToolSuccessResult({
            runtime: status,
          } satisfies DoctorOutput),
        ),
      ),
    })
}
