<script setup>
import { KKM } from '../../shared/grades.js'

const props = defineProps({ score: { type: Number, default: null } })
const red = computed(() => props.score !== null && props.score < KKM)
</script>

<template>
  <p class="nilai" :class="{ merah: red }">
    <span class="angka" aria-hidden="true">{{ score ?? '–' }}</span>
    <svg v-if="red" viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M70 9C101 9 115 24 112 42C108 64 80 74 54 72C24 70 6 57 9 38C12 18 40 7 82 13" />
    </svg>
    <span class="baca">{{ score === null ? 'Belum dinilai' : `Nilai ${score}${red ? ', di bawah KKM' : ''}` }}</span>
  </p>
</template>

<style scoped>
.nilai { position: relative; margin: 0; flex-shrink: 0; width: 88px; height: 60px; display: grid; place-items: center; color: var(--pulpen); font-family: var(--tulis); font-weight: 700; font-size: 38px; line-height: 1; }
.merah { color: var(--merah); }
.angka { padding-top: 6px; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--merah); stroke-width: 2.5; stroke-linecap: round; }
@media (max-height: 640px) { .nilai { height: 44px; font-size: 29px; } }
.baca { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
