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
const connected = ref(false)
let disposed = false
async function connect() {
  try {
    await chat.client.auth.setSession(props.connection.session)
    const workspaces = await chat.client.workspaces.list()
    if (disposed) return
    const matches = workspaces.filter((workspace) => workspace.title === 'Kos De Mansion')
    if (matches.length !== 1) {
      message.value = 'Ruang kerja Kos De Mansion tidak tersedia.'
      return
    }
    await chat.client.workspaces.select(matches[0].id)
    const snapshot = chat.client.getSnapshot()
    if (!disposed && snapshot.status === 'authenticated' && snapshot.workspace.status === 'ready' && snapshot.workspace.workspace.id === matches[0].id) {
      connected.value = true
    } else if (!disposed) {
      message.value = 'Ruang kerja Kos De Mansion tidak tersedia.'
    }
  } catch {
    if (!disposed) message.value = 'Chatbot gagal terhubung. Buka kembali aplikasi untuk mencoba lagi.'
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
    v-if="connected"
    :chat="chat"
    title="Chatbot"
    :messages="{ openChat: 'Buka Chatbot' }"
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
.wisp-chat-launcher {
  padding-inline: 1rem;
}

.wisp-chat-launcher::before {
  content: '';
  display: inline-block;
  width: 1.125rem;
  height: 1.125rem;
  flex-shrink: 0;
  background-color: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6.455 19 2 22.5V4a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.455ZM5.763 17H20V5H4v13.385L5.763 17ZM11 10h2v2h-2v-2Zm-4 0h2v2H7v-2Zm8 0h2v2h-2v-2Z'/%3E%3C/svg%3E")
    center / contain no-repeat;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6.455 19 2 22.5V4a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.455ZM5.763 17H20V5H4v13.385L5.763 17ZM11 10h2v2h-2v-2Zm-4 0h2v2H7v-2Zm8 0h2v2h-2v-2Z'/%3E%3C/svg%3E")
    center / contain no-repeat;
}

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
