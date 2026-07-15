import type { ToolAnnotations } from '@modelcontextprotocol/sdk/types.js'
import { z } from 'zod'

export const runtimeStatusSchema = z.discriminatedUnion('status', [
  z.strictObject({
    status: z.literal('ready'),
    platform: z.literal('macos'),
  }),
  z.strictObject({
    status: z.literal('unavailable'),
    platform: z.literal('macos'),
    reason: z.literal('not_implemented'),
  }),
])

export const doctorInputSchema = z.strictObject({})

export const doctorOutputSchema = z.strictObject({
  runtime: runtimeStatusSchema,
})

export const doctorTool = {
  name: 'doctor',
  configuration: {
    title: 'Check Computer Use',
    description:
      'Check whether the local runtime and required OS permissions are available. Makes no changes.',
    inputSchema: doctorInputSchema,
    outputSchema: doctorOutputSchema,
    annotations: {
      readOnlyHint: true,
      openWorldHint: false,
    } satisfies ToolAnnotations,
  },
} as const

export type RuntimeStatus = z.infer<typeof runtimeStatusSchema>
export type DoctorInput = z.infer<typeof doctorInputSchema>
export type DoctorOutput = z.infer<typeof doctorOutputSchema>
