<script setup lang="ts">
import { ListView } from '@southneuhof/loom'
import { issueReports } from './issue-reports.resource'
</script>

<template>
  <ListView :resource="issueReports" title="Laporan kendala" :action-labels="{ create: 'Laporkan kendala' }" />
</template>
