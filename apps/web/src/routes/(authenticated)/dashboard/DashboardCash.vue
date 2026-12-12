<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { ChartConfiguration } from 'chart.js'
import { DateInput, SelectInput, ViewTabs, useCollection } from '@southneuhof/loom'
import { Button, Card } from '@southneuhof/loom-m3-vue'
import { api } from '@/framework/api'
import type { paths } from '@/api/schema'
import { activityRoomSource } from '../activities/activities.resource'
import { activityToday } from '../activities/activities.schema'
import DashboardChart from './DashboardChart.vue'
const loadDashboardCash = api.collection('/activities/dashboard')

type CashQuery = NonNullable<paths['/activities/dashboard']['get']['parameters']['query']>
type Snapshot = Awaited<ReturnType<typeof loadDashboardCash>>['data'][number]
const today = ref(activityToday())
const monthStart = computed(() => `${today.value.slice(0, 7)}-01`)
const startDate = ref(monthStart.value)
const endDate = ref(today.value)
const roomId = ref<string | null>(null)
const startInputError = ref<string>()
const endInputError = ref<string>()

function calendarModel(date: Ref<string>) {
  return computed<string | null | undefined>({
    get: () => (date.value ? `${date.value}T00:00:00` : null),
    set: (value: string | null | undefined) => {
      date.value = value ?? ''
    },
  })
}

const startInput = calendarModel(startDate)
const endInput = calendarModel(endDate)
const dateError = computed(() => {
  if (startInputError.value || endInputError.value) return startInputError.value || endInputError.value
  if (!startDate.value || !endDate.value) return 'Isi kedua tanggal.'
  if (endDate.value > today.value) return 'Tanggal akhir paling lambat hari ini.'
  if (startDate.value > endDate.value) return 'Tanggal akhir harus sama dengan atau setelah tanggal awal.'
  return ''
})
const query = computed<CashQuery>(() => ({
  ...(startDate.value === monthStart.value && endDate.value === today.value ? { period: 'this-month' } : { period: 'custom', from: startDate.value, to: endDate.value }),
  ...(roomId.value ? { roomId: roomId.value } : {}),
}))

const { records, loading, error, refresh } = useCollection(() => ({
  ...(dateError.value ? { data: [] } : { source: { key: 'activities', operation: 'operational-dashboard', load: loadDashboardCash } }),
  namespace: 'operational-dashboard',
  query: query.value,
}))
const snapshot = computed(() => records.value[0])
const money = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const compactMoney = new Intl.NumberFormat('id-ID', { notation: 'compact' })
const compact = (value: string | number) => (typeof value === 'number' ? compactMoney.format(value) : value)
const palette = ['#397c72', '#cf7352', '#7976ab', '#b18c3b', '#5688ad', '#af6485', '#7e9850', '#9b7962']
const metrics = [
  { field: 'income', label: 'Pemasukan', kind: 'income' },
  { field: 'expenses', label: 'Pengeluaran', kind: 'expense' },
  { field: 'net', label: 'Kas bersih', kind: undefined },
] as const

function settledRecords(snapshot: Snapshot, kind?: 'income' | 'expense') {
  return {
    name: 'income-expenses' as const,
    query: {
      'activities.paymentFrom': snapshot.periodStart,
      'activities.paymentTo': snapshot.periodEnd,
      'activities.roomId': snapshot.roomId ?? undefined,
      'activities.currentTenancies': 'true',
      'activities.paymentStatus': 'settled',
      'activities.financialKind': kind,
    },
  }
}

const charts = computed(() => {
  const data = snapshot.value
  if (!data) return []
  const dates = data.daily.map((day) => day.date)
  const options = {
    scales: { x: { ticks: { maxTicksLimit: 8, autoSkipPadding: 14, maxRotation: 0, callback: (value: string | number) => dates[Number(value)]?.slice(5) } }, y: { ticks: { callback: compact } } },
  }
  const hasPayments = data.daily.some((day) => day.income || day.expenses)
  const biggestCategory = data.expensesByCategory[0]
  const biggestRoom = data.expensesByRoom[0]

  return [
    {
      label: 'Kas harian',
      title: 'Pemasukan dan pengeluaran harian',
      summary: hasPayments ? '' : 'Belum ada pembayaran lunas pada periode ini.',
      empty: !hasPayments,
      configuration: {
        type: 'bar',
        data: {
          labels: dates,
          datasets: [
            { label: 'Pemasukan', data: data.daily.map((day) => day.income), backgroundColor: palette[0] },
            { label: 'Pengeluaran', data: data.daily.map((day) => day.expenses), backgroundColor: palette[1] },
          ],
        },
        options,
      },
    },
    {
      label: 'Akumulasi kas bersih',
      title: 'Akumulasi kas bersih',
      summary: hasPayments ? '' : 'Belum ada pembayaran lunas pada periode ini.',
      empty: !hasPayments,
      configuration: {
        type: 'line',
        data: {
          labels: dates,
          datasets: [{ label: 'Kas bersih', data: data.daily.map((day) => day.cumulativeNet), borderColor: palette[0], pointRadius: dates.length === 1 ? 3 : 0, stepped: true }],
        },
        options,
      },
    },
    {
      label: 'Pengeluaran per kategori',
      title: 'Pengeluaran lunas menurut kategori',
      summary: biggestCategory ? `Terbesar di kategori ${biggestCategory.name} (${money.format(biggestCategory.amount)}).` : 'Belum ada pengeluaran lunas pada periode ini.',
      empty: !biggestCategory,
      configuration: {
        type: 'doughnut',
        data: {
          labels: data.expensesByCategory.map((group) => group.name),
          datasets: [{ label: 'Pengeluaran', data: data.expensesByCategory.map((group) => group.amount), backgroundColor: palette }],
        },
      },
    },
    {
      label: 'Pengeluaran per kamar',
      title: 'Pengeluaran lunas menurut kamar',
      summary: biggestRoom ? `Terbesar di kamar ${biggestRoom.name} (${money.format(biggestRoom.amount)}).` : 'Belum ada pengeluaran lunas pada periode ini.',
      empty: !biggestRoom,
      configuration: {
        type: 'bar',
        data: {
          labels: data.expensesByRoom.map((group) => group.name),
          datasets: [{ label: 'Pengeluaran', data: data.expensesByRoom.map((group) => group.amount), backgroundColor: palette[1] }],
        },
        options: { indexAxis: 'y', scales: { x: { ticks: { callback: compact } }, y: {} } },
      },
    },
  ] satisfies { label: string; title: string; summary: string; empty: boolean; configuration: ChartConfiguration<'bar' | 'line' | 'doughnut'> }[]
})
const selectedChart = ref('Kas harian')
const chartOptions = computed(() => charts.value.map(({ label }) => ({ label, value: label })))
const chart = computed(() => charts.value.find(({ label }) => label === selectedChart.value))

let interval: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  interval = setInterval(() => {
    const wasCurrentMonth = query.value.period === 'this-month'
    today.value = activityToday()
    if (wasCurrentMonth) {
      startDate.value = monthStart.value
      endDate.value = today.value
    }
    if (!dateError.value && (!wasCurrentMonth || roomId.value)) void refresh().catch(() => {})
  }, 60000)
})
onBeforeUnmount(() => clearInterval(interval))
</script>

<template>
  <section aria-labelledby="cash-heading" class="min-w-0">
    <Card variant="outlined" class="bg-surface-container gap-3 p-3 sm:p-4">
      <h2 id="cash-heading" class="text-base font-semibold sm:text-lg">Arus kas</h2>
      <div class="cash-filters">
        <DateInput v-model="startInput" label="Tanggal awal" locale="id-ID" :error="startInputError" @validation:error="startInputError = $event" />
        <DateInput v-model="endInput" label="Tanggal akhir" locale="id-ID" :error="endInputError || (startInputError ? undefined : dateError)" @validation:error="endInputError = $event" />
        <SelectInput
          label="Kamar"
          :source="activityRoomSource"
          pick="id"
          view="name"
          placeholder="Semua kamar"
          :model-value="roomId"
          @update:model-value="roomId = typeof $event === 'string' ? $event : null"
        />
      </div>
      <p v-if="error" role="alert" class="text-sm text-on-surface-variant">
        {{ snapshot ? 'Arus kas gagal diperbarui.' : 'Arus kas gagal dimuat.' }}
        <Button type="button" variant="text" @click="refresh">Coba lagi</Button>
      </p>
      <p v-else-if="loading && !snapshot" role="status" class="text-sm text-on-surface-variant">Memuat arus kas…</p>
      <template v-if="snapshot">
        <dl class="cash-totals grid gap-2 border-y border-outline-variant py-2">
          <div v-for="metric in metrics" :key="metric.field" class="min-w-0">
            <dt class="text-xs font-medium text-on-surface-variant">{{ metric.label }}</dt>
            <dd class="mt-0.5 text-sm font-semibold tabular-nums sm:text-lg">
              <RouterLink
                :to="settledRecords(snapshot, metric.kind)"
                :aria-label="`${metric.label}, ${money.format(snapshot[metric.field])}. Lihat pembayaran lunas`"
                class="rounded underline decoration-outline-variant underline-offset-2 hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary [overflow-wrap:anywhere]"
              >
                {{ money.format(snapshot[metric.field]) }}
              </RouterLink>
            </dd>
          </div>
        </dl>
        <ViewTabs v-model="selectedChart" label="Grafik arus kas" :items="chartOptions" />
        <template v-if="chart">
          <p v-if="chart.summary" aria-live="polite" class="text-sm text-on-surface-variant">{{ chart.summary }}</p>
          <div v-if="!chart.empty" class="flex h-56 min-w-0 sm:h-64">
            <DashboardChart :configuration="chart.configuration" :label="chart.title" />
          </div>
        </template>
      </template>
    </Card>
  </section>
</template>

<style scoped>
section :deep([data-slot='tabs-indicator']) {
  display: none;
}
@container (max-width: 44rem) {
  section :deep([data-slot='tabs-list']) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
  }
  section :deep([data-slot='tabs-trigger']) {
    min-width: 0;
    min-height: 2.75rem;
    white-space: normal;
    padding-inline: 0.375rem;
  }
}
.cash-filters :deep([data-slot='date-picker']),
.cash-filters :deep([data-slot='date-picker'] [data-slot='popover-anchor']) {
  min-width: 0;
  width: 100%;
}
@container (max-width: 22rem) {
  .cash-filters :deep([data-slot='text-field-container']) {
    padding-inline: 0.5rem;
  }
}
.cash-totals {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
@container (max-width: 32rem) {
  .cash-totals {
    grid-template-columns: minmax(0, 1fr);
  }
  .cash-totals > div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
  }
}
.cash-filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}
@container (min-width: 54rem) {
  .cash-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(0, 0.75fr);
  }
}
</style>
