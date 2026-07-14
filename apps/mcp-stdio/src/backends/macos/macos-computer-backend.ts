import { Effect } from 'effect'

import type { ComputerBackend } from '../../computer-use/computer-backend'
import type { RuntimeStatus } from '../../computer-use/runtime-status'

export class MacosComputerBackend implements ComputerBackend {
  getRuntimeStatus(): Effect.Effect<RuntimeStatus> {
    return Effect.succeed({
      status: 'unavailable',
      platform: 'macos',
      reason: 'not_implemented',
    })
  }
}
