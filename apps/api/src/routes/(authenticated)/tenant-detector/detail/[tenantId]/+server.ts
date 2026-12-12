import { detectorDetailSchema } from '../../schema'
import { z } from 'zod/v4'
import { defineRoute } from '@southneuhof/sprindle'
import { requirePathParam } from '../../../../../identity'
import { readTenantAssessment } from '../../projection'

export const GET = defineRoute({
  meta: { permission: 'view-users' },
  response: z.object({ data: detectorDetailSchema }),
  action: async (args) => ({ data: await readTenantAssessment(requirePathParam(args, 'tenantId')) }),
})
