<script setup lang="ts">
import { Icon, ListView, useResource } from '@southneuhof/loom'
import { Button } from '@southneuhof/loom-m3-vue'
import { RouterLink } from 'vue-router'
import { activities, activityFilters } from './activities.resource'

const { can } = useResource(activities)
</script>

<template>
  <ListView :resource="activities" title="Kegiatan" :filters="activityFilters" :create-route="{ name: 'activities-create', query: { preset: undefined } }">
    <template #resource-action>
      <RouterLink v-if="can('create')" :to="{ name: 'activities-create', query: { preset: 'schedule' } }" custom v-slot="{ href, navigate }">
        <Button variant="outlined" as="a" :href="href" @click="navigate">
          <template #leading><Icon name="calendar" /></template>
          Jadwalkan sekali
        </Button>
      </RouterLink>
    </template>
  </ListView>
</template>
