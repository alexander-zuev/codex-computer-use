import { describe, expect, test } from './mcp-fixture.js'

describe('Computer Use MCP', () => {
  test('exposes only doctor', async ({ client }) => {
    await expect(client.listTools()).resolves.toMatchObject({
      tools: [
        {
          name: 'doctor',
          title: 'Check Computer Use',
          annotations: { readOnlyHint: true, openWorldHint: false },
        },
      ],
    })
  })

  test('reports the stubbed macOS runtime', async ({ client }) => {
    await expect(client.callTool({ name: 'doctor', arguments: {} })).resolves.toMatchObject({
      structuredContent: {
        runtime: {
          status: 'unavailable',
          platform: 'macos',
          reason: 'not_implemented',
        },
      },
    })
  })
})
