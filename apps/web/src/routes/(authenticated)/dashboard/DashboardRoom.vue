<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip, TooltipContent, TooltipTrigger } from '@southneuhof/loom-m3-vue'

const open = ref(false)
defineProps<{ roomName: string | null; tenantName: string | null }>()
</script>

<template>
  <template v-if="roomName">
    <Tooltip v-if="tenantName" v-model:open="open" :delay-duration="300" disable-closing-trigger>
      <TooltipTrigger class="cursor-help rounded underline decoration-dotted underline-offset-2" @click="open = true">Kamar {{ roomName }}</TooltipTrigger>
      <TooltipContent>{{ tenantName }}</TooltipContent>
    </Tooltip>
    <span v-else>Kamar {{ roomName }}</span>
  </template>
  <span v-else-if="tenantName">{{ tenantName }}</span>
  <span v-if="roomName || tenantName" aria-hidden="true"> · </span>
</template>
