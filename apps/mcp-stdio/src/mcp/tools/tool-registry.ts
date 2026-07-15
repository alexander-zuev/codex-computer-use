import { doctorTool } from '@cufa-ai/mcp'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import type { ToolExecutor } from '@stdio/mcp/tool-executor'
import { createDoctorHandler } from '@stdio/mcp/tools/doctor/create-doctor-handler'

interface CreateToolRegistryOptions {
  computerUse: ComputerUseService
  executeTool: ToolExecutor
}

export function createToolRegistry({ computerUse, executeTool }: CreateToolRegistryOptions) {
  return [
    {
      definition: doctorTool,
      handler: createDoctorHandler(computerUse, executeTool),
    },
  ] as const
}
