import { defineScope } from '@southneuhof/sprindle'
import { and, eq, ne } from 'drizzle-orm'
import { getDb } from '../../../db'
import { roomTypes } from '../room-types/room-types.table'
import { users } from '../users/users.table'
import { room } from './rooms.entity'
import { rooms } from './rooms.table'
import { roomPublicSchema } from './schema'

async function readRoomLabels() {
  return getDb().select({ id: rooms.id, occupantId: users.id, occupantName: users.name, roomTypeName: roomTypes.name }).from(rooms)
    .innerJoin(roomTypes, eq(roomTypes.id, rooms.roomTypeId))
    .leftJoin(users, and(eq(users.id, rooms.occupantId), ne(users.statusCode, 'non_active')))
}

export default defineScope({
  entity: room,
  context: () => {
    let labels: ReturnType<typeof readRoomLabels> | undefined
    return { roomLabels: () => labels ??= readRoomLabels() }
  },
  enrich: {
    schema: roomPublicSchema,
    run: async (record, { context }) => {
      const labels = (await context.roomLabels()).find((row) => row.id === record.id)
      return roomPublicSchema.parse({ ...record, occupantId: labels?.occupantId ?? null, occupantName: labels?.occupantName ?? null, roomTypeName: labels?.roomTypeName })
    },
  },
})
