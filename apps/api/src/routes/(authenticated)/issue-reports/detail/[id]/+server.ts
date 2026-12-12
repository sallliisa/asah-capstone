import { issueReportPublicSchema } from '../../schema'
import { z } from 'zod/v4'
import { defineRoute, notFound } from '@southneuhof/sprindle'
import { requireOrgIdentity, requirePathParam, requirePermission } from '../../../../../identity'
import { readIssueReport } from '../../read'

export const GET = defineRoute({
  ...requirePermission('view-issue-reports'),
  response: z.object({ data: issueReportPublicSchema }),
  action: async (args) => {
    const report = await readIssueReport(requirePathParam(args, 'id'), await requireOrgIdentity(args))
    if (!report) throw notFound()
    return { data: report }
  },
})
