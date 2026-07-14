import type { ComputerBackend } from './computer-backend.js'
import type { RuntimeStatus } from './runtime-status.js'

export class ComputerUseService {
  constructor(private readonly backend: ComputerBackend) {}

  doctor(): Promise<RuntimeStatus> {
    return this.backend.getRuntimeStatus()
  }
}
