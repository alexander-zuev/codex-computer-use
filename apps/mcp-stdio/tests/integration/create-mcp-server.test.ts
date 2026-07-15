import { describe, expect, test } from './mcp-fixture'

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
    const output = {
      runtime: {
        status: 'unavailable',
        platform: 'macos',
        reason: 'not_implemented',
      },
    }

    await expect(client.callTool({ name: 'doctor', arguments: {} })).resolves.toMatchObject({
      content: [{ type: 'text', text: JSON.stringify(output) }],
      structuredContent: output,
    })
  })
})
