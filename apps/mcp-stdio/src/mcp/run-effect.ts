import type { Effect } from 'effect'

export interface RunEffect {
  <A, E>(effect: Effect.Effect<A, E>): Promise<A>
}
