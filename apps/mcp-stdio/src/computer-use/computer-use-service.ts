import type { Effect } from 'effect'

import type { ComputerBackend } from './computer-backend'
import type { RuntimeStatus } from './runtime-status'

export class ComputerUseService {
  constructor(private readonly backend: ComputerBackend) {}

  doctor(): Effect.Effect<RuntimeStatus> {
    return this.backend.getRuntimeStatus()
  }
}
