<script setup lang="ts">
import { FormView } from '@southneuhof/loom'
import { roomTypes } from './room-types.resource'
</script>

<template>
  <FormView :resource="roomTypes" mode="create" title="Tambah tipe kamar" />
</template>
