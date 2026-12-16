<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { DetailView } from '@southneuhof/loom'
import { issueReports } from '../issue-reports.resource'

const route = useRoute('issue-reports-detail')
</script>

<template>
  <DetailView :resource="issueReports" :id="route.params.reportId">
    <template #description="{ record }">
      <RouterLink v-if="record?.activityId" :to="{ name: 'activities-detail', params: { activityId: record.activityId } }" class="text-primary underline">
        Kegiatan perbaikan · {{ record.activityName }}
      </RouterLink>
    </template>
  </DetailView>
</template>
