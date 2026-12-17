<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Icon, LoadingState, useResource } from '@southneuhof/loom'
import { Button, Card, Chip, ChipGroup, IconButton } from '@southneuhof/loom-m3-vue'
import { formatDateTime } from '@southneuhof/utilities/format'
import { errorMessage } from '@/utils/error-message'
import { loadNotifications, notifications, useUnreadCount } from './notifications.resource'
import { disablePush, enablePush, pushSupported } from './push'

type FilterMode = 'all' | 'unread'
type NotificationItem = Awaited<ReturnType<typeof loadNotifications>>['data'][number]

const PAGE_SIZE = 20
const route = useRoute()
const router = useRouter()
const { commands } = useResource(notifications)
const { record: unreadRecord } = useUnreadCount()
const unreadCount = computed(() => unreadRecord.value?.unread ?? 0)
const filterMode = ref<FilterMode>(route.query.unread === 'true' ? 'unread' : 'all')
const items = ref<NotificationItem[]>([])
const total = ref(0)
const page = ref(0)
const loadingInitial = ref(true)
const loadingMore = ref(false)
const loadFailed = ref(false)
const loadMoreFailed = ref(false)
const markingRead = ref(new Set<string | undefined>())
const readError = ref('')
const pushState = ref<'unavailable' | 'available' | 'enabled'>('unavailable')
const savingPush = ref(false)
const pushSetupError = ref('')
const sentinel = ref<HTMLElement | null>(null)
const hasMore = computed(() => items.value.length < total.value)

let requestVersion = 0
let observer: IntersectionObserver | null = null

async function loadPage(targetPage: number, reset: boolean) {
  const version = reset ? ++requestVersion : requestVersion
  if (reset) {
    loadingInitial.value = true
    loadingMore.value = false
    loadFailed.value = false
    loadMoreFailed.value = false
  } else {
    if (loadingInitial.value || loadingMore.value || !hasMore.value) return
    loadingMore.value = true
    loadMoreFailed.value = false
  }

  try {
    const result = await loadNotifications({
      query: {
        page: targetPage,
        pageSize: PAGE_SIZE,
        ...(filterMode.value === 'unread' ? { unread: 'true' as const } : {}),
      },
    })
    if (version !== requestVersion) return
    const nextTotal = result.meta?.total ?? (reset ? result.data.length : items.value.length + result.data.length)
    if (reset) {
      items.value = result.data
    } else {
      const seen = new Set(items.value.map((entry) => entry.id))
      items.value = [...items.value, ...result.data.filter((entry) => !seen.has(entry.id))]
    }
    total.value = nextTotal
    page.value = targetPage
  } catch {
    if (version !== requestVersion) return
    if (reset) {
      items.value = []
      total.value = 0
      page.value = 0
      loadFailed.value = true
    } else {
      loadMoreFailed.value = true
    }
  } finally {
    if (version === requestVersion) {
      loadingInitial.value = false
      loadingMore.value = false
    }
  }
}

function reloadFeed() {
  void loadPage(1, true)
}

function loadMore() {
  if (!hasMore.value || loadingInitial.value || loadingMore.value) return
  void loadPage(page.value + 1, false)
}

watch(
  () => route.query.unread,
  (value) => {
    const next: FilterMode = value === 'true' ? 'unread' : 'all'
    if (next !== filterMode.value) {
      filterMode.value = next
      reloadFeed()
    }
  }
)

watch(sentinel, (element) => {
  observer?.disconnect()
  if (!element || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting) && !loadMoreFailed.value) loadMore()
    },
    { rootMargin: '200px 0px' }
  )
  observer.observe(element)
})

function setFilter(next: FilterMode) {
  if (filterMode.value === next) return
  filterMode.value = next
  const query = { ...route.query }
  if (next === 'unread') query.unread = 'true'
  else delete query.unread
  void router.replace({ query })
  reloadFeed()
}

function handleFilterUpdate(value: string | string[] | undefined) {
  if (value === 'all' || value === 'unread') setFilter(value)
}

async function markRead(id?: string) {
  if (markingRead.value.has(id)) return
  markingRead.value.add(id)
  readError.value = ''
  try {
    await commands.read.run(id)
    const now = new Date().toISOString()
    if (id) {
      if (filterMode.value === 'unread') {
        const before = items.value.length
        items.value = items.value.filter((entry) => entry.id !== id)
        if (items.value.length < before) total.value = Math.max(0, total.value - 1)
      } else {
        items.value = items.value.map((entry) => (entry.id === id ? { ...entry, readAt: entry.readAt ?? now } : entry))
      }
    } else if (filterMode.value === 'unread') {
      items.value = []
      total.value = 0
    } else {
      items.value = items.value.map((entry) => (entry.readAt ? entry : { ...entry, readAt: now }))
    }
  } catch {
    readError.value = 'Gagal menandai notifikasi sebagai dibaca.'
  } finally {
    markingRead.value.delete(id)
  }
}

async function readPushState() {
  if (!pushSupported() || Notification.permission === 'denied') {
    pushState.value = 'unavailable'
    return
  }
  const registration = await navigator.serviceWorker.getRegistration('/')
  const subscription = await registration?.pushManager.getSubscription()
  pushState.value = Notification.permission === 'granted' && subscription ? 'enabled' : 'available'
}

async function updatePush() {
  if (savingPush.value) return
  savingPush.value = true
  pushSetupError.value = ''
  const enabled = pushState.value === 'enabled'
  try {
    if (enabled) await disablePush()
    else await enablePush()
    pushState.value = enabled ? 'available' : 'enabled'
  } catch (error) {
    if (Notification.permission === 'denied') {
      pushState.value = 'unavailable'
      return
    }
    pushSetupError.value = errorMessage(error, 'Gagal mengubah notifikasi di perangkat ini.')
    if (enabled)
      await readPushState().catch(() => {
        pushState.value = 'available'
      })
  } finally {
    savingPush.value = false
  }
}

onMounted(async () => {
  reloadFeed()
  try {
    await readPushState()
  } catch {
    pushState.value = 'available'
    pushSetupError.value = 'Gagal memeriksa status notifikasi.'
  }
})

onBeforeUnmount(() => {
  requestVersion += 1
  observer?.disconnect()
})
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-semibold tracking-tight text-on-surface">Notifikasi</h1>
      <div class="flex flex-wrap items-center gap-2">
        <Button v-if="pushState !== 'unavailable'" type="button" variant="outlined" :disabled="savingPush" @click="updatePush">
          {{ pushState === 'enabled' ? 'Matikan notifikasi' : 'Aktifkan notifikasi' }}
        </Button>
        <Button type="button" variant="tonal" :disabled="markingRead.has(undefined) || unreadCount === 0" @click="markRead()">
          <template #leading><Icon name="check-double" size="base" /></template>
          Tandai semua dibaca
        </Button>
      </div>
    </header>

    <div class="flex items-center justify-between gap-2">
      <ChipGroup selection="single" v-bind="{ 'aria-label': 'Filter notifikasi' }" :model-value="filterMode" @update:model-value="handleFilterUpdate">
        <Chip variant="filter" value="all">Semua</Chip>
        <Chip variant="filter" value="unread">{{ unreadCount > 0 ? `Belum dibaca (${unreadCount})` : 'Belum dibaca' }}</Chip>
      </ChipGroup>
    </div>

    <p v-if="pushSetupError" role="alert" class="text-sm text-error">{{ pushSetupError }}</p>
    <p v-if="readError" role="alert" class="text-sm text-error">{{ readError }}</p>

    <Card variant="outlined" class="overflow-hidden bg-surface-container p-0">
      <div v-if="loadingInitial" class="p-8">
        <LoadingState label="Memuat notifikasi..." />
      </div>

      <div v-else-if="loadFailed && !items.length" class="flex flex-col items-start gap-2 p-6" role="alert">
        <p class="text-sm text-error">Gagal memuat notifikasi.</p>
        <Button type="button" variant="outlined" @click="reloadFeed">Coba lagi</Button>
      </div>

      <div v-else-if="!items.length && filterMode === 'unread'" class="flex flex-col items-center gap-2 p-8 text-center">
        <p class="text-sm text-on-surface-variant">Semua notifikasi sudah dibaca.</p>
        <Button type="button" variant="text" @click="setFilter('all')">Lihat semua</Button>
      </div>

      <div v-else-if="!items.length" class="p-8 text-center">
        <p class="text-sm text-on-surface-variant">Belum ada notifikasi.</p>
      </div>

      <ul v-else class="divide-y divide-outline-variant" aria-label="Daftar notifikasi">
        <li v-for="record in items" :key="record.id" :class="['flex items-start gap-3 px-4 py-3.5 transition-colors sm:px-5', !record.readAt ? 'bg-surface-container-low' : '']">
          <RouterLink
            class="min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :to="{ name: 'activities-detail', params: { activityId: record.activityId } }"
            @click="!record.readAt && markRead(record.id)"
          >
            <p :class="['text-sm leading-snug', record.readAt ? 'font-normal text-on-surface-variant' : 'font-semibold text-on-surface']">
              {{ record.title }}
            </p>
            <p class="mt-0.5 text-sm leading-relaxed text-on-surface-variant">{{ record.body }}</p>
            <time :datetime="record.createdAt" class="mt-1.5 block text-xs tabular-nums text-on-surface-variant">
              {{ formatDateTime(record.createdAt) }}
            </time>
          </RouterLink>
          <div v-if="!record.readAt" class="shrink-0">
            <IconButton variant="standard" :ariaLabel="`Tandai ${record.title} sudah dibaca`" :disabled="markingRead.has(record.id)" @click="markRead(record.id)">
              <Icon name="check" size="base" />
            </IconButton>
          </div>
        </li>
      </ul>
    </Card>

    <div v-if="loadingMore" class="py-2">
      <LoadingState size="sm" label="Memuat notifikasi..." />
    </div>
    <div v-else-if="loadMoreFailed" class="flex items-center justify-center gap-2 py-2" role="alert">
      <p class="text-sm text-error">Gagal memuat notifikasi lainnya.</p>
      <Button type="button" variant="text" @click="loadMore">Coba lagi</Button>
    </div>
    <div v-else-if="hasMore && !loadingInitial" ref="sentinel" class="h-1" aria-hidden="true" />
  </div>
</template>
