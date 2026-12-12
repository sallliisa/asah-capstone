import { z } from 'zod/v4'
import { defineRoute } from '@southneuhof/sprindle'
import { getQuestionContext, questionContextSchema, questionSchema } from '../../../../knowledge/context'
import { requirePiOwner } from '../owner'

export const POST = defineRoute({
  authorize: async (args) => {
    await requirePiOwner(args)
  },
  input: questionSchema,
  response: z.object({ data: questionContextSchema }),
  action: async (args) => {
    const { c } = args
    const owner = await requirePiOwner(args)
    const input = args.input
    c.header('Cache-Control', 'no-store')
    return { data: await getQuestionContext(input.question, owner.userId) }
  },
})
