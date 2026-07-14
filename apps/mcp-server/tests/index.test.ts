import { describe, expect, it } from 'vitest'

import { packageName } from '../src/index.js'

describe('MCP server scaffold', () => {
  it('exports its package identity', () => {
    expect(packageName).toBe('@computer-use-for-agents/mcp-server')
  })
})
