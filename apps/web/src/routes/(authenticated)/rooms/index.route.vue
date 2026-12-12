<script setup lang="ts">
import { ListView } from '@southneuhof/loom'
import { rooms } from './rooms.resource'
</script>

<template>
  <ListView :resource="rooms" title="Kamar" />
</template>
