<script setup lang="ts">
import { ListView } from '@southneuhof/loom'
import { roomTypes } from './room-types.resource'
</script>

<template>
  <ListView :resource="roomTypes" title="Tipe kamar" />
</template>
