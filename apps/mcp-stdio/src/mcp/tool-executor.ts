import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { Cause, Effect } from 'effect'

export interface ExpectedToolError {
  readonly _tag: string
  readonly publicMessage: string
}

interface ExecuteToolOptions<E extends ExpectedToolError> {
  readonly toolName: string
  readonly effect: Effect.Effect<CallToolResult, E>
}

type RunEffect = <A>(effect: Effect.Effect<A>) => Promise<A>

export interface ToolExecutor {
  <E extends ExpectedToolError>(options: ExecuteToolOptions<E>): Promise<CallToolResult>
}

export function createToolSuccessResult<T extends Record<string, unknown>>(
  output: T,
): CallToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(output) }],
    structuredContent: output,
  }
}

const unexpectedToolErrorResult: CallToolResult = {
  isError: true,
  content: [{ type: 'text', text: 'The tool could not complete the request.' }],
}

function expectedToolErrorResult(error: ExpectedToolError): CallToolResult {
  return {
    isError: true,
    content: [{ type: 'text', text: error.publicMessage }],
  }
}

function recoverToolFailure<E extends ExpectedToolError>(
  toolName: string,
  cause: Cause.Cause<E>,
): Effect.Effect<CallToolResult> {
  const reason = cause.reasons[0]

  if (cause.reasons.length === 1 && reason && Cause.isFailReason(reason)) {
    return Effect.succeed(expectedToolErrorResult(reason.error))
  }

  return Effect.logError('mcp_tool_unexpected_failure').pipe(
    Effect.annotateLogs({ cause: Cause.pretty(cause), toolName }),
    Effect.as(unexpectedToolErrorResult),
  )
}

/** Executes tool programs and translates their outcomes to the MCP result contract. */
export function createToolExecutor(runEffect: RunEffect): ToolExecutor {
  return ({ toolName, effect }) =>
    runEffect(effect.pipe(Effect.catchCause((cause) => recoverToolFailure(toolName, cause))))
}
