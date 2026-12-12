<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { FormView } from '@southneuhof/loom'
import { activities } from './activities.resource'
import { activityCreateInitialData } from './activities.schema'

const route = useRoute('activities-create')
const initialData = computed(() => activityCreateInitialData(route.query.preset))
</script>

<template>
  <FormView :resource="activities" mode="create" :initial-data="initialData" :title="initialData.scheduled ? 'Jadwalkan sekali' : 'Tambah kegiatan'" />
</template>
