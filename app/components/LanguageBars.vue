<script setup>
defineProps({ languages: { type: Array, required: true } })
</script>

<template>
  <ul>
    <li v-for="language in languages" :key="language.name" :title="`${language.count} repo`">
      <span class="name">{{ language.name }}</span>
      <span class="track">
        <span class="bar" :style="{ width: `calc((100% - 48px) * ${language.percent / 100})` }" />
        <span class="percent">{{ language.percent }}%</span>
      </span>
    </li>
  </ul>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; width: 100%; display: flex; flex-direction: column; gap: 10px; }
li { display: grid; grid-template-columns: 120px 1fr; align-items: center; gap: 8px; font-size: 14px; }
.name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.track { display: flex; align-items: center; gap: 8px; border-left: 1px solid #ffffff33; }
.bar { height: 16px; background: var(--chart); border-radius: 0 4px 4px 0; }
.percent { color: var(--muted); }
</style>
