<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, ref, watch } from 'vue'
import { api, ApiError } from '@/framework/api'
import { identity } from '@/framework/identity'
import { rememberPiEndpoint, waitForPiCleanup } from './session'

const WispHost = defineAsyncComponent(() => import('./WispHost.vue'))
const session = api.recordSchema('/pi/session', 'POST')
const connection = ref<ReturnType<typeof session.parse>>()
const message = ref('')
let revision = 0
watch(
  () => identity.value?.user?.id,
  async (userId) => {
    const current = ++revision
    connection.value = undefined
    message.value = ''
    if (!userId) return
    await waitForPiCleanup()
    try {
      const data = await api.call('POST', '/pi/session')
      if (current !== revision) return
      connection.value = session.parse(data)
      rememberPiEndpoint(connection.value.url)
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) return
      if (current === revision) message.value = 'Pi is unavailable.'
    }
  },
  { immediate: true }
)
onBeforeUnmount(() => {
  revision += 1
})
</script>

<template>
  <WispHost v-if="connection" :key="connection.url" :connection="connection" />
  <p v-else-if="message" class="fixed bottom-24 left-4 z-40 max-w-xs rounded bg-surface-container p-3 text-sm text-on-surface" role="status">{{ message }}</p>
</template>
