<script setup>
import { PERSONAS, totalRoast, languageRoast, messageRoast } from '../../shared/roasts.js'
import { gradeList, verdict, KKM } from '../../shared/grades.js'
import { MIN_SAMPLE } from '../../shared/stats.js'
import { drawShareCard } from '../utils/shareCard.js'

const props = defineProps({ stats: { type: Object, required: true } })
const emit = defineEmits(['close'])

const PAGES = 5
const grades = computed(() => gradeList(props.stats))
const score = key => grades.value.find(g => g.key === key).score
const result = computed(() => verdict(grades.value))
const persona = computed(() => PERSONAS[props.stats.persona])
const language = computed(() => props.stats.languages[0]?.name)
const message = computed(() => {
  const text = props.stats.topMessage?.text || ''
  return text.length > 60 ? `${text.slice(0, 59)}…` : text
})

const page = ref(0)
const go = step => { page.value = Math.min(Math.max(page.value + step, 0), PAGES - 1) }

function onKey (event) {
  if (event.key === 'ArrowRight') go(1)
  if (event.key === 'ArrowLeft') go(-1)
  if (event.key === 'Escape') emit('close')
}

const cardUrl = ref('')
onMounted(async () => {
  window.addEventListener('keydown', onKey)
  cardUrl.value = (await drawShareCard(props.stats)).toDataURL('image/png')
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="rapor">
    <header>
      <ol class="halaman" :aria-label="`Halaman ${page + 1} dari ${PAGES}`">
        <li v-for="i in PAGES" :key="i" :class="{ terbaca: i - 1 <= page }" />
      </ol>
      <button type="button" class="di-sampul" @click="emit('close')">Tutup</button>
    </header>

    <article :key="page" class="lembar" aria-live="polite">
      <dl class="identitas">
        <div><dt>Nama</dt><dd>@{{ stats.username }}</dd></div>
        <div><dt>Tahun</dt><dd>{{ stats.year }}</dd></div>
      </dl>

      <template v-if="page === 0">
        <div class="mapel"><h2>Kerajinan</h2><GradeMark :score="score('kerajinan')" /></div>
        <p>Kamu mencatat <strong>{{ stats.total }} kontribusi</strong> di {{ stats.activeDays }} hari yang berbeda.</p>
        <MonthlyChart v-if="stats.total" :months="stats.months" :year="stats.year" />
        <div class="catatan"><h3>Catatan wali kelas</h3><p>{{ totalRoast(stats.total) }}</p></div>
      </template>

      <template v-else-if="page === 1">
        <div class="mapel"><h2>Muatan lokal</h2></div>
        <p v-if="language">Bahasa pemrograman yang paling sering kamu bawa: <strong>{{ language }}</strong>.</p>
        <p v-else>Tidak ada repo publik yang kamu push di {{ stats.year }}.</p>
        <LanguageBars v-if="language" :languages="stats.languages" />
        <div class="catatan"><h3>Catatan wali kelas</h3><p>{{ languageRoast(language) }}</p></div>
      </template>

      <template v-else-if="page === 2">
        <div class="mapel"><h2>Kerapian</h2><GradeMark :score="score('kerapian')" /></div>
        <p>Pesan commit yang paling sering kamu tulis:</p>
        <p class="kutipan">{{ message || '(tidak ada)' }}</p>
        <p class="kecil">Dari {{ stats.sampledCommits }} commit publik terbaru.</p>
        <div class="catatan"><h3>Catatan wali kelas</h3><p>{{ messageRoast(stats.topMessage, stats.sampledCommits) }}</p></div>
      </template>

      <template v-else-if="page === 3">
        <div class="mapel"><h2>Kedisiplinan</h2><GradeMark :score="score('kedisiplinan')" /></div>
        <p>Aktif {{ stats.activeDays }} hari, paling lama {{ stats.streak }} hari berturut-turut.</p>
        <div class="mapel"><h2>Jam tidur</h2><GradeMark :score="score('tidur')" /></div>
        <p v-if="stats.sampledCommits >= MIN_SAMPLE">{{ Math.round(stats.nightShare * 100) }}% commit kamu dikirim antara jam 10 malam dan jam 5 pagi.</p>
        <p v-else>Commit publiknya terlalu sedikit untuk dinilai.</p>
        <div class="catatan"><h3>Predikat: {{ persona.name }}</h3><p>{{ persona.roast }}</p></div>
      </template>

      <template v-else>
        <h2>Hasil akhir</h2>
        <table>
          <thead><tr><th scope="col">Mata pelajaran</th><th scope="col">Nilai</th></tr></thead>
          <tbody>
            <tr v-for="grade in grades" :key="grade.key">
              <th scope="row">{{ grade.name }}</th>
              <td :class="{ merah: grade.score !== null && grade.score < KKM }">{{ grade.score ?? '–' }}</td>
            </tr>
            <tr><th scope="row">Muatan lokal</th><td>{{ language || '–' }}</td></tr>
            <tr><th scope="row">Predikat</th><td>{{ persona.name }}</td></tr>
          </tbody>
        </table>
        <p class="kecil">Nilai merah berarti di bawah KKM {{ KKM }}.</p>
        <div class="catatan akhir"><h3>Catatan wali kelas</h3><p>{{ result.note }}</p></div>
        <p class="stempel">{{ result.stamp }}</p>
      </template>
    </article>

    <nav aria-label="Ganti halaman">
      <button type="button" class="di-sampul" :disabled="page === 0" @click="go(-1)">Kembali</button>
      <a v-if="page === PAGES - 1 && cardUrl" class="tombol simpan" :href="cardUrl" :download="`rapor-${stats.username}-${stats.year}.png`">Simpan gambar</a>
      <button v-else type="button" class="di-sampul" :disabled="page === PAGES - 1" @click="go(1)">Lanjut</button>
    </nav>
  </section>
</template>

<style scoped>
.rapor { position: fixed; inset: 0; display: flex; flex-direction: column; gap: 12px; max-width: 460px; margin: 0 auto; padding: 12px; }
header { display: flex; align-items: center; gap: 12px; }
.halaman { flex: 1; display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
.halaman li { flex: 1; height: 3px; background: var(--di-sampul); opacity: .28; }
.halaman li.terbaca { opacity: 1; }
nav { display: flex; justify-content: space-between; }

.lembar { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 16px 20px; background: var(--kertas); color: var(--tinta); border-radius: 3px; }
.lembar p, .lembar h2, .lembar h3, dl, dd { margin: 0; overflow-wrap: anywhere; }
.identitas { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 8px; border-bottom: 3px double var(--tinta); }
.identitas div { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.identitas div:first-child { flex: 1; }
.identitas dd { font-family: var(--tulis); color: var(--pulpen); font-size: 20px; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mapel { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 60px; border-bottom: 1px solid var(--garis); }
h2 { font-size: 28px; line-height: 1.1; }
.kutipan { padding: 4px 0; border-bottom: 2px dotted var(--pensil); color: var(--pulpen); font-family: var(--tulis); font-size: 40px; line-height: 1.3; }
.kecil { color: var(--pensil); font-size: 15px; }
.catatan { margin-top: auto; padding-top: 8px; border-top: 1px solid var(--garis); }
.catatan.akhir { margin-top: 0; }
.catatan h3 { font-size: 16px; }
.catatan p { margin-top: 2px; color: var(--merah); font-family: var(--tulis); font-size: 21px; line-height: 1.4; }

table { width: 100%; border-collapse: collapse; }
th, td { padding: 3px 0; border-bottom: 1px solid var(--garis); text-align: left; vertical-align: baseline; }
thead th { font-size: 15px; border-bottom-color: var(--tinta); }
tbody th { font-weight: 400; }
td, thead th:last-child { text-align: right; }
td { color: var(--pulpen); font-family: var(--tulis); font-size: 20px; font-variant-numeric: tabular-nums; }
td.merah { color: var(--merah); font-weight: 700; }

.lembar .stempel { align-self: flex-end; flex-shrink: 0; margin: 12px 8px 16px 0; padding: 4px 12px; border: 3px solid var(--stempel); outline: 1px solid var(--stempel); outline-offset: 3px; color: var(--stempel); font-size: 24px; font-weight: 700; text-transform: uppercase; transform: rotate(-9deg); animation: cap 240ms var(--ease-out) 200ms both; }
.simpan { padding-block: 8px; background: var(--kertas); color: var(--tinta); }
@keyframes cap { from { opacity: 0; transform: scale(1.5) rotate(-9deg); } }
@keyframes muncul { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .lembar .stempel { animation-name: muncul; } }
@media (max-height: 640px) {
  .lembar { gap: 6px; padding: 10px 14px; font-size: 15px; }
  .identitas { padding-bottom: 4px; }
  .identitas dd { font-size: 16px; }
  .mapel { min-height: 0; }
  h2 { font-size: 20px; }
  .catatan { padding-top: 4px; }
  .catatan h3 { font-size: 14px; }
  .catatan p { font-size: 16px; }
  .kutipan { font-size: 24px; }
  th, td { padding: 0; }
  thead th { font-size: 13px; }
  td { font-size: 16px; }
  table + .kecil { display: none; }
  .lembar .stempel { margin-block: 12px 16px; font-size: 18px; }
}
</style>
