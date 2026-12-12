import { deleteRoute } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../../identity'

export const DELETE = deleteRoute({
  ...requirePermission('delete-room-types'),
  error: ({ error, c }) => {
    for (let cause: unknown = error; cause instanceof Error; cause = cause.cause) {
      const code: unknown = Reflect.get(cause, 'code')
      if (code === '23001' || code === '23503') return c.json({ error: 'room_type_in_use', message: 'This room type is assigned to a room.' }, 409)
    }
  },
})
