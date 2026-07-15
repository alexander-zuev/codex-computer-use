import { doctorTool } from '@cufa-ai/mcp'
import type { ComputerUseService } from '@stdio/computer-use/computer-use-service'
import type { RunEffect } from '@stdio/mcp/run-effect'
import { createDoctorHandler } from '@stdio/mcp/tools/doctor/create-doctor-handler'

interface CreateToolRegistryOptions {
  computerUse: ComputerUseService
  runEffect: RunEffect
}

export function createToolRegistry({ computerUse, runEffect }: CreateToolRegistryOptions) {
  return [
    {
      definition: doctorTool,
      handler: createDoctorHandler(computerUse, runEffect),
    },
  ] as const
}
