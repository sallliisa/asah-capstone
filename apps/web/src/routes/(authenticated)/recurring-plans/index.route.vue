<script setup lang="ts">
import { ListView } from '@southneuhof/loom'
import { recurringPlans } from './recurring-plans.resource'
</script>

<template>
  <ListView :resource="recurringPlans" title="Jadwal berulang" />
</template>
