import type { Scope } from './$types'
import { create } from '@southneuhof/sprindle'
import { requirePermission } from '../../../../identity'

import { validateAssignment } from '../validate-assignment'

export const POST = create<Scope>({ ...requirePermission('create-rooms'), validate: ({ state }) => validateAssignment(state.input) })
