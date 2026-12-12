<script setup lang="ts">
import { ListView } from '@southneuhof/loom'
import { activityCategories } from './activity-categories.resource'
</script>

<template>
  <ListView :resource="activityCategories" title="Kategori kegiatan" />
</template>
