import { ComputerBackend } from '@stdio/computer-use/computer-backend'
import type { RuntimeStatus } from '@stdio/computer-use/runtime-status'
import { Effect, Layer } from 'effect'

export const MacosComputerBackendLive = Layer.succeed(
  ComputerBackend,
  ComputerBackend.of({
    getRuntimeStatus: (): Effect.Effect<RuntimeStatus> =>
      Effect.succeed({
        status: 'unavailable',
        platform: 'macos',
        reason: 'not_implemented',
      }),
  }),
)
