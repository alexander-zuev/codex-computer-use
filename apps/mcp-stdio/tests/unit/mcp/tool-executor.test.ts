import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { createToolExecutor } from '@stdio/mcp/tool-executor'
import { Cause, Effect, Logger } from 'effect'
import { describe, expect, test } from 'vitest'

const TestLoggerLive = Logger.layer([])
const successResult: CallToolResult = { content: [{ type: 'text', text: 'ready' }] }
const executeTool = createToolExecutor(<A, E>(program: Effect.Effect<A, E>) =>
  Effect.runPromise(program.pipe(Effect.provide(TestLoggerLive))),
)

describe('createToolExecutor', () => {
  test('maps a successful value', async () => {
    const result = await executeTool({
      toolName: 'test',
      effect: Effect.succeed(successResult),
    })

    expect(result).toEqual(successResult)
  })

  test('returns the public message for an expected failure', async () => {
    const result = await executeTool({
      toolName: 'test',
      effect: Effect.fail({ _tag: 'RuntimeUnavailable', publicMessage: 'Runtime unavailable.' }),
    })

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'Runtime unavailable.' }],
    })
  })

  test('hides an unexpected defect', async () => {
    const result = await executeTool({
      toolName: 'test',
      effect: Effect.die('private failure'),
    })

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'The tool could not complete the request.' }],
    })
  })

  test('does not hide a defect behind an expected failure', async () => {
    const expectedError = { _tag: 'ExpectedFailure', publicMessage: 'Public failure.' }
    const cause = Cause.combine(Cause.fail(expectedError), Cause.die('private failure'))

    const result = await executeTool({ toolName: 'test', effect: Effect.failCause(cause) })

    expect(result).toMatchObject({
      isError: true,
      content: [{ text: 'The tool could not complete the request.' }],
    })
  })
})
