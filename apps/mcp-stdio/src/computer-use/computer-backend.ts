import type { Effect } from 'effect'

import type { RuntimeStatus } from './runtime-status'

export interface ComputerBackend {
  getRuntimeStatus(): Effect.Effect<RuntimeStatus>
}
