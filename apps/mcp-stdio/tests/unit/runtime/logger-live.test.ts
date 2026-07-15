import { AppConfig } from '@stdio/runtime/config'
import { LoggerLive } from '@stdio/runtime/logger'
import { Effect, Layer, LogLevel } from 'effect'
import { afterEach, describe, expect, test, vi } from 'vitest'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('LoggerLive', () => {
  test('writes allowed logs only to stderr', async () => {
    const stderr = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const stdout = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const layer = LoggerLive.pipe(
      Layer.provide(Layer.succeed(AppConfig, { logLevel: LogLevel.Info })),
    )

    await Effect.runPromise(
      Effect.logDebug('hidden').pipe(
        Effect.zipRight(Effect.logInfo('ready')),
        Effect.annotateLogs({ component: 'mcp' }),
        Effect.provide(layer),
      ),
    )

    expect(stderr).toHaveBeenCalledOnce()
    expect(stderr.mock.calls[0]?.join(' ')).toContain('ready')
    expect(stderr.mock.calls[0]?.join(' ')).toContain('component=mcp')
    expect(stdout).not.toHaveBeenCalled()
  })
})
