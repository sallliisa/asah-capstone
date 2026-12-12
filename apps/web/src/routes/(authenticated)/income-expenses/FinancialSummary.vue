<script setup lang="ts">
import { computed } from 'vue'
import { useCollection, type QueryValues } from '@southneuhof/loom'
import { Button, Card } from '@southneuhof/loom-m3-vue'
import { api } from '@/framework/api'
import { activitiesQuerySchema } from '../activities/activities.schema'

const props = defineProps<{ query: QueryValues }>()
const { records, loading, error, refresh } = useCollection(() => ({
  source: { key: 'activities', operation: 'financial-summary', querySchema: activitiesQuerySchema, load: api.collection('/activities/summary') },
  query: { ...props.query, financialOnly: true },
}))
const summary = computed(() => records.value[0])
const number = (value: number) => value.toLocaleString('id-ID')
const rupiah = (value: number) => `Rp${number(value)}`
</script>

<template>
  <section class="flex flex-col gap-2" aria-label="Ringkasan keuangan">
    <p v-if="loading" role="status">Memuat ringkasan…</p>
    <div v-else-if="error" class="flex items-center gap-2" role="alert">
      <p>Ringkasan keuangan gagal dimuat.</p>
      <Button type="button" variant="text" @click="refresh">Coba lagi</Button>
    </div>
    <dl v-else-if="summary" class="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
      <Card variant="outlined" class="bg-surface-container gap-1 p-4">
        <dt class="text-sm text-on-surface-variant">Pemasukan diterima</dt>
        <dd class="break-words text-lg font-semibold tabular-nums">{{ rupiah(summary.income) }}</dd>
      </Card>
      <Card variant="outlined" class="bg-surface-container gap-1 p-4">
        <dt class="text-sm text-on-surface-variant">Pengeluaran dibayar</dt>
        <dd class="break-words text-lg font-semibold tabular-nums">{{ rupiah(summary.expenses) }}</dd>
      </Card>
      <Card variant="outlined" class="bg-surface-container gap-1 p-4">
        <dt class="text-sm text-on-surface-variant">Kas bersih</dt>
        <dd class="break-words text-lg font-semibold tabular-nums">{{ rupiah(summary.net) }}</dd>
      </Card>
      <Card variant="outlined" class="bg-surface-container gap-1 p-4">
        <dt class="text-sm text-on-surface-variant">Pembayaran belum lunas</dt>
        <dd class="break-words text-lg font-semibold tabular-nums">{{ number(summary.draftCount) }}</dd>
      </Card>
    </dl>
  </section>
</template>
