import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { runToolEffect } from '@stdio/mcp/run-tool-effect'
import { Effect, Logger } from 'effect'
import { describe, expect, test } from 'vitest'

const TestLoggerLive = Logger.replace(Logger.defaultLogger, Logger.none)
const successResult: CallToolResult = { content: [{ type: 'text', text: 'ready' }] }

describe('runToolEffect', () => {
  test('maps a successful value', async () => {
    const result = await Effect.runPromise(
      runToolEffect({ effect: Effect.succeed('ready'), onSuccess: () => successResult }),
    )

    expect(result).toEqual(successResult)
  })

  test('returns the public message for an expected failure', async () => {
    const result = await Effect.runPromise(
      runToolEffect({
        effect: Effect.fail({ publicMessage: 'Runtime unavailable.' }),
        onSuccess: () => successResult,
      }).pipe(Effect.provide(TestLoggerLive)),
    )

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'Runtime unavailable.' }],
    })
  })

  test('hides an unexpected defect', async () => {
    const result = await Effect.runPromise(
      runToolEffect({
        effect: Effect.die('private failure'),
        onSuccess: () => successResult,
      }).pipe(Effect.provide(TestLoggerLive)),
    )

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'The tool could not complete the request.' }],
    })
  })
})
