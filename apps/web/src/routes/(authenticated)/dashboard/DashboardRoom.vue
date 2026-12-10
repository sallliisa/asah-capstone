<script setup lang="ts">
defineProps<{ roomName: string | null; tenantName: string | null }>()
</script>

<template>
  <template v-if="roomName">
    <span v-if="tenantName" v-tippy="{ content: tenantName, allowHTML: false }" tabindex="0" class="cursor-help rounded underline decoration-dotted underline-offset-2">Kamar {{ roomName }}</span>
    <span v-else>Kamar {{ roomName }}</span>
  </template>
  <span v-else-if="tenantName">{{ tenantName }}</span>
  <span v-if="roomName || tenantName" aria-hidden="true"> · </span>
</template>
