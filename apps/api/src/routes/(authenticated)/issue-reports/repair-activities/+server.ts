import { choicesSchema, completeCollection } from '../../../../schema'
import { defineRoute, notFound } from '@southneuhof/sprindle'
import { desc, eq } from 'drizzle-orm'
import { z } from 'zod/v4'
import { getDb } from '../../../../db'
import { requirePermission } from '../../../../identity'
import { activities } from '../../activities/activities.table'
import { issueReports } from '../issue-reports.table'
import { reportActivityScope } from '../read'

export const GET = defineRoute({
  response: choicesSchema,
  ...requirePermission('manage-issue-reports'),
  query: z.object({ reportId: z.string().min(1) }),
  action: async (args) => {
    await requirePermission('view-activities').authorize(args)
    const { reportId } = args.query
    const [report] = await getDb().select({ roomId: issueReports.roomId }).from(issueReports).where(eq(issueReports.id, reportId))
    if (!report) throw notFound()
    const data = await getDb().select({ id: activities.id, name: activities.name }).from(activities)
      .where(reportActivityScope(report.roomId)).orderBy(desc(activities.createdAt), desc(activities.id))
    return completeCollection(data)
  },
})
