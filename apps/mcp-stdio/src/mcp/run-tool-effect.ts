import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { Cause, Effect, Option } from 'effect'

export interface ToolFailure {
  readonly publicMessage: string
}

interface RunToolEffectOptions<A, E extends ToolFailure> {
  readonly effect: Effect.Effect<A, E>
  readonly onSuccess: (value: A) => CallToolResult
}

const internalErrorResult: CallToolResult = {
  isError: true,
  content: [{ type: 'text', text: 'The tool could not complete the request.' }],
}

export function runToolEffect<A, E extends ToolFailure>({
  effect,
  onSuccess,
}: RunToolEffectOptions<A, E>): Effect.Effect<CallToolResult> {
  return effect.pipe(
    Effect.map(onSuccess),
    Effect.matchCauseEffect({
      onSuccess: Effect.succeed,
      onFailure: (cause) => {
        const failure = Cause.failureOption(cause)

        return Option.match(failure, {
          onNone: () =>
            Effect.logError('mcp_tool_unexpected_failure').pipe(Effect.as(internalErrorResult)),
          onSome: ({ publicMessage }) =>
            Effect.logWarning('mcp_tool_failed').pipe(
              Effect.as({
                isError: true,
                content: [{ type: 'text', text: publicMessage }],
              }),
            ),
        })
      },
    }),
  )
}
