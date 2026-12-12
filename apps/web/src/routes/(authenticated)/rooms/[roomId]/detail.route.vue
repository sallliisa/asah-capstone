<script setup lang="ts">
import { useRoute } from 'vue-router'
import { DetailView } from '@southneuhof/loom'
import { rooms } from '../rooms.resource'

const route = useRoute('rooms-detail')
</script>

<template>
  <DetailView :resource="rooms" :id="route.params.roomId">
    <template #value:occupantName="{ value }">{{ value ?? 'Unoccupied' }}</template>
    <template #value:description="{ value }">
      <p class="whitespace-pre-wrap">{{ value || '-' }}</p>
    </template>
  </DetailView>
</template>
