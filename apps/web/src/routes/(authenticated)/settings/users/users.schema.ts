import { createUserSchema, userPublicSchema, usersFilterSchema, userUpdateSchema } from '@southneuhof/api/src/routes/(authenticated)/users/schema.ts'
import { z } from 'zod/v4'
import { collectionQueryFields } from '@/framework/hono/collectionQuery'
import { rpc } from '@/framework/rpc'
import { checkedHonoCreateSchema, checkedHonoRecordSchema, checkedHonoUpdateSchema } from '@/framework/schema'

const roleSelection = z.union([z.string().trim().min(1), z.object({ id: z.string().trim().min(1) }).transform(({ id }) => id)])

export const createUserFormSchema = checkedHonoCreateSchema(
  rpc.users,
  createUserSchema.extend({
    roleIds: z.array(roleSelection).pipe(createUserSchema.shape.roleIds),
  })
)

export const userRecordSchema = checkedHonoRecordSchema(rpc.users, userPublicSchema)
export const userUpdateFormSchema = checkedHonoUpdateSchema(rpc.users, userUpdateSchema)
export const usersQuerySchema = usersFilterSchema.extend({
  ...collectionQueryFields,
  sort_by: z.enum(['name', 'email']).optional(),
})

export const usersFilterDraftSchema = z.object({
  accountType: z.union([usersFilterSchema.shape.accountType, z.literal('')]).transform((value) => value || undefined),
  statusCode: z.union([usersFilterSchema.shape.statusCode, z.literal('')]).transform((value) => value || undefined),
  rent: z.union([usersFilterSchema.shape.rent, z.literal('')]).transform((value) => value || undefined),
})
