<script setup>
const props = defineProps({
  months: { type: Array, required: true },
  year: { type: Number, required: true }
})

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
// sisa tinggi plot dipakai untuk angka di atas batang tertinggi
const BAR_MAX = 82

const max = computed(() => Math.max(...props.months, 1))
const hovered = ref(null)
// tanpa interaksi, yang diberi label adalah bulan paling ramai
const active = computed(() => hovered.value ?? props.months.indexOf(max.value))
const height = count => count ? `max(2px, ${Math.round((count / max.value) * BAR_MAX)}%)` : '0'
const leave = event => { if (event.pointerType === 'mouse') hovered.value = null }
</script>

<template>
  <div class="bulanan" role="group" :aria-label="`Kontribusi per bulan, ${year}`" @pointerleave="leave">
    <button
      v-for="(count, i) in months"
      :key="i"
      type="button"
      :class="{ aktif: i === active }"
      :aria-label="`${NAMES[i]}: ${count} kontribusi`"
      @pointerenter="hovered = i"
      @click="hovered = i"
      @focus="hovered = i"
      @blur="hovered = null"
    >
      <span class="plot">
        <span v-if="i === active" class="angka">{{ count }}</span>
        <span class="batang" :style="{ height: height(count) }" />
      </span>
      <span class="bulan">{{ NAMES[i] }}</span>
    </button>
  </div>
</template>

<style scoped>
.bulanan { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); width: 100%; flex-shrink: 0; }
button { display: flex; flex-direction: column; align-items: stretch; gap: 4px; min-width: 0; padding: 0; background: none; border: 0; color: var(--pensil); font-size: 12px; cursor: pointer; }
.plot { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: clamp(76px, 20vh, 160px); border-bottom: 1px solid var(--tinta); }
.angka { color: var(--tinta); font-family: var(--tulis); font-size: 14px; line-height: 1.2; }
.batang { width: calc(100% - 2px); max-width: 18px; background: var(--pulpen); border-radius: 4px 4px 0 0; }
.aktif .bulan { color: var(--tinta); font-weight: 700; }
</style>
