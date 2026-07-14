import type { RuntimeStatus } from './runtime-status.js'

export interface ComputerBackend {
  getRuntimeStatus(): Promise<RuntimeStatus>
}
