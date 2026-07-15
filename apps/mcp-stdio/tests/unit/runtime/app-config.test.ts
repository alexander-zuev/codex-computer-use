import { AppConfig, AppConfigLive } from '@stdio/runtime/config'
import { ConfigProvider, Effect, Exit } from 'effect'
import { describe, expect, test } from 'vitest'

function loadConfig(values: Map<string, string>) {
  return AppConfig.pipe(
    Effect.provide(AppConfigLive),
    Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(Object.fromEntries(values)))),
  )
}

describe('AppConfigLive', () => {
  test('defaults the log level to info', async () => {
    const config = await Effect.runPromise(loadConfig(new Map()))

    expect(config.logLevel).toBe('Info')
  })

  test('loads a configured log level', async () => {
    const config = await Effect.runPromise(loadConfig(new Map([['LOG_LEVEL', 'Debug']])))

    expect(config.logLevel).toBe('Debug')
  })

  test('rejects an invalid log level', async () => {
    const exit = await Effect.runPromiseExit(loadConfig(new Map([['LOG_LEVEL', 'verbose']])))

    expect(Exit.isFailure(exit)).toBe(true)
  })
})
