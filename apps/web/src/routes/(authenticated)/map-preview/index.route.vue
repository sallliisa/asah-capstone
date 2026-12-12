<script setup lang="ts">
import { ref } from 'vue'
import type { Coordinate } from '@southneuhof/loom'
import { LocationInput } from '@southneuhof/loom/inputs/location'
import { locationOperations } from '@/framework/adapters/location'

const location = ref<Coordinate | null | undefined>(null)
</script>

<template>
  <div class="flex flex-col gap-2">
    <header>
      <h1 class="text-lg font-semibold text-on-surface">Pratinjau peta</h1>
      <p class="text-sm text-on-surface-variant">Cari lokasi, klik peta, atau geser penanda untuk memilih koordinat.</p>
    </header>
    <LocationInput v-model="location" label="Lokasi" map-provider="openstreetmap" :operations="locationOperations" />
  </div>
</template>
