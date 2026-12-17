<script setup lang="ts">
import { computed } from 'vue'
import { ListView, useCollection } from '@southneuhof/loom'
import { Chip, ChipGroup } from '@southneuhof/loom-m3-vue'
import { permissions } from '@/stores/permissions'
import TenantGradeChip from '../../tenant-detector/TenantGradeChip.vue'
import { loadRoleOptions, userFilters, users } from './users.resource'

const canListRoles = computed(() => permissions().can('list-roles'))
const { records: roleRecords } = useCollection(() => ({
  ...(canListRoles.value
    ? {
        source: {
          key: 'roles',
          operation: 'user-filter-options',
          load: async (context) => {
            const result = await loadRoleOptions({ ...context, query: { pageSize: 200, sort: 'name', order: 'asc' } })
            return { ...result, data: result.data.filter((role) => role.active) }
          },
        },
      }
    : { data: [] }),
  namespace: 'users-role-filter',
}))
</script>

<template>
  <div>
    <ListView :resource="users" title="Pengguna" :filters="userFilters">
      <template #inline-filters="{ draft, setValue }">
        <ChipGroup
          v-if="canListRoles && roleRecords.length"
          selection="single"
          v-bind="{ 'aria-label': 'Filter peran' }"
          :model-value="draft.roleId || undefined"
          @update:model-value="(value) => setValue('roleId', typeof value === 'string' && value ? value : undefined)"
        >
          <Chip v-for="role in roleRecords" :key="role.id" variant="filter" :value="role.id">
            {{ role.name }}
          </Chip>
        </ChipGroup>
      </template>
      <template #cell:name="{ record }">
        <div class="flex flex-wrap items-center gap-2">
          <span>{{ record.name }}</span>
          <TenantGradeChip v-if="record.tenantAttentionGrade" :grade="record.tenantAttentionGrade" compact />
        </div>
      </template>
    </ListView>
  </div>
</template>
