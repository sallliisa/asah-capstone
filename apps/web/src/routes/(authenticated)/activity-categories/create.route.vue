<script setup lang="ts">
import { FormView } from '@southneuhof/loom'
import { activityCategories } from './activity-categories.resource'
</script>

<template>
  <FormView :resource="activityCategories" mode="create" title="Tambah kategori kegiatan" />
</template>
