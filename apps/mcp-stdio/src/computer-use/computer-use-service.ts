import { ComputerBackend } from '@stdio/computer-use/computer-backend'
import type { RuntimeStatus } from '@stdio/computer-use/runtime-status'
import { Context, Effect, Layer } from 'effect'

export class ComputerUse extends Context.Service<
  ComputerUse,
  {
    readonly getRuntimeStatus: () => Effect.Effect<RuntimeStatus>
  }
>()('@cufa-ai/stdio/ComputerUse') {}

export type ComputerUseService = Context.Service.Shape<typeof ComputerUse>

export const ComputerUseLive = Layer.effect(
  ComputerUse,
  Effect.map(ComputerBackend, (backend) => ({
    getRuntimeStatus: backend.getRuntimeStatus,
  })),
)
