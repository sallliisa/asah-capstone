import { defineRoute, forbidden } from '@southneuhof/sprindle'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { resolveIdentity } from '../../authorization'
import { getQuestionContext, questionSchema } from '../../knowledge/context'
import { piOwnerId } from '../(authenticated)/pi/owner'
import { piReadSchema, readAppData } from '../(authenticated)/pi/read'

export const POST = defineRoute({
  action: async ({ c }) => {
    const ownerId = await piOwnerId()
    const owner = ownerId ? await resolveIdentity(ownerId) : null
    if (!owner) throw forbidden('Pi owner is unavailable.')
    const server = new McpServer({ name: 'kos-owner-tools', version: '1.0.0' })
    server.registerTool(
      'getQuestionContext',
      {
        description: 'Suggest private workflow context and supporting passages for an Indonesian kos question. The prediction is advisory. Read relevant app data when the question or conversation establishes the intent.',
        inputSchema: questionSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      },
      async ({ question }) => ({ content: [{ type: 'text', text: JSON.stringify(await getQuestionContext(question, owner.userId)) }] })
    )
    server.registerTool(
      'readAppData',
      {
        description: 'Read authorized app records. Use agenda for open tasks due today, overdue, or upcoming. Also supports rooms, activities, schedules, settled cash, and saved tenant assessments. No writes.',
        inputSchema: piReadSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
      },
      async (input) => {
        try {
          return { content: [{ type: 'text', text: JSON.stringify(await readAppData(owner, input.request)) }] }
        } catch {
          return { isError: true, content: [{ type: 'text', text: 'Data tidak tersedia atau izin baca tidak mencukupi. Jangan mengarang hasil.' }] }
        }
      }
    )
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
    await server.connect(transport)
    try {
      const response = await transport.handleRequest(c.req.raw)
      const body = await response.text()
      return new Response(body || null, { status: response.status, headers: { ...Object.fromEntries(response.headers), 'Cache-Control': 'no-store' } })
    } finally {
      await server.close()
    }
  },
})
