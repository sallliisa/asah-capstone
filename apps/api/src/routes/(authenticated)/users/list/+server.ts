import { list } from '@southneuhof/sprindle'
import { eq, inArray } from 'drizzle-orm'
import { getDb } from '../../../../db'
import { requireOrgIdentity, requirePermission } from '../../../../identity'
import { tenantDetectorPredictions, tenantDetectorState } from '../../tenant-detector/tenant-detector.table'
import type { Scope } from './$types'

export const GET = list<Scope>({
  ...requirePermission('list-users'),
  validate: async (args) => {
    if (args.state.query.rent) await requirePermission('view-activities').authorize(args)
  },
  enrich: async (rows, args) => {
    const { permissions } = await requireOrgIdentity(args)
    if (!rows.length || !permissions.has('view-users') || !permissions.has('view-activities')) return
    const assessments = await getDb()
      .select({ tenantId: tenantDetectorState.tenantId, grade: tenantDetectorPredictions.grade })
      .from(tenantDetectorState)
      .innerJoin(tenantDetectorPredictions, eq(tenantDetectorPredictions.id, tenantDetectorState.latestPredictionId))
      .where(inArray(tenantDetectorState.tenantId, rows.map(({ id }) => id)))
    const grades = new Map(assessments.map(({ tenantId, grade }) => [tenantId, grade]))
    return rows.map((row) => ({ ...row, tenantAttentionGrade: grades.get(row.id) ?? null }))
  },
})
