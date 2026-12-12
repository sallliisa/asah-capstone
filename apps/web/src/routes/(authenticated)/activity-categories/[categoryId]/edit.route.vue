<script setup lang="ts">
import { useRoute } from 'vue-router'
import { FormView } from '@southneuhof/loom'
import { activityCategories } from '../activity-categories.resource'

const route = useRoute('activity-categories-edit')
</script>

<template>
  <FormView :resource="activityCategories" mode="edit" :id="route.params.categoryId" title="Edit kategori kegiatan" />
</template>
