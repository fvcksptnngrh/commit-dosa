export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: [
    '@fontsource/tinos/400.css',
    '@fontsource/tinos/700.css',
    '@fontsource/kalam/400.css',
    '@fontsource/kalam/700.css'
  ],
  runtimeConfig: {
    // diisi lewat env NUXT_GITHUB_TOKEN, hanya ada di server
    githubToken: '',
    // NUXT_CLIENT_IP_HEADER: header IP asli dari platform hosting (lihat README)
    clientIpHeader: ''
  },
  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      title: 'Commit Dosa, rapor tahunan GitHub kamu',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Ambil rapor setahun GitHub kamu, lengkap dengan catatan wali kelas.' },
        { name: 'theme-color', content: '#1c5a43' }
      ]
    }
  }
})
