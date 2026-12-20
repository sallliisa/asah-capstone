<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { clearIdentity, refreshIdentity } from '@/framework/identity'
import Logo from '@/assets/corporate/common/Logo.vue'
import { resolvePostLoginRoute } from '@/router/navigation'
import { consumePostLoginRedirect } from '@/utils/post-login-redirect'
import { Button, Card } from '@southneuhof/loom-m3-vue'
import { Toast, Loader, TextInput, PasswordInput } from '@southneuhof/loom'
import { api, ApiError } from '@/framework/api'

const loginMessage = ref<{ message: string; type: 'error' | 'warning' | 'info' | 'success' | undefined }>({ message: '', type: undefined })
const router = useRouter()
const loading = ref(false)
const formData = ref({ email: '', password: '' })
const demoAccounts = [
  { label: 'Pemilik', email: 'owner@capstone.example', password: 'MAxPRiqU63dWPbm2VCwTI9V8' },
  { label: 'Penghuni', email: 'demo.tenant@capstone.example', password: 'Demo-vh9tPe3M-9a' },
]

const INVALID_CREDENTIALS_MESSAGE = 'Email atau password tidak valid'
const CONNECTION_ERROR_MESSAGE = 'Tidak dapat terhubung ke server. Silakan coba lagi'
const PERMISSION_ERROR_MESSAGE = 'Gagal memuat akses aplikasi. Silakan coba lagi'
const NO_DESTINATION_MESSAGE = 'Tidak ada halaman yang dapat diakses oleh akun ini'

async function rejectLogin(message: string, sessionEstablished: boolean, clearAccess = false) {
  if (clearAccess) clearIdentity()
  if (sessionEstablished) {
    try {
      await api.call('POST', '/api/auth/sign-out')
    } catch (_) {}
  }
  loginMessage.value = { message, type: 'error' }
}

async function login(credentials = formData.value) {
  if (loading.value) return
  formData.value = { email: credentials.email, password: credentials.password }
  loading.value = true
  loginMessage.value = { message: '', type: undefined }
  let sessionEstablished = false
  let failureStage: 'sign-in' | 'identity' = 'sign-in'
  try {
    const loginData = await api.call('POST', '/api/auth/sign-in/email', { body: formData.value })
    if (!loginData?.user) {
      await rejectLogin(INVALID_CREDENTIALS_MESSAGE, false)
      return
    }

    sessionEstablished = true
    failureStage = 'identity'
    const identity = await refreshIdentity()
    if (!identity) {
      await rejectLogin(PERMISSION_ERROR_MESSAGE, sessionEstablished, true)
      return
    }

    const destination = resolvePostLoginRoute(router, consumePostLoginRedirect())
    if (!destination) {
      await rejectLogin(NO_DESTINATION_MESSAGE, sessionEstablished, true)
      return
    }

    await router.push(destination)
  } catch (error) {
    if (failureStage === 'sign-in' && error instanceof ApiError && error.status && error.status >= 400 && error.status < 500 && !error.postWrite) {
      await rejectLogin(INVALID_CREDENTIALS_MESSAGE, false)
      return
    }
    await rejectLogin(failureStage === 'identity' ? PERMISSION_ERROR_MESSAGE : CONNECTION_ERROR_MESSAGE, sessionEstablished, failureStage === 'identity')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <Card variant="filled" class="bg-surface-container flex flex-col gap-8 p-6 sm:gap-12 sm:p-8">
      <div class="flex flex-row items-center gap-8"><Logo class="w-16" /></div>
      <div class="flex flex-col gap-4">
        <div class="text-lg">Welcome to</div>
        <div class="text-4xl font-bold">De Mansion Desk</div>
      </div>
      <form class="flex flex-col items-center gap-4" @submit.prevent="login()">
        <TextInput class="w-full" :model-value="formData.email" @update:model-value="(value) => (formData.email = String(value))" label="Email" required />
        <PasswordInput class="w-full" :model-value="formData.password" @update:model-value="(value) => (formData.password = String(value))" label="Password" required />
        <div v-if="!loading" class="flex w-full flex-row items-center gap-2">
          <Button :disabled="loading" type="submit" class="mt-6 w-full">Login</Button>
        </div>
        <Button v-else disabled variant="tonal" class="mt-6 w-full"><Loader size="sm" class="size-5" /></Button>
      </form>
      <div v-if="loginMessage.message" class="flex w-full items-center justify-center">
        <Toast :type="loginMessage.type">{{ loginMessage.message }}</Toast>
      </div>
    </Card>
    <Card variant="outlined" class="bg-surface-container flex flex-col gap-4 p-6">
      <h2 class="text-lg font-semibold">Masuk dengan akun demo</h2>
      <div class="grid grid-cols-2 gap-2">
        <Button v-for="account in demoAccounts" :key="account.label" variant="outlined" type="button" :disabled="loading" @click="login(account)">
          {{ account.label }}
        </Button>
      </div>
      <a href="/api/docs" target="_blank" rel="noopener noreferrer" class="text-primary self-start text-sm font-medium underline">Swagger UI (perlu login)</a>
    </Card>
  </div>
</template>
