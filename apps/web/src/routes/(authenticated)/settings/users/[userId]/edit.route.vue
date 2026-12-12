<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { FormView } from '@southneuhof/loom'
import { users as resource } from '../users.resource'
import type { userUpdateFormSchema } from '../users.schema'
import type { z } from 'zod/v4'

const route = useRoute('settings-users-edit')
const userId = computed(() => route.params.userId)
function beforeSubmit({ output, original }: { output: z.output<typeof userUpdateFormSchema>; original?: { statusCode: string } }) {
  return (
    original?.statusCode !== 'active' ||
    !output.statusCode ||
    output.statusCode === 'active' ||
    window.confirm('Pengguna akan keluar dari semua sesi. Untuk penghuni, kamar akan dikosongkan, jadwal berulang dihentikan, dan riwayat tetap tersimpan. Lanjutkan?')
  )
}
</script>

<template>
  <FormView :resource="resource" mode="edit" :id="userId" :before-submit="beforeSubmit" title="Edit pengguna" />
</template>
