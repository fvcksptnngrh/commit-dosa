export const PERSONAS = {
  ghost: { name: 'Penunggu Repo Kosong', roast: 'Profil GitHub kamu lebih sepi dari grup kelas pas ditanya siapa mau presentasi.' },
  owl: { name: 'Si Kalong', roast: 'Commit tengah malam. Bug-nya juga lahir di jam yang sama.' },
  minimalist: { name: 'Pujangga Satu Kata', roast: 'Pesan commit kamu irit sekali. Diri kamu enam bulan lagi tidak akan berterima kasih.' },
  machine: { name: 'Mesin Streak', roast: 'Sebulan lebih tanpa putus. Matahari di luar menitip salam.' },
  factory: { name: 'Pabrik Commit', roast: 'Seribu lebih kontribusi. Sebagian bahkan mungkin jalan di production.' },
  normal: { name: 'Developer Waras', roast: 'Tidak rajin-rajin amat, tidak hilang juga. Susah di-roast, dan itu menyebalkan.' }
}

export function totalRoast (total) {
  if (total === 0) return 'Nol. Setahun penuh. Laptopnya aman, kan?'
  if (total < 50) return 'Tanaman hias tumbuh lebih aktif.'
  if (total < 300) return 'Lumayan. Cukup untuk dibilang "aktif" di CV, kalau yang baca tidak mengecek.'
  if (total < 1000) return 'Rajin juga. Sekarang pertanyaannya: berapa yang cuma benerin commit sebelumnya?'
  return 'Sebanyak ini. Kamu baik-baik saja?'
}

export function languageRoast (language) {
  const roasts = {
    JavaScript: 'JavaScript. Tempat di mana []\u00a0+\u00a0{} dianggap wajar.',
    TypeScript: 'TypeScript. Separuh waktunya ngoding, separuhnya membujuk compiler.',
    Python: 'Python. Satu spasi salah, satu malam hilang.',
    Java: 'Java. AbstractRoastFactoryBean sedang disiapkan.',
    PHP: 'PHP. Berani, jujur, dan masih dibayar.',
    Vue: 'Vue. Kamu pasti sudah menjelaskan ke orang bahwa ini beda dari React.',
    HTML: 'HTML paling banyak. Kita tidak akan bahas apakah itu bahasa pemrograman.',
    'C++': 'C++. Segmentation fault adalah teman lama.'
  }
  if (!language) return 'Tidak ada bahasa yang terdeteksi. Misterius, atau kosong.'
  return roasts[language] || `${language}. Pilihan yang berkelas, atau sekadar tugas kuliah.`
}

export function messageRoast (top, sampled) {
  if (!top && sampled > 0) return 'Isinya merge semua. Spesialis menggabungkan kerjaan.'
  if (!top) return 'Tidak ada pesan commit publik. Tidak ada bukti, tidak ada dosa.'
  if (top.count === 1) return 'Semua pesan commit kamu unik. Mencurigakan rajinnya.'
  return `Ditulis ${top.count} kali. Apa sebenarnya yang terjadi? Tidak ada yang tahu.`
}
