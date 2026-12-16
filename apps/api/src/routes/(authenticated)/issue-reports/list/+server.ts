import { z } from 'zod/v4'
import { listMetaSchema, defineRoute } from '@southneuhof/sprindle'
import { and, count, desc, eq, ilike } from 'drizzle-orm'
import { getDb } from '../../../../db'
import { requireOrgIdentity, requirePermission } from '../../../../identity'
import { issueReports } from '../issue-reports.table'
import { issueReportReadQuery, issueReportReadScope, presentIssueReport } from '../read'
import { issueReportListQuerySchema, issueReportPublicSchema } from '../schema'

export const GET = defineRoute({
  ...requirePermission('view-issue-reports'),
  query: issueReportListQuerySchema,
  response: z.object({ data: z.array(issueReportPublicSchema), meta: listMetaSchema }),
  action: async (args) => {
    const actor = await requireOrgIdentity(args)
    const { page, pageSize, search, status } = args.query
    const where = and(
      issueReportReadScope(actor),
      search ? ilike(issueReports.title, `%${search}%`) : undefined,
      status ? eq(issueReports.status, status) : undefined,
    )
    const [data, total] = await Promise.all([
      issueReportReadQuery(actor).where(where).orderBy(desc(issueReports.createdAt), desc(issueReports.id)).limit(pageSize).offset((page - 1) * pageSize),
      getDb().select({ value: count() }).from(issueReports).where(where),
    ])
    return { data: data.map(presentIssueReport), meta: { total: total[0].value, page, pageSize } }
  },
})
