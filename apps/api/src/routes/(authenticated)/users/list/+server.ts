import { list, validationError } from '@southneuhof/sprindle'
import { and, asc, countDistinct, desc, eq, exists, getTableColumns, ilike, lt, ne, notExists, or, type SQL } from 'drizzle-orm'
import { getDb } from '../../../../db'
import { requireOrgIdentity, requirePermission } from '../../../../identity'
import { hasTenantHistory } from '../../../../tenant-reference'
import { activities } from '../../activities/activities.table'
import { businessDate } from '../../activities/dates'
import { activityDueDate } from '../../activities/query'
import { tenantDetectorPredictions, tenantDetectorState } from '../../tenant-detector/tenant-detector.table'
import { userPublicSchema, usersFilterSchema } from '../schema'
import { users } from '../users.table'

const userColumns = getTableColumns(users) as Record<string, unknown>
const userReservedQueryKeys = new Set(['page', 'limit', 'search', 'sort', 'order', ...Object.keys(usersFilterSchema.shape)])

function equalityFilters(
  query: Record<string, unknown>,
  columns: Record<string, unknown>,
  options: { ignore?: ReadonlySet<string>; reservedKeys?: ReadonlySet<string> } = {},
): SQL[] {
  const skip = new Set([...(options.reservedKeys ?? new Set(['page', 'limit', 'search', 'sort', 'order', 'permission'])), ...(options.ignore ?? [])])
  const filters: SQL[] = []
  for (const [key, value] of Object.entries(query)) {
    if (skip.has(key) || value === undefined || value === '') continue
    const column = columns[key]
    if (!column) throw validationError(`Unknown query parameter "${key}".`)
    filters.push(eq(column as never, value as never))
  }
  return filters
}

function searchCondition(query: Record<string, unknown>, columns: Record<string, unknown>, searchable: readonly string[]): SQL | undefined {
  const search = typeof query.search === 'string' && query.search ? `%${query.search}%` : undefined
  if (!search) return undefined
  return or(...searchable.map((field) => ilike(columns[field] as never, search)))
}

function orderClause(query: Record<string, unknown>, columns: Record<string, unknown>, fallback: SQL[]): SQL[] {
  if (!query.sort) return fallback
  const column = columns[String(query.sort)]
  if (!column) throw validationError(`Unknown sort column "${String(query.sort)}".`)
  return [query.order === 'desc' ? desc(column as never) : asc(column as never)]
}

function listWhere(query: Record<string, unknown>, filter: ReturnType<typeof usersFilterSchema.parse>) {
  const search = searchCondition(query, userColumns, ['name', 'email'])
  const rent = filter.rent
  const matchingRent = rent ? getDb().select({ id: activities.id }).from(activities).where(and(
    eq(activities.tenantId, users.id),
    eq(activities.categoryId, 'activity-category-room-rent'),
    eq(activities.financialKind, 'income'),
    ne(activities.workStatus, 'cancelled'),
    eq(activities.paymentStatus, rent === 'paid-late' ? 'settled' : 'draft'),
    rent === 'overdue' ? lt(activityDueDate, businessDate()) : undefined,
    rent === 'paid-late' ? lt(activityDueDate, activities.paymentDate) : undefined,
  )) : undefined
  return and(
    search,
    ...equalityFilters(query, userColumns, { reservedKeys: userReservedQueryKeys }),
    filter.statusCode ? eq(users.statusCode, filter.statusCode) : undefined,
    filter.accountType || rent ? hasTenantHistory : undefined,
    matchingRent ? (rent === 'no-unpaid' ? notExists(matchingRent) : exists(matchingRent)) : undefined,
  )
}

export const GET = list({
  authorize: requirePermission('list-users'),
  run: async (args) => {
    const query = args.state.query
    const filter = usersFilterSchema.safeParse(query)
    if (!filter.success) throw validationError(filter.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })))
    if (filter.data.rent) await requirePermission('view-activities')(args)
    const where = listWhere(query, filter.data)
    const page = Number(query.page)
    const limit = Number(query.limit)
    const db = getDb()
    const { permissions } = await requireOrgIdentity(args)
    const canReadGrades = permissions.has('view-users') && permissions.has('view-activities')
    const base = db
      .selectDistinct({ user: users, ...(canReadGrades ? { tenantAttentionGrade: tenantDetectorPredictions.grade } : {}) })
      .from(users)
    const usersQuery = canReadGrades
      ? base
        .leftJoin(tenantDetectorState, eq(tenantDetectorState.tenantId, users.id))
        .leftJoin(tenantDetectorPredictions, eq(tenantDetectorPredictions.id, tenantDetectorState.latestPredictionId))
      : base
    const [rows, totalRows] = await Promise.all([
      usersQuery.where(where).orderBy(...orderClause(query, userColumns, [asc(users.name)])).limit(limit).offset((page - 1) * limit),
      db.select({ value: countDistinct(users.id) }).from(users).where(where),
    ])
    return {
      data: rows.map(({ user: row, ...assessment }) => userPublicSchema.parse({ ...row, ...assessment })),
      total: Number(totalRows[0]?.value ?? 0),
    }
  },
})
