<script setup>
defineProps({ languages: { type: Array, required: true } })
</script>

<template>
  <ul>
    <li v-for="language in languages" :key="language.name" :title="`${language.count} repo`">
      <span class="nama">{{ language.name }}</span>
      <span class="jalur">
        <span class="batang" :style="{ width: `calc((100% - 48px) * ${language.percent / 100})` }" />
        <span class="persen">{{ language.percent }}%</span>
      </span>
    </li>
  </ul>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; width: 100%; display: flex; flex-direction: column; gap: 12px; }
li { display: grid; grid-template-columns: 120px minmax(0, 1fr); align-items: center; gap: 8px; font-size: 15px; }
.nama { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jalur { display: flex; align-items: center; gap: 8px; border-left: 1px solid var(--tinta); }
.batang { height: 16px; background: var(--pulpen); border-radius: 0 4px 4px 0; }
.persen { color: var(--pensil); font-variant-numeric: tabular-nums; }
</style>
