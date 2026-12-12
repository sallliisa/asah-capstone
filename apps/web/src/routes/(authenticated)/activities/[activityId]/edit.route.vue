<script setup lang="ts">
import { useRoute } from 'vue-router'
import { FormView } from '@southneuhof/loom'
import { activities } from '../activities.resource'

const route = useRoute('activities-edit')
</script>

<template>
  <FormView :resource="activities" mode="edit" :id="route.params.activityId" title="Edit kegiatan" />
</template>
