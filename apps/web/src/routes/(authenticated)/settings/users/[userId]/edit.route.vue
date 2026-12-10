<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { FormView } from '@southneuhof/loom'
import { users } from '../users.resource'

const route = useRoute('settings-users-edit')
const userId = computed(() => route.params.userId)
</script>

<template>
  <FormView v-bind="users.update({ id: userId })" title="Edit pengguna">
    <template #footer="{ draft }">
      <p v-if="draft?.statusCode === 'non_active'" class="text-sm text-on-surface-variant">
        Pengguna akan keluar dari semua sesi. Untuk penghuni, kamar akan dikosongkan, jadwal berulang dihentikan, dan riwayat tetap tersimpan.
      </p>
    </template>
  </FormView>
</template>
