import { Data } from 'effect'

/** Typed failures exposed by the stdio application's Effect programs. */
export class McpServerConnectionError extends Data.TaggedError('McpServerConnectionError')<{
  readonly cause: unknown
}> {}

export class McpServerCloseError extends Data.TaggedError('McpServerCloseError')<{
  readonly cause: unknown
}> {}
