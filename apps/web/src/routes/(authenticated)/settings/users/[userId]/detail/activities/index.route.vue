<script setup lang="ts">
import { activityRoutes } from '@/framework/routeAccess'
import { useRoute } from 'vue-router'
import { ListView } from '@southneuhof/loom'
import { activities } from '../../../../../activities/activities.resource'

const route = useRoute('settings-users-detail-activities')
definePage({ meta: { permission: activityRoutes.list.permission } })
</script>

<template>
  <ListView :resource="activities" :scope="{ tenantId: route.params.userId }" title="Riwayat kegiatan" />
</template>
