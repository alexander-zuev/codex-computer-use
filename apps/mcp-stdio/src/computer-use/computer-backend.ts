import type { RuntimeStatus } from '@stdio/computer-use/runtime-status'
import { Context, type Effect } from 'effect'

export class ComputerBackend extends Context.Service<
  ComputerBackend,
  {
    readonly getRuntimeStatus: () => Effect.Effect<RuntimeStatus>
  }
>()('@cufa-ai/stdio/ComputerBackend') {}
