<script setup lang="ts">
import { useRoute } from 'vue-router'
import { DetailView } from '@southneuhof/loom'
import { recurringPlans } from '../recurring-plans.resource'

const route = useRoute('recurring-plans-detail')
</script>

<template>
  <DetailView :resource="recurringPlans" :id="route.params.planId" />
</template>
