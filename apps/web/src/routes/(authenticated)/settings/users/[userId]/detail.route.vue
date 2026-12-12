<script setup lang="ts">
import { computed } from 'vue'
import UserIdentity from './UserIdentity.vue'
import { activityRoutes, listRoleAssignments } from '@/framework/routeAccess'
import { useRoute } from 'vue-router'
import { Card } from '@southneuhof/loom-m3-vue'
import { Detail, DetailView, ViewTabs, type RoutedTabItem } from '@southneuhof/loom'
import AppRouterView from '@/components/routing/AppRouterView.vue'
import { users as resource } from '../users.resource'

const route = useRoute('settings-users-detail')
const userId = computed(() => route.params.userId)

const tabs = computed(
  () =>
    [
      { permission: activityRoutes.list.permission, to: { name: 'settings-users-detail-activities', params: { userId: userId.value } }, label: 'Riwayat kegiatan' },
      { permission: listRoleAssignments, to: { name: 'settings-users-detail-role-assignments', params: { userId: String(userId.value) } }, label: 'Peran pengguna' },
    ] satisfies readonly RoutedTabItem[]
)
</script>

<template>
  <div class="flex flex-col gap-2">
    <DetailView :resource="resource" :id="userId">
      <template #body="{ record, detail }">
        <Card variant="outlined" class="bg-surface-container grid items-start gap-4 p-4 sm:grid-cols-2">
          <UserIdentity :key="record.id" :user="record" />
          <Detail v-bind="detail" :fields="{ statusCode: detail.fields.statusCode, createdAt: detail.fields.createdAt, updatedAt: detail.fields.updatedAt }" />
        </Card>
      </template>
    </DetailView>
    <ViewTabs label="Pengguna" :items="tabs" />
    <AppRouterView />
  </div>
</template>
