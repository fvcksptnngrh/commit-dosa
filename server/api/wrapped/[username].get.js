import { buildStats, wrappedYear } from '../../../shared/stats.js'
import { fetchActivity, GitHubError } from '../../utils/github.js'

const USERNAME = /^[a-z\d][a-z\d-]{0,38}$/i
const LIMIT = 10
const WINDOW_MS = 60_000
const hits = new Map()

// Header dari klien bisa dipalsukan, jadi yang dipercaya hanya alamat koneksi,
// kecuali header milik platform hosting diisi lewat NUXT_CLIENT_IP_HEADER.
function clientIp (event, header) {
  const ip = header ? getRequestHeader(event, header) : getRequestIP(event)
  return (ip || 'unknown').slice(0, 64)
}

// Cukup untuk v1. Hitungannya per instance server, bukan global.
function rateLimited (ip) {
  const now = Date.now()
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (now - times[times.length - 1] >= WINDOW_MS) hits.delete(key)
    }
  }
  const recent = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS)
  const limited = recent.length >= LIMIT
  if (!limited) recent.push(now)
  hits.set(ip, recent)
  return limited
}

const loadStats = defineCachedFunction(
  async (username, year, token) => buildStats(await fetchActivity(username, year, token)),
  { name: 'wrapped', maxAge: 60 * 60, swr: false, getKey: (username, year) => `${username}-${year}` }
)

export default defineEventHandler(async (event) => {
  const username = (getRouterParam(event, 'username') || '').toLowerCase()
  if (!USERNAME.test(username)) {
    throw createError({ statusCode: 400, message: 'Username GitHub tidak valid.' })
  }
  const { githubToken, clientIpHeader } = useRuntimeConfig(event)
  if (rateLimited(clientIp(event, clientIpHeader))) {
    throw createError({ statusCode: 429, message: 'Pelan-pelan. Coba lagi semenit lagi.' })
  }
  if (!githubToken) {
    throw createError({ statusCode: 503, message: 'Server belum diberi token GitHub. Coba mode demo dulu.' })
  }

  try {
    return await loadStats(username, wrappedYear(), githubToken)
  } catch (error) {
    if (error instanceof GitHubError) {
      throw createError({ statusCode: error.status, message: error.message })
    }
    console.error(error)
    throw createError({ statusCode: 502, message: 'Gagal mengambil data. Coba lagi nanti.' })
  }
})
