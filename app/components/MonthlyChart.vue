<script setup>
const props = defineProps({
  months: { type: Array, required: true },
  year: { type: Number, required: true }
})

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const BAR_MAX = 80

const max = computed(() => Math.max(...props.months, 1))
const hovered = ref(null)
// tanpa interaksi, yang diberi label adalah bulan paling ramai
const active = computed(() => hovered.value ?? props.months.indexOf(max.value))
const height = count => count ? `${Math.max(2, Math.round((count / max.value) * BAR_MAX))}px` : '0'
const leave = event => { if (event.pointerType === 'mouse') hovered.value = null }
</script>

<template>
  <div class="monthly" role="group" :aria-label="`Kontribusi per bulan, ${year}`" @pointerleave="leave">
    <button
      v-for="(count, i) in months"
      :key="i"
      type="button"
      :class="{ active: i === active }"
      :aria-label="`${NAMES[i]}: ${count} kontribusi`"
      @pointerenter="hovered = i"
      @click="hovered = i"
      @focus="hovered = i"
      @blur="hovered = null"
    >
      <span class="plot">
        <span v-if="i === active" class="value">{{ count }}</span>
        <span class="bar" :style="{ height: height(count) }" />
      </span>
      <span class="month">{{ NAMES[i] }}</span>
    </button>
  </div>
</template>

<style scoped>
.monthly { display: grid; grid-template-columns: repeat(12, 1fr); width: 100%; flex-shrink: 0; }
button { display: flex; flex-direction: column; align-items: stretch; gap: 6px; min-width: 0; padding: 0; background: none; border: 0; color: var(--muted); font: inherit; font-size: 11px; cursor: pointer; }
.plot { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100px; border-bottom: 1px solid #ffffff33; }
.value { color: #fff; font-size: 12px; font-weight: 700; margin-bottom: 4px; }
.bar { width: calc(100% - 2px); max-width: 20px; background: var(--chart); border-radius: 4px 4px 0 0; }
.active .bar { filter: brightness(1.2); }
.active .month { color: #fff; font-weight: 700; }
</style>
