<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { Icon, ListView, useResource } from '@southneuhof/loom'
import { Button, IconButton } from '@southneuhof/loom-m3-vue'
import { errorMessage } from '@/utils/error-message'
import { filters, notifications, useUnreadCount } from './notifications.resource'
import { disablePush, enablePush, pushSupported } from './push'

const { commands } = useResource(notifications)
const { record } = useUnreadCount()
const unreadCount = computed(() => record.value?.unread ?? 0)
const markingRead = ref(new Set<string | undefined>())
const readError = ref('')
const pushState = ref<'unavailable' | 'available' | 'enabled'>('unavailable')
const savingPush = ref(false)
const pushSetupError = ref('')

async function markRead(id?: string) {
  if (markingRead.value.has(id)) return
  markingRead.value.add(id)
  readError.value = ''
  try {
    await commands.read.run(id)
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
    toast.error(errorMessage(error, 'Gagal mengubah notifikasi di perangkat ini.'))
    if (enabled)
      await readPushState().catch(() => {
        pushState.value = 'available'
      })
  } finally {
    savingPush.value = false
  }
}

onMounted(async () => {
  try {
    await readPushState()
  } catch {
    pushState.value = 'available'
    pushSetupError.value = 'Gagal memeriksa status notifikasi.'
  }
})
</script>

<template>
  <ListView :resource="notifications" title="Notifikasi" :filters="filters">
    <template #inline-filters="{ draft, setValue }">
      <Button type="button" :variant="draft.unread ? 'filled' : 'outlined'" v-bind="{ 'aria-pressed': Boolean(draft.unread) }" @click="setValue('unread', !draft.unread)">
        <template #leading><Icon name="filter" size="base" /></template>
        Belum dibaca
      </Button>
    </template>
    <template #resource-action>
      <div class="flex flex-wrap justify-end gap-2">
        <Button v-if="pushState !== 'unavailable'" type="button" variant="outlined" :disabled="savingPush" @click="updatePush">
          {{ pushState === 'enabled' ? 'Matikan notifikasi' : 'Aktifkan notifikasi' }}
        </Button>
        <Button type="button" variant="tonal" :disabled="markingRead.has(undefined) || unreadCount === 0" @click="markRead()">
          <template #leading><Icon name="check-double" size="base" /></template>
          Tandai semua dibaca
        </Button>
      </div>
    </template>

    <template v-if="pushSetupError || readError" #context>
      <p v-if="pushSetupError" role="alert" class="text-sm text-error">{{ pushSetupError }}</p>
      <p v-if="readError" role="alert" class="text-sm text-error">{{ readError }}</p>
    </template>

    <template #cell:title="{ record }">
      <RouterLink
        class="font-medium text-primary underline underline-offset-2"
        :to="{ name: 'activities-detail', params: { activityId: record.activityId } }"
        @click="!record.readAt && markRead(record.id)"
      >
        {{ record.title }}
      </RouterLink>
    </template>
    <template #cell:readAt="{ record, value }">
      <span v-if="record.readAt">{{ value }}</span>
      <span v-else class="font-semibold text-primary">Belum dibaca</span>
    </template>
    <template #row-actions="{ record }">
      <IconButton v-if="!record.readAt" variant="standard" :ariaLabel="`Tandai ${record.title} sudah dibaca`" :disabled="markingRead.has(record.id)" @click="markRead(record.id)">
        <Icon name="check" size="base" />
      </IconButton>
    </template>
  </ListView>
</template>
