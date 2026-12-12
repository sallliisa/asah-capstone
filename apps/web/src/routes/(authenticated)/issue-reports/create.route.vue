<script setup lang="ts">
import { FormView } from '@southneuhof/loom'
import { issueReports } from './issue-reports.resource'
</script>

<template>
  <FormView :resource="issueReports" mode="create" title="Laporkan kendala" />
</template>
