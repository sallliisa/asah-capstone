<script setup lang="ts">
import { FormView } from '@southneuhof/loom'
import { rooms } from './rooms.resource'
</script>

<template>
  <FormView :resource="rooms" mode="create" title="Tambah kamar" />
</template>
