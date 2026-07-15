import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { createToolExecutor } from '@stdio/mcp/tool-executor'
import { Effect, Logger } from 'effect'
import { describe, expect, test } from 'vitest'

const TestLoggerLive = Logger.layer([])
const successResult: CallToolResult = { content: [{ type: 'text', text: 'ready' }] }
const executeTool = createToolExecutor(<A, E>(program: Effect.Effect<A, E>) =>
  Effect.runPromise(program.pipe(Effect.provide(TestLoggerLive))),
)

describe('createToolExecutor', () => {
  test('maps a successful value', async () => {
    const result = await executeTool({
      operation: Effect.succeed('ready'),
      onSuccess: () => successResult,
    })

    expect(result).toEqual(successResult)
  })

  test('returns the public message for an expected failure', async () => {
    const result = await executeTool({
      operation: Effect.fail({ publicMessage: 'Runtime unavailable.' }),
      onSuccess: () => successResult,
    })

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'Runtime unavailable.' }],
    })
  })

  test('hides an unexpected defect', async () => {
    const result = await executeTool({
      operation: Effect.die('private failure'),
      onSuccess: () => successResult,
    })

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'The tool could not complete the request.' }],
    })
  })
})
