import { MacosComputerBackendLive } from '@stdio/backends/macos/macos-computer-backend'
import { ComputerUseLive } from '@stdio/computer-use/computer-use-service'
import { AppConfigLive } from '@stdio/runtime/config'
import { LoggerLive } from '@stdio/runtime/logger'
import { Layer } from 'effect'

/** Composes the production services required by the stdio application. */
export const AppDependencies = Layer.merge(
  ComputerUseLive.pipe(Layer.provide(MacosComputerBackendLive)),
  LoggerLive.pipe(Layer.provide(AppConfigLive)),
)
