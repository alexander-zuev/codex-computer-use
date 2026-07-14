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

export type RuntimeStatus = z.infer<typeof runtimeStatusSchema>
export type DoctorInput = z.infer<typeof doctorInputSchema>
export type DoctorOutput = z.infer<typeof doctorOutputSchema>
