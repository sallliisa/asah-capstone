import { defineRoute } from '@southneuhof/sprindle'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb } from '../../../../db'
import { requireOrgIdentity } from '../../../../identity'
import { pushSubscriptions } from '../notifications.table'
import { pushSubscriptionSchema } from '../schema'

export const GET = defineRoute({
  response: z.object({ data: z.object({ publicKey: z.string().nullable() }) }),
  action: () => ({ data: { publicKey: process.env.WEB_PUSH_PUBLIC_KEY ?? null } }),
})
export const POST = defineRoute({
  input: pushSubscriptionSchema,
  response: z.object({ data: z.object({ recipientId: z.string() }) }),
  action: async (args) => {
    const recipientId = (await requireOrgIdentity(args)).userId
    const { session } = z.object({ session: z.object({ id: z.string() }) }).parse(await args.identity())
    const input = args.input
    await getDb()
      .insert(pushSubscriptions)
      .values({ recipientId, sessionId: session.id, endpoint: input.endpoint, ...input.keys })
      .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: { recipientId, sessionId: session.id, ...input.keys } })
    return { data: { recipientId } }
  },
})
const removeSchema = z.object({ endpoint: z.url() }).strict()
export const DELETE = defineRoute({
  input: removeSchema,
  response: z.object({ ok: z.literal(true) }),
  action: async (args) => {
    const recipientId = (await requireOrgIdentity(args)).userId
    const input = args.input
    await getDb()
      .delete(pushSubscriptions)
      .where(and(eq(pushSubscriptions.recipientId, recipientId), eq(pushSubscriptions.endpoint, input.endpoint)))
    return { ok: true }
  },
})
