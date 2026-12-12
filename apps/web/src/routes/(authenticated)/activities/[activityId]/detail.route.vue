<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Detail, DetailView } from '@southneuhof/loom'
import { Card } from '@southneuhof/loom-m3-vue'
import { permissions } from '@/stores/permissions'
import AttributionHistory from '../AttributionHistory.vue'
import { activities } from '../activities.resource'

const access = permissions()
const route = useRoute('activities-detail')
</script>

<template>
  <DetailView :resource="activities" :id="route.params.activityId">
    <template #body="{ record, detail }">
      <Card variant="outlined" class="bg-surface-container gap-4 p-4">
        <Detail
          v-bind="detail"
          :fields="{
            name: {},
            description: {},
            workStatus: detail.fields.workStatus,
            ...(record.completedDate && { completedDate: detail.fields.completedDate }),
            categoryName: {},
            roomName: {},
            tenantName: {},
            ...(record.financialKind !== 'none' && {
              amount: detail.fields.amount,
              financialKind: detail.fields.financialKind,
              paymentStatus: detail.fields.paymentStatus,
              ...(record.paymentDate && { paymentDate: detail.fields.paymentDate }),
              receipt: detail.fields.receipt,
            }),
            ...(record.dueDate && {
              dueDate: detail.fields.dueDate,
              taskTarget: detail.fields.taskTarget,
              ...(record.recurringPlanId && { planName: {} }),
            }),
          }"
        >
          <template #value:roomName>{{ record.roomName ?? '-' }}</template>
          <template #value:tenantName>{{ record.tenantName ?? '-' }}</template>
          <template #value:amount>
            <span v-if="record.amount !== null" class="tabular-nums">Rp {{ record.amount.toLocaleString('id-ID') }}</span>
            <span v-else>-</span>
          </template>
          <template v-if="!record.receipt" #value:receipt>-</template>
        </Detail>
      </Card>
      <AttributionHistory v-if="access.can('view-users')" :key="record.id" :activity-id="record.id" />
    </template>
  </DetailView>
</template>
