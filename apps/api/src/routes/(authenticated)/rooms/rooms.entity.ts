import { defineEntity } from '@southneuhof/sprindle/entity'
import { roomCreateSchema, roomSelectSchema, roomUpdateSchema } from './schema'
import { rooms } from './rooms.table'

export const room = defineEntity('rooms', {
  table: rooms,
  schemas: {
    create: roomCreateSchema,
    update: roomUpdateSchema,
    select: roomSelectSchema,
  },
})
