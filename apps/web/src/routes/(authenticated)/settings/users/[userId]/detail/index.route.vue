<script lang="ts">
export default { render: () => null }
</script>

<script setup lang="ts">
import { activityRoutes, listRoleAssignments } from '@/framework/routeAccess'
import { useResourceRuntime } from '@southneuhof/loom'

definePage({
  beforeEnter: (to) => {
    if (to.name !== 'settings-users-detail') return true
    if (useResourceRuntime().adapters.access.allows({ operation: 'list', permission: activityRoutes.list.permission }))
      return { name: 'settings-users-detail-activities', params: { userId: to.params.userId }, query: to.query, hash: to.hash }
    if (!useResourceRuntime().adapters.access.allows({ operation: 'detail', permission: listRoleAssignments })) return true
    return {
      name: 'settings-users-detail-role-assignments',
      params: { userId: to.params.userId },
      query: to.query,
      hash: to.hash,
    }
  },
})
</script>
