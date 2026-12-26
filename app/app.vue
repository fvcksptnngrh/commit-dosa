<script setup>
import { demoStats } from '../shared/demo.js'
import { wrappedYear } from '../shared/stats.js'

const year = wrappedYear()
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
    error.value = e.data?.message || 'Gagal terhubung. Periksa koneksi lalu coba lagi.'
  } finally {
    loading.value = false
  }
}

const showDemo = () => { stats.value = demoStats(year) }
</script>

<template>
  <StoryPlayer v-if="stats" :stats="stats" @close="stats = null" />
  <main v-else class="sampul">
    <header>
      <h1>Commit Dosa</h1>
      <p>Laporan hasil belajar GitHub, tahun {{ year }}</p>
    </header>

    <form class="label-nama" @submit.prevent="submit">
      <label for="nama">Nama (username GitHub)</label>
      <input id="nama" v-model="username" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="40" :aria-describedby="error ? 'galat' : undefined">
      <button class="tombol" :disabled="loading || !username.trim()">{{ loading ? 'Mencari rapormu…' : 'Ambil rapor' }}</button>
      <p v-if="error" id="galat" class="galat" role="alert">{{ error }}</p>
    </form>

    <button type="button" class="di-sampul" :disabled="loading" @click="showDemo">Lihat contoh rapor</button>
    <p class="kaki">Yang dinilai hanya aktivitas publik.</p>
  </main>
</template>

<style>
:root {
  --sampul: #1c5a43;
  --di-sampul: #f4f8f5;
  --di-sampul-redup: #c2dacd;
  --kertas: #fbfbf8;
  --tinta: #1c1f1d;
  --pensil: #555d58;
  --garis: #c3cbc4;
  --pulpen: #2449b8;
  --merah: #b8122a;
  --stempel: #5a2f91;
  --cetak: 'Tinos', 'Times New Roman', serif;
  --tulis: 'Kalam', cursive;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}
* { box-sizing: border-box; }
html, body { overflow-x: clip; }
body { margin: 0; background: var(--sampul); color: var(--di-sampul); font-family: var(--cetak); font-size: 17px; line-height: 1.45; }
::selection { background: var(--pulpen); color: var(--kertas); }
:focus-visible { outline: 3px solid var(--pulpen); outline-offset: 2px; }
.sampul > :focus-visible, .di-sampul:focus-visible { outline-color: var(--di-sampul); }
button, input { font: inherit; }

.tombol { display: inline-block; white-space: nowrap; padding: 12px 20px; border: 0; border-radius: 3px; background: var(--pulpen); color: var(--kertas); font-weight: 700; text-align: center; text-decoration: none; cursor: pointer; }
.tombol:disabled { background: var(--garis); color: var(--tinta); cursor: default; }
.di-sampul { padding: 8px 16px; border: 1px solid var(--di-sampul-redup); border-radius: 3px; background: none; color: var(--di-sampul); cursor: pointer; }
.di-sampul:disabled { border-style: dashed; color: var(--di-sampul-redup); cursor: default; }
.tombol, .di-sampul { transition: transform 120ms var(--ease-out); }
.tombol:not(:disabled):active, .di-sampul:not(:disabled):active { transform: scale(0.97); }
@media (prefers-reduced-motion: reduce) { .tombol, .di-sampul { transition: none; } }
h1, h2 { text-wrap: balance; }

.sampul { min-height: 100dvh; max-width: 420px; margin: 0 auto; padding: 32px 24px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 24px; text-align: center; }
.sampul h1 { margin: 0; font-size: clamp(44px, 14vw, 64px); line-height: 1; }
.sampul p { margin: 8px 0 0; text-wrap: balance; }
.label-nama { width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 20px; background: var(--kertas); color: var(--tinta); border: 3px double var(--tinta); border-radius: 3px; text-align: left; }
.label-nama input { width: 100%; padding: 2px 4px; border: 0; border-bottom: 2px dotted var(--pensil); border-radius: 0; background: none; color: var(--pulpen); caret-color: var(--pulpen); font-family: var(--tulis); font-size: 26px; }
.label-nama .galat { margin: 0; color: var(--merah); }
.sampul .kaki { color: var(--di-sampul-redup); font-size: 15px; }
</style>
