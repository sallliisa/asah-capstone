import { list } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../identity'

export const GET = list({ ...requirePermission('view-recurring-plans'), query: { defaultSort: 'name', defaultOrder: 'asc' } })
