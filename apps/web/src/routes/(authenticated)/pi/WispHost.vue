<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { WispChat, useWispChat } from '@southneuhof/wisp-vue-ui'
import '@southneuhof/wisp-vue-ui/style.css'
import type { paths } from '@/api/schema'
import { identity } from '@/framework/identity'
import { watch } from 'vue'

const props = defineProps<{ connection: paths['/pi/session']['post']['responses'][200]['content']['application/json']['data'] }>()
const chat = useWispChat({ url: props.connection.url })
const message = ref('')
let disposed = false
async function connect() {
  try {
    await chat.client.auth.setSession(props.connection.session)
  } catch {
    if (!disposed) message.value = 'Pi could not sign in. Reopen the app to reconnect.'
  }
}
void connect()
watch(
  () => identity.value?.user?.id,
  (id) => {
    if (!id) void chat.client.auth.setSession(null).catch(() => {})
  }
)
onBeforeUnmount(() => {
  disposed = true
  void chat.client.auth.setSession(null).catch(() => {})
})
</script>

<template>
  <WispChat
    :chat="chat"
    title="Pi"
    :theme="{
      accent: 'var(--md-sys-color-primary)',
      primaryForeground: 'var(--md-sys-color-on-primary)',
      background: 'var(--md-sys-color-surface)',
      foreground: 'var(--md-sys-color-on-surface)',
      muted: 'var(--md-sys-color-on-surface-variant)',
      border: 'var(--md-sys-color-outline-variant)',
      menuBackground: 'var(--md-sys-color-surface-container)',
    }"
  />
  <p v-if="message" class="fixed bottom-24 left-4 z-50 max-w-xs rounded bg-surface-container p-3 text-on-surface" role="alert">{{ message }}</p>
</template>

<style>
@media (max-width: 1023px) {
  .wisp-bottom-5 {
    bottom: var(--mobile-navigation-clearance);
  }
  .wisp-floating {
    bottom: var(--mobile-navigation-clearance);
    max-height: calc(100dvh - var(--mobile-navigation-clearance) - env(safe-area-inset-top) - 1rem);
  }
}
</style>
