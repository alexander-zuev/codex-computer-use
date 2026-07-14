import type { ComputerBackend } from '../../computer-use/computer-backend.js'
import type { RuntimeStatus } from '../../computer-use/runtime-status.js'

export class MacosComputerBackend implements ComputerBackend {
  getRuntimeStatus(): Promise<RuntimeStatus> {
    return Promise.resolve({
      status: 'unavailable',
      platform: 'macos',
      reason: 'not_implemented',
    })
  }
}
