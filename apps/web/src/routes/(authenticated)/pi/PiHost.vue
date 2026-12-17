<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, ref, watch } from 'vue'
import { api, ApiError } from '@/framework/api'
import { identity } from '@/framework/identity'
import { rememberPiEndpoint, waitForPiCleanup } from './session'

const PI_ROLE_RANK = {
  developer: 2,
  owner: 1,
} as const

function canUsePi(roleCodes: readonly string[] | undefined): boolean {
  if (!roleCodes?.length) return false
  return roleCodes.some((code) => (PI_ROLE_RANK[code.trim().toLowerCase() as keyof typeof PI_ROLE_RANK] ?? 0) >= PI_ROLE_RANK.owner)
}

const WispHost = defineAsyncComponent(() => import('./WispHost.vue'))
const session = api.recordSchema('/pi/session', 'POST')
const connection = ref<ReturnType<typeof session.parse>>()
const message = ref('')
let revision = 0
watch(
  () => [identity.value?.user?.id, identity.value?.roleCodes] as const,
  async ([userId, roleCodes]) => {
    const current = ++revision
    connection.value = undefined
    message.value = ''
    if (!userId || !canUsePi(roleCodes)) return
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
