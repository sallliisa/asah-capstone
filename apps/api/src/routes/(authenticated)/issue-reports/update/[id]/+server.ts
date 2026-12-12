import type { Scope } from './$types'
import { forbidden, update, validationError } from '@southneuhof/sprindle'
import { and, eq, type SQL } from 'drizzle-orm'
import { getDb } from '../../../../../db'
import { requireOrgIdentity, requirePermission } from '../../../../../identity'
import { activities } from '../../../activities/activities.table'
import { issueReports } from '../../issue-reports.table'
import { canViewReportActivities, reportActivityScope } from '../../read'

export const PATCH = update<Scope>({
  ...requirePermission('manage-issue-reports'),
  run: async (args) => {
    const actor = await requireOrgIdentity(args)
    const { activityId, status } = args.state.input
    const where = and(eq(issueReports.id, args.state.id), ...args.state.where as SQL[])
    return getDb().transaction(async (tx) => {
      const [original] = await tx.select().from(issueReports).where(where).for('update')
      if (!original) return undefined
      if (activityId !== undefined && activityId !== original.activityId) {
        if (!canViewReportActivities(actor)) throw forbidden('Activity access is required to change the link.')
        if (activityId !== null) {
          const [activity] = await tx.select({ id: activities.id }).from(activities)
            .where(and(eq(activities.id, activityId), reportActivityScope(original.roomId))).for('update')
          if (!activity) throw validationError([{ path: ['activityId'], message: 'Select a corrective repair for this room.' }])
        }
      }
      const [record] = await tx.update(issueReports).set({ status, activityId, ...args.state.values }).where(where).returning()
      return record
    })
  },
})
