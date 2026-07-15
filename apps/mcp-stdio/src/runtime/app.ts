import { MacosComputerBackendLive } from '@stdio/backends/macos/macos-computer-backend'
import { ComputerUseLive } from '@stdio/computer-use/computer-use-service'
import { AppConfigLive } from '@stdio/runtime/config'
import { LoggerLevelLive } from '@stdio/runtime/logger'
import { Layer } from 'effect'

export const MainLive = Layer.merge(
  ComputerUseLive.pipe(Layer.provide(MacosComputerBackendLive)),
  LoggerLevelLive.pipe(Layer.provide(AppConfigLive)),
)
