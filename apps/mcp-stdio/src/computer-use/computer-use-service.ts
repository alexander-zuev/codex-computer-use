import { ComputerBackend } from '@stdio/computer-use/computer-backend'
import type { RuntimeStatus } from '@stdio/computer-use/runtime-status'
import { Context, Effect, Layer } from 'effect'

export class ComputerUse extends Context.Tag('@cufa-ai/stdio/ComputerUse')<
  ComputerUse,
  {
    readonly getRuntimeStatus: () => Effect.Effect<RuntimeStatus>
  }
>() {}

export type ComputerUseService = Context.Tag.Service<ComputerUse>

export const ComputerUseLive = Layer.effect(
  ComputerUse,
  Effect.map(ComputerBackend, (backend) => ({
    getRuntimeStatus: backend.getRuntimeStatus,
  })),
)
