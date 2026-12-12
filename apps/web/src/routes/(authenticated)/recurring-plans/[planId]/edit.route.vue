<script setup lang="ts">
import { useRoute } from 'vue-router'
import { FormView } from '@southneuhof/loom'
import { recurringPlans } from '../recurring-plans.resource'

const route = useRoute('recurring-plans-edit')
</script>

<template>
  <FormView :resource="recurringPlans" mode="edit" :id="route.params.planId" title="Edit jadwal berulang" />
</template>
