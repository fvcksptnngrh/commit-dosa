<script setup>
import { PERSONAS, totalRoast, languageRoast, messageRoast } from '../../shared/roasts.js'
import { drawShareCard } from '../utils/shareCard.js'

const props = defineProps({ stats: { type: Object, required: true } })
const emit = defineEmits(['close'])

const slides = computed(() => {
  const s = props.stats
  const top = s.languages[0]
  const message = s.topMessage?.text || ''
  const shortMessage = message.length > 60 ? `${message.slice(0, 59)}…` : message
  return [
    {
      kicker: `Sepanjang ${s.year}, @${s.username} membuat`,
      big: String(s.total),
      caption: `kontribusi, dalam ${s.activeDays} hari aktif`,
      chart: s.total > 0 ? 'months' : null,
      roast: totalRoast(s.total)
    },
    {
      kicker: 'Bahasa andalan',
      big: top?.name || '???',
      caption: top ? `dari repo publik yang kamu push sejak ${s.year}` : '',
      chart: top ? 'languages' : null,
      roast: languageRoast(top?.name)
    },
    {
      kicker: 'Pesan commit favorit',
      big: shortMessage ? `“${shortMessage}”` : '—',
      caption: `dari ${s.sampledCommits} commit publik terbaru di ${s.year}`,
      roast: messageRoast(s.topMessage, s.sampledCommits)
    },
    {
      kicker: 'Kamu adalah',
      big: PERSONAS[s.persona].name,
      caption: `Streak terpanjang: ${s.streak} hari`,
      roast: PERSONAS[s.persona].roast
    },
    { summary: true }
  ]
})

const index = ref(0)
const slide = computed(() => slides.value[index.value])
const go = step => { index.value = Math.min(Math.max(index.value + step, 0), slides.value.length - 1) }

function onKey (event) {
  if (event.key === 'ArrowRight') go(1)
  if (event.key === 'ArrowLeft') go(-1)
  if (event.key === 'Escape') emit('close')
}

const cardUrl = ref('')
onMounted(() => {
  window.addEventListener('keydown', onKey)
  cardUrl.value = drawShareCard(props.stats).toDataURL('image/png')
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="story" :class="`story--${index}`">
    <div class="progress">
      <span v-for="(_, i) in slides" :key="i" :class="{ done: i <= index }" />
    </div>
    <button class="close" aria-label="Tutup" @click="emit('close')">✕</button>

    <div :key="index" class="slide" aria-live="polite">
      <template v-if="slide.summary">
        <img v-if="cardUrl" :src="cardUrl" :alt="`Rangkuman: ${PERSONAS[stats.persona].name}, ${stats.total} kontribusi`" class="card">
        <a v-if="cardUrl" :href="cardUrl" :download="`commit-dosa-${stats.username}.png`" class="button">Unduh gambar</a>
      </template>
      <template v-else>
        <p class="kicker">{{ slide.kicker }}</p>
        <p class="big" :class="{ long: slide.big.length > 9 }">{{ slide.big }}</p>
        <p class="caption">{{ slide.caption }}</p>
        <MonthlyChart v-if="slide.chart === 'months'" :months="stats.months" :year="stats.year" />
        <LanguageBars v-if="slide.chart === 'languages'" :languages="stats.languages" />
        <p class="roast">{{ slide.roast }}</p>
      </template>
    </div>

    <nav>
      <button :disabled="index === 0" @click="go(-1)">← Kembali</button>
      <button :disabled="index === slides.length - 1" @click="go(1)">Lanjut →</button>
    </nav>
  </section>
</template>

<style scoped>
.story { position: fixed; inset: 0; display: flex; flex-direction: column; padding: 16px; background: var(--bg); color: #fff; }
.story--1 { background: #0b2a2a; }
.story--2 { background: #2b0d1c; }
.story--3 { background: #101a45; }
.progress { display: flex; gap: 6px; }
.progress span { flex: 1; height: 4px; border-radius: 4px; background: #ffffff33; }
.progress span.done { background: var(--accent); }
.close { align-self: flex-end; margin-top: 8px; background: none; border: 0; color: inherit; font-size: 22px; cursor: pointer; padding: 8px; }
.slide { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: safe center; overflow-y: auto; align-items: flex-start; gap: 14px; width: 100%; max-width: 480px; margin: 0 auto; animation: rise .45s ease-out; }
.slide p { margin: 0; overflow-wrap: anywhere; }
.kicker { font-size: 18px; color: var(--muted); }
.big { font-size: clamp(56px, 22vw, 120px); font-weight: 900; line-height: 1; color: var(--accent); }
.big.long { font-size: clamp(36px, 11vw, 60px); }
.caption { font-size: 16px; color: var(--muted); }
.roast { font-size: 24px; font-weight: 700; margin-top: 24px !important; }
.card { align-self: center; max-height: calc(100% - 70px); max-width: 100%; border-radius: 16px; border: 1px solid #ffffff22; }
.slide .button { align-self: center; }
nav { display: flex; justify-content: space-between; width: 100%; max-width: 480px; margin: 0 auto; }
nav button { background: none; border: 1px solid #ffffff44; color: inherit; border-radius: 999px; padding: 10px 18px; font: inherit; cursor: pointer; }
nav button:disabled { opacity: .3; cursor: default; }
@keyframes rise { from { opacity: 0; transform: translateY(24px); } }
@media (max-height: 640px) { .slide { gap: 8px; } .roast { font-size: 20px; margin-top: 8px !important; } .close { margin-top: 0; } }
@media (prefers-reduced-motion: reduce) { .slide { animation: none; } }
</style>
