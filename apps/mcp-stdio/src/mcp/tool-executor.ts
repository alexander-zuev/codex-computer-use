import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { Cause, Effect, Option } from 'effect'

export interface ToolFailure {
  readonly publicMessage: string
}

interface ToolExecution<A, E extends ToolFailure> {
  readonly operation: Effect.Effect<A, E>
  readonly onSuccess: (value: A) => CallToolResult
}

type RunProgram = <A, E>(program: Effect.Effect<A, E>) => Promise<A>

export interface ToolExecutor {
  <A, E extends ToolFailure>(execution: ToolExecution<A, E>): Promise<CallToolResult>
}

const internalErrorResult: CallToolResult = {
  isError: true,
  content: [{ type: 'text', text: 'The tool could not complete the request.' }],
}

/** Executes tool programs and translates their outcomes to the MCP result contract. */
export function createToolExecutor(runProgram: RunProgram): ToolExecutor {
  return ({ operation, onSuccess }) =>
    runProgram(
      operation.pipe(
        Effect.map(onSuccess),
        Effect.matchCauseEffect({
          onSuccess: Effect.succeed,
          onFailure: (cause) => {
            const failure = Cause.findErrorOption(cause)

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
      ),
    )
}
