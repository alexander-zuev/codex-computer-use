import { AppConfig, AppConfigLive } from '@stdio/runtime/config'
import { ConfigProvider, Effect, Exit, Layer, LogLevel } from 'effect'
import { describe, expect, test } from 'vitest'

function loadConfig(values: Map<string, string>) {
  return AppConfig.pipe(
    Effect.provide(AppConfigLive),
    Effect.provide(Layer.setConfigProvider(ConfigProvider.fromMap(values))),
  )
}

describe('AppConfigLive', () => {
  test('defaults the log level to info', async () => {
    const config = await Effect.runPromise(loadConfig(new Map()))

    expect(config.logLevel).toBe(LogLevel.Info)
  })

  test('loads a configured log level', async () => {
    const config = await Effect.runPromise(loadConfig(new Map([['LOG_LEVEL', 'DEBUG']])))

    expect(config.logLevel).toBe(LogLevel.Debug)
  })

  test('rejects an invalid log level', async () => {
    const exit = await Effect.runPromiseExit(loadConfig(new Map([['LOG_LEVEL', 'verbose']])))

    expect(Exit.isFailure(exit)).toBe(true)
  })
})
