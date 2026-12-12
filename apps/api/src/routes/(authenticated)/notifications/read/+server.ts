import { defineRoute } from '@southneuhof/sprindle'
import { and, eq, isNull } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb } from '../../../../db'
import { requireOrgIdentity } from '../../../../identity'
import { notifications } from '../notifications.table'

const inputSchema = z.object({ id: z.string().min(1).optional() }).strict()
export const POST = defineRoute({
  input: inputSchema,
  response: z.object({ ok: z.literal(true) }),
  action: async (args) => {
    const recipient = (await requireOrgIdentity(args)).userId
    const input = args.input
    await getDb()
      .update(notifications)
      .set({ readAt: new Date().toISOString() })
      .where(and(eq(notifications.recipientId, recipient), isNull(notifications.readAt), input.id ? eq(notifications.id, input.id) : undefined))
    return { ok: true }
  },
})
