<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { clearIdentity, refreshIdentity } from '@/framework/identity'
import Logo from '@/assets/corporate/common/Logo.vue'
import { resolvePostLoginRoute } from '@/router/navigation'
import { consumePostLoginRedirect } from '@/utils/post-login-redirect'
import { Button, Card, Divider } from '@southneuhof/loom-m3-vue'
import { Icon, Toast, Loader, TextInput, PasswordInput, type RemixIconName } from '@southneuhof/loom'
import { api, ApiError } from '@/framework/api'

const loginMessage = ref<{ message: string; type: 'error' | 'warning' | 'info' | 'success' | undefined }>({ message: '', type: undefined })
const router = useRouter()
const loading = ref(false)
const formData = ref({ email: '', password: '' })
const demoAccounts: { label: string; email: string; password: string; icon: RemixIconName }[] = [
  { label: 'Pemilik', email: 'owner@capstone.example', password: 'MAxPRiqU63dWPbm2VCwTI9V8', icon: 'shield-user' },
  { label: 'Penghuni', email: 'demo.tenant@capstone.example', password: 'Demo-vh9tPe3M-9a', icon: 'user' },
]
const helperLinks: { label: string; href: string; icon: RemixIconName }[] = [
  { label: 'Panduan penggunaan (PDF)', href: '/panduan-pemilik.pdf', icon: 'file-pdf-2' },
  { label: 'Swagger UI', href: '/api/docs', icon: 'code-box' },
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
      <h2 class="text-base font-semibold text-on-surface">Masuk dengan akun demo</h2>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button v-for="account in demoAccounts" :key="account.label" variant="tonal" type="button" class="w-full" :disabled="loading" @click="login(account)">
          <template #leading><Icon :name="account.icon" size="lg" /></template>
          {{ account.label }}
        </Button>
      </div>
      <Divider />
      <nav aria-label="Dokumen dan API" class="-mx-2 flex flex-col gap-1">
        <a
          v-for="link in helperLinks"
          :key="link.href"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Icon :name="link.icon" size="lg" class="shrink-0 text-on-surface-variant" />
          <span class="flex-1">{{ link.label }}</span>
          <Icon name="arrow-right-up" size="base" class="shrink-0 text-on-surface-variant" />
        </a>
      </nav>
    </Card>
  </div>
</template>
