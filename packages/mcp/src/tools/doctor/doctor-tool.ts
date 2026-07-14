import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { Effect } from 'effect'

import { doctorInputSchema, doctorOutputSchema, type RuntimeStatus } from './doctor-schemas'

interface RegisterDoctorToolOptions {
  server: McpServer
  doctor: Effect.Effect<RuntimeStatus>
}

export function registerDoctorTool({ server, doctor }: RegisterDoctorToolOptions): void {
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
      const status = await Effect.runPromise(doctor)

      return {
        content: [{ type: 'text', text: JSON.stringify(status) }],
        structuredContent: { runtime: status },
      }
    },
  )
}
