<script setup lang="ts">
import { computed } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import { RouterLink } from 'vue-router'
import { defineTable, Detail, Icon, StatusChip, Table, useRecord, type CollectionLoadContext } from '@southneuhof/loom'
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@southneuhof/loom-m3-vue'
import { formatDate, formatDateTime, formatNumber } from '@southneuhof/utilities/format'
import { statusCatalog } from '@/configs/statuses'
import { api } from '@/framework/api'
import { permissions } from '@/stores/permissions'
import TenantGradeChip from '../../../tenant-detector/TenantGradeChip.vue'
import { isTenantGrade } from '../../../tenant-detector/grade-display'
import type { users } from '../users.resource'

const props = defineProps<{ user: Parameters<typeof users.identity>[0] }>()
const status = computed(() => statusCatalog[props.user.statusCode])
const access = permissions()
const canReadAssessment = computed(() => access.can(api.permission('GET', '/tenant-detector/detail/{tenantId}')) && access.can(api.permission('GET', '/activities/list')))
const loadAssessment = api.record('/tenant-detector/detail/{tenantId}')
const loadHistory = api.collection('/tenant-detector/history/{tenantId}')
const {
  record: assessment,
  error,
  loading,
  refresh,
} = useRecord(() => ({
  id: { tenantId: props.user.id },
  fields: {},
  source: { key: 'tenant-detector', operation: 'detail', load: canReadAssessment.value ? loadAssessment : () => undefined },
}))
useIntervalFn(() => {
  if (canReadAssessment.value) void refresh().catch(() => {})
}, 60000)

const history = defineTable({
  schema: api.recordSchema('/tenant-detector/history/{tenantId}'),
  columns: {
    asOfDate: { label: 'Tanggal penilaian', format: 'date' },
    grade: { label: 'Nilai' },
    windowStart: { label: 'Awal periode', format: 'date' },
    generatedAt: { label: 'Disimpan', format: 'datetime' },
    modelVersion: { label: 'Versi model' },
  },
})

const dateOptions = { month: 'short' } as const
const overdue = computed(() => [...(assessment.value?.overdue ?? [])].sort((a, b) => (a.occurrenceDate ?? '').localeCompare(b.occurrenceDate ?? '')))
const prediction = computed(() => assessment.value?.prediction)
const eligibilityLabels: Record<string, string> = {
  incomplete_recurrence: 'Tunggu sampai semua tagihan sewa berkala tercatat.',
  less_than_90_days: 'Riwayat penghuni harus mencakup minimal 90 hari.',
  less_than_3_due_rents: 'Minimal tiga tagihan sewa harus sudah jatuh tempo.',
  unknown_rent_amount: 'Lengkapi nominal tagihan sewa.',
  unknown_repair_amount: 'Lengkapi biaya perbaikan yang sudah dibayar.',
}
const eligibilityMessages = computed(() => (prediction.value?.eligibilityReasons ?? []).flatMap((reason) => (Object.hasOwn(eligibilityLabels, reason) ? [eligibilityLabels[reason]] : [])))
const facts = computed(() => {
  const byKind = new Map(prediction.value?.facts.map((fact) => [fact.kind, fact.value]))
  return {
    oldestUnpaidDays: byKind.get('oldestUnpaidDays'),
    repairs90: byKind.get('repairs90'),
    extraCleaning90: byKind.get('extraCleaning90'),
  }
})
const activityIds = computed(() => [...new Set(prediction.value?.facts.flatMap((fact) => fact.activityIds))])
const loadActivity = api.record('/activities/detail/{id}')
async function loadRelated({ query: { page = 1, pageSize = 10 }, signal }: CollectionLoadContext) {
  const ids = activityIds.value
  const rows = await Promise.all(ids.slice((page - 1) * pageSize, page * pageSize).map((id) => loadActivity({ id, signal })))
  return {
    data: rows.filter((row) => row !== undefined),
    meta: { page, pageSize, total: ids.length, totalPage: Math.ceil(ids.length / pageSize) },
  }
}
const related = defineTable({
  schema: api.recordSchema('/activities/detail/{id}'),
  columns: {
    name: { label: 'Kegiatan' },
    roomName: { label: 'Kamar' },
    completedDate: { label: 'Tanggal' },
  },
})
</script>

<template>
  <div class="min-w-0 divide-y divide-outline-variant text-sm tabular-nums">
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4 last:pb-0">
      <div class="min-w-0 [overflow-wrap:anywhere]">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-xl font-semibold">{{ user.name }}</h2>
          <StatusChip :color="status.color" variant="tonal"><span class="sr-only">Status akun </span>{{ status.label }}</StatusChip>
        </div>
        <p class="mt-1 text-on-surface-variant">{{ user.email }}</p>
      </div>
      <Detail :data="user" :fields="{ createdAt: { label: 'Akun dibuat' }, updatedAt: { label: 'Diperbarui' } }">
        <template #value:createdAt>{{ formatDateTime(user.createdAt, dateOptions) }}</template>
        <template #value:updatedAt>{{ formatDateTime(user.updatedAt, dateOptions) }}</template>
      </Detail>
    </div>

    <template v-if="canReadAssessment">
      <p v-if="error" role="alert" class="pt-3">Gagal memuat penilaian penghuni.</p>
      <p v-else-if="loading && !assessment" role="status" class="pt-3">Memuat penilaian penghuni…</p>
      <template v-else-if="assessment?.isTenant">
        <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
          <p class="font-medium">{{ overdue.length ? `${overdue.length} tagihan sewa tertunggak` : 'Tidak ada tunggakan sewa' }}</p>
          <RouterLink v-if="overdue.length === 1" :to="{ name: 'activities-detail', params: { activityId: overdue[0].id } }" class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-primary">
            <span class="font-semibold">{{ overdue[0].amount === null ? 'Nominal belum tercatat' : 'Rp' + formatNumber(overdue[0].amount) }}</span>
            <span class="inline-flex items-center gap-1 underline underline-offset-2"
              >Jatuh tempo {{ formatDate(overdue[0].occurrenceDate, dateOptions) }} <Icon name="arrow-right-up" size="sm"
            /></span>
          </RouterLink>
          <Table
            v-else-if="overdue.length > 1"
            :data="overdue"
            :columns="{ occurrenceDate: { label: 'Jatuh tempo' }, amount: { label: 'Jumlah', align: 'end' } }"
            :pagination="false"
            density="compact"
            class="w-full"
          >
            <template #cell:occurrenceDate="{ record }">
              <RouterLink :to="{ name: 'activities-detail', params: { activityId: record.id } }" class="text-primary underline underline-offset-2"
                >{{ formatDate(record.occurrenceDate, dateOptions) }} <Icon name="arrow-right-up" size="sm"
              /></RouterLink>
            </template>
            <template #cell:amount="{ record }">{{ record.amount === null ? 'Nominal belum tercatat' : 'Rp' + formatNumber(record.amount) }}</template>
          </Table>
        </div>

        <section class="space-y-2 pt-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base font-semibold">Penilaian penghuni</h3>
              <TenantGradeChip v-if="prediction?.grade" :grade="prediction.grade" />
              <StatusChip v-else-if="prediction || !assessment.state?.pending || assessment.state.error" color="neutral" variant="tonal">
                {{ prediction ? 'Data belum cukup' : 'Belum dinilai' }}
              </StatusChip>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <Dialog v-if="activityIds.length">
                <DialogTrigger as-child>
                  <Button type="button" variant="outlined">
                    <template #leading><Icon name="list-check" size="base" /></template>
                    <span>Kegiatan<span class="max-md:sr-only"> terkait</span></span>
                  </Button>
                </DialogTrigger>
                <DialogContent class="w-[calc(100%-2rem)] max-w-4xl" show-close>
                  <DialogHeader>
                    <DialogTitle>Kegiatan terkait</DialogTitle>
                    <DialogDescription>{{ user.name }}</DialogDescription>
                  </DialogHeader>
                  <Table
                    v-bind="related"
                    :source="{ key: 'activities', operation: 'assessment', scope: { tenantId: user.id, predictionId: prediction?.id }, load: loadRelated }"
                    :page-size-options="[10]"
                  >
                    <template #cell:completedDate="{ record }">{{ formatDate(record.completedDate ?? record.occurrenceDate, dateOptions) }}</template>
                    <template #cell:name="{ record }">
                      <RouterLink
                        :to="{ name: 'activities-detail', params: { activityId: record.id } }"
                        class="inline-block max-w-[55vw] font-medium whitespace-normal text-primary underline underline-offset-2 [overflow-wrap:anywhere]"
                        >{{ record.name }} <Icon name="arrow-right-up" size="sm"
                      /></RouterLink>
                    </template>
                  </Table>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger as-child>
                  <Button type="button" variant="outlined">
                    <template #leading><Icon name="history" size="base" /></template>
                    <span>Riwayat<span class="max-md:sr-only"> penilaian</span></span>
                  </Button>
                </DialogTrigger>
                <DialogContent class="w-[calc(100%-2rem)] max-w-5xl" show-close>
                  <DialogHeader>
                    <DialogTitle>Riwayat penilaian</DialogTitle>
                    <DialogDescription>{{ user.name }}</DialogDescription>
                  </DialogHeader>
                  <Table v-bind="history" :source="{ key: 'tenant-detector', operation: 'history', scope: { tenantId: user.id }, load: loadHistory }" :page-size-options="[10]">
                    <template #cell:grade="{ value }">
                      <TenantGradeChip v-if="isTenantGrade(value)" :grade="value" compact />
                      <span v-else>-</span>
                    </template>
                  </Table>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <p v-if="assessment.state?.error" role="alert">Penilaian gagal. Sistem akan mencoba lagi secara otomatis.</p>
          <p v-else-if="assessment.state?.pending" role="status">{{ prediction ? 'Menunggu penilaian terbaru.' : 'Menunggu penilaian pertama.' }}</p>
          <p v-else-if="assessment.stale" role="status">Data berubah setelah penilaian ini disimpan.</p>
          <ul v-if="eligibilityMessages.length" class="list-disc space-y-1 ps-5">
            <li v-for="reason in eligibilityMessages" :key="reason">{{ reason }}</li>
          </ul>
          <div v-if="prediction" class="grid gap-x-6 md:grid-cols-2">
            <Detail
              v-if="prediction.facts.length"
              :data="facts"
              :fields="{
                ...(facts.oldestUnpaidDays !== undefined && { oldestUnpaidDays: { label: 'Tunggakan terlama', emphasis: 'strong' } }),
                ...(facts.repairs90 !== undefined && { repairs90: { label: 'Perbaikan' } }),
                ...(facts.extraCleaning90 !== undefined && { extraCleaning90: { label: 'Pembersihan ekstra' } }),
              }"
            >
              <template #value:oldestUnpaidDays>{{ facts.oldestUnpaidDays }} hari</template>
              <template #value:repairs90>{{ facts.repairs90 }} kali dalam <span class="whitespace-nowrap">90 hari</span></template>
              <template #value:extraCleaning90>{{ facts.extraCleaning90 }} kali dalam <span class="whitespace-nowrap">90 hari</span></template>
            </Detail>
            <Detail :data="prediction" :fields="{ windowStart: { label: 'Periode' }, generatedAt: { label: 'Disimpan' } }">
              <template #value:windowStart
                >{{ formatDate(prediction.windowStart, dateOptions) }} s.d. <span class="whitespace-nowrap">{{ formatDate(prediction.asOfDate, dateOptions) }}</span></template
              >
              <template #value:generatedAt>{{ formatDateTime(prediction.generatedAt, dateOptions) }}</template>
            </Detail>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>
