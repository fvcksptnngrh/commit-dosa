<script setup>
import { demoStats } from '../shared/demo.js'
import { wrappedYear } from '../shared/stats.js'

const username = ref('')
const stats = ref(null)
const loading = ref(false)
const error = ref('')

async function submit () {
  const name = username.value.trim().replace(/^@/, '')
  if (!name || loading.value) return
  loading.value = true
  error.value = ''
  try {
    stats.value = await $fetch(`/api/wrapped/${encodeURIComponent(name)}`, { retry: 0 })
  } catch (e) {
    error.value = e.data?.message || 'Gagal terhubung. Coba lagi.'
  } finally {
    loading.value = false
  }
}

const showDemo = () => { stats.value = demoStats(wrappedYear()) }
</script>

<template>
  <StoryPlayer v-if="stats" :stats="stats" @close="stats = null" />
  <main v-else>
    <h1>Commit<br>Dosa</h1>
    <p>Rapor setahun GitHub kamu, lengkap dengan roast-nya.</p>
    <form @submit.prevent="submit">
      <input v-model="username" aria-label="Username GitHub" placeholder="username GitHub" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="40">
      <button class="button" :disabled="loading || !username.trim()">{{ loading ? 'Menggali dosa…' : 'Roast aku' }}</button>
    </form>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button class="link" :disabled="loading" @click="showDemo">Lihat demo</button>
    <small>Hanya membaca aktivitas publik. Kerja di repo privat tidak ikut dinilai pesannya.</small>
  </main>
</template>

<style>
:root { --bg: #12091f; --accent: #c6ff3d; --muted: #b9a8d6; --chart: #78ad1f; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: #fff; font-family: system-ui, sans-serif; }
main { min-height: 100dvh; max-width: 440px; margin: 0 auto; padding: 24px; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
h1 { margin: 0; font-size: clamp(64px, 20vw, 104px); line-height: .9; color: var(--accent); }
p { margin: 0; }
form { display: flex; flex-direction: column; gap: 10px; }
input { font: inherit; padding: 14px 16px; border-radius: 12px; border: 1px solid #ffffff44; background: #ffffff0d; color: #fff; }
.button { display: inline-block; font: inherit; font-weight: 700; padding: 14px 22px; border: 0; border-radius: 999px; background: var(--accent); color: #12091f; text-align: center; text-decoration: none; cursor: pointer; }
.button:disabled { opacity: .5; cursor: default; }
.link { background: none; border: 0; color: var(--muted); text-decoration: underline; font: inherit; cursor: pointer; }
.error { color: #ff7ac6; }
small { color: var(--muted); text-align: center; }
</style>
