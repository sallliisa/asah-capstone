<route>{ "meta": { "permission": "view-activities" } }</route>
<script setup lang="ts">
import { ListView } from '@southneuhof/loom'
import { activities, activityFilters } from '../activities/activities.resource'
import FinancialSummary from './FinancialSummary.vue'
</script>

<template>
  <ListView
    :resource="activities"
    :scope="{ financialOnly: true }"
    title="Pemasukan dan pengeluaran"
    :filters="activityFilters"
    :create-route="{ name: 'activities-create', query: { preset: 'expense' } }"
  >
    <template #above-body="{ query }">
      <FinancialSummary :query="query" />
    </template>
  </ListView>
</template>
