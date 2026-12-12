<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useUnreadCount } from './notifications.resource'

const { record, refresh } = useUnreadCount()
const unread = computed(() => record.value?.unread ?? 0)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    void refresh()
  }, 60000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <span v-if="unread" class="ml-auto rounded-full bg-error px-2 py-0.5 text-xs font-semibold text-on-error" :aria-label="`${unread} notifikasi belum dibaca`">{{ unread }}</span>
</template>
