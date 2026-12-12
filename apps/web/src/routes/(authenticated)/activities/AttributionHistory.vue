<script setup lang="ts">
import { useCollection } from '@southneuhof/loom'
import { Button, Card } from '@southneuhof/loom-m3-vue'
import { formatDateTime } from '@southneuhof/utilities/format'
import { api } from '@/framework/api'

const props = defineProps<{ activityId: string }>()
const { records, loading, error, refresh } = useCollection(() => ({
  source: { key: 'activities', operation: 'tenant-attributions', scope: { activityId: props.activityId }, load: api.collection('/activities/attributions') },
  query: {},
}))
</script>

<template>
  <Card v-if="records.length || loading || error" variant="outlined" class="bg-surface-container min-w-0 p-0">
    <section aria-labelledby="tenant-changes-heading" class="flex min-w-0 flex-col gap-2 p-4 sm:p-5">
      <h2 id="tenant-changes-heading" class="text-lg font-semibold">Tenant changes</h2>
      <div v-if="error" class="flex flex-wrap items-center gap-2">
        <p role="alert" class="text-sm text-on-surface">Could not load tenant changes.</p>
        <Button type="button" variant="text" :disabled="loading" @click="refresh">Retry</Button>
      </div>

      <ol v-if="records.length" role="list" class="divide-y divide-outline-variant">
        <li v-for="change in records" :key="change.id" class="grid gap-1 py-3 text-sm [overflow-wrap:anywhere] sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-x-6">
          <p class="text-on-surface">
            From <span class="font-medium">{{ change.previousTenant }}</span> to <span class="font-semibold">{{ change.newTenant }}</span>
          </p>
          <p class="text-on-surface-variant sm:text-right">
            {{ change.changedBy }} · <time :datetime="change.changedAt">{{ formatDateTime(change.changedAt) }}</time>
          </p>
          <p v-if="change.reason.trim()" class="whitespace-pre-wrap text-on-surface-variant sm:col-span-2">{{ change.reason }}</p>
        </li>
      </ol>
      <p v-else-if="loading" role="status" class="text-sm text-on-surface-variant">Loading tenant changes…</p>
    </section>
  </Card>
</template>
