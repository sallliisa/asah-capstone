<script setup lang="ts">
import { useRoute } from 'vue-router'
import { DetailView } from '@southneuhof/loom'
import { activityCategories } from '../activity-categories.resource'

const route = useRoute('activity-categories-detail')
</script>

<template>
  <DetailView :resource="activityCategories" :id="route.params.categoryId" />
</template>
