/* =========================================================
   DATA KONTEN — Planner Umrah Mandiri
   Semua konten (tugas, barang bawaan, manasik, doa) ada di sini
   supaya mudah diperbarui tanpa menyentuh logika aplikasi.
   Fungsi menerima `c` (ringkasan rombongan) dan/atau `p` (satu orang).
   ========================================================= */

const AGE = {
  group(usia) {
    usia = Number(usia);
    if (usia < 2) return 'bayi';
    if (usia < 5) return 'balita';
    if (usia < 12) return 'anak';
    return 'remaja';
  },
  label: {
    bayi: 'Bayi (0–1 th)',
    balita: 'Balita (2–4 th)',
    anak: 'Anak (5–11 th)',
    remaja: 'Remaja (12–17 th)',
  },
};

/* ---------- Rekomendasi AliZulfa ---------- */
const REKOMENDASI = {
  visa: {
    title: 'Pengurusan visa',
    icon: '🛂',
    desc: 'Rekomendasi kami untuk bantuan pengurusan visa:',
    links: [
      { label: '@badalinbybazanyc', url: 'https://www.instagram.com/badalinbybazanyc/' },
      { label: '@nurulyca', url: 'https://www.instagram.com/nurulyca/' },
      { label: '@bayuaslama_', url: 'https://www.instagram.com/bayuaslama_/' },
    ],
  },
  transport: {
    title: 'Transport lokal di Saudi',
    icon: '🚐',
    desc: 'Rekomendasi kami untuk transport selama di Saudi (bandara, antarkota, ziarah):',
    links: [
      { label: 'HijazWay Transportation', url: 'https://hijazway.com/' },
    ],
  },
};

/* ---------- Tahapan waktu (H-minus hari keberangkatan) ---------- */
const PHASES = [
  { h: 120, label: '±4 bulan sebelum berangkat', short: 'H-120' },
  { h: 90, label: '±3 bulan sebelum berangkat', short: 'H-90' },
  { h: 60, label: '±2 bulan sebelum berangkat', short: 'H-60' },
  { h: 30, label: '±1 bulan sebelum berangkat', short: 'H-30' },
  { h: 14, label: '2 minggu sebelum berangkat', short: 'H-14' },
  { h: 7, label: 'Seminggu sebelum berangkat', short: 'H-7' },
  { h: 1, label: 'Sehari sebelum berangkat', short: 'H-1' },
];

/* ---------- Daftar tugas persiapan ----------
   per: 'all' | 'adults' | 'kids' | 'lansia'  → tugas dibuat untuk tiap orang
   when(c): tampilkan hanya jika kondisi terpenuhi                         */
const TASKS = [
  // H-120
  {
    id: 'regulasi', h: 120, cat: 'Regulasi',
    title: 'Cek regulasi umrah mandiri terbaru',
    detail: 'Aturan dari pemerintah RI (Kementerian Haji dan Umrah) dan Arab Saudi (platform Nusuk) bisa berubah: jenis visa, syarat pendaftaran, vaksin. Pastikan semuanya sebelum membeli tiket.',
  },
  {
    id: 'anggaran', h: 120, cat: 'Perencanaan',
    title: 'Tentukan tanggal & anggaran',
    detail: (c) =>
      `Rombongan ${c.total} orang. ` +
      (c.kids || c.lansia
        ? 'Karena membawa ' + [c.kids ? 'anak' : '', c.lansia ? 'lansia' : ''].filter(Boolean).join(' & ') +
          ', sebaiknya hindari musim sangat ramai (Ramadan, libur panjang). '
        : '') +
      'Harga tiket & hotel juga jauh lebih mahal di musim ramai.',
  },
  {
    id: 'paspor', h: 120, per: 'all', cat: 'Dokumen',
    title: (p) => `Paspor — ${p.label}`,
    detail: (p) =>
      p.isKid
        ? 'Paspor anak: siapkan KK, akta kelahiran, KTP & paspor kedua orang tua, buku nikah orang tua. Anak harus hadir untuk foto. Ajukan lewat aplikasi M-Paspor.'
        : 'Masa berlaku minimal 6 bulan dari tanggal berangkat. Jika belum punya / hampir habis, ajukan lewat aplikasi M-Paspor (KTP, KK, akta lahir/ijazah/buku nikah).',
  },

  // H-90
  {
    id: 'tiket', h: 90, cat: 'Tiket',
    title: 'Booking tiket pesawat',
    detail: (c) => {
      const parts = [`Untuk ${c.adults} dewasa`];
      if (c.kids - c.bayi > 0) parts.push(`${c.kids - c.bayi} anak (tarif anak, usia 2–11 / dewasa 12+)`);
      if (c.bayi) parts.push(`${c.bayi} bayi (tiket infant, dipangku)`);
      let t = parts.join(', ') + '. Nama di tiket harus sama persis dengan paspor. ';
      if (c.bayi) t += 'Minta bassinet (ranjang bayi) ke maskapai sejak awal. ';
      if (c.lansia) t += 'Sekalian minta layanan kursi roda bandara (biasanya gratis). ';
      t += c.rute === 'madinah' ? 'Rute: mendarat di Madinah dulu.' : 'Rute: mendarat di Jeddah, langsung ke Makkah.';
      return t;
    },
  },
  {
    id: 'hotel', h: 90, cat: 'Hotel',
    title: 'Booking hotel Makkah & Madinah',
    detail: (c) =>
      `Perkiraan ${c.kamar} kamar (asumsi maks. 4 orang/kamar, bayi tidak dihitung). ` +
      'Pilih hotel sedekat mungkin dengan Masjidil Haram / Masjid Nabawi' +
      (c.kids || c.lansia ? ' (sangat penting supaya mudah kembali istirahat)' : '') +
      '. ' + (c.kids ? 'Tanyakan kebijakan anak & extra bed. ' : '') +
      (c.lansia ? 'Minta kamar di lantai rendah / dekat lift.' : ''),
  },

  // H-60
  {
    id: 'asuransi', h: 60, cat: 'Dokumen',
    title: 'Asuransi perjalanan',
    detail: (c) =>
      'Pastikan menanggung biaya medis & evakuasi di Arab Saudi.' +
      (c.lansia ? ' Cek batas usia & kondisi pra-existing untuk jamaah lansia.' : ''),
  },
  {
    id: 'vaksin', h: 60, per: 'all', cat: 'Kesehatan',
    title: (p) => `Vaksin meningitis + ICV — ${p.label}`,
    detail: (p) =>
      'Vaksin meningitis (ACYW) diwajibkan Arab Saudi bagi jamaah umrah, paling lambat 10 hari sebelum tiba. ' +
      'Dapatkan International Certificate of Vaccination (ICV) di Balai Kekarantinaan Kesehatan / klinik resmi. Cek juga syarat vaksin lain yang berlaku saat itu.' +
      (p.isKid ? ' Untuk anak/bayi, konsultasikan jenis & dosis dengan dokter anak.' : ''),
  },
  {
    id: 'mcu', h: 60, per: 'lansia', cat: 'Lansia',
    title: (p) => `Medical check-up — ${p.label}`,
    detail: 'Minta surat keterangan sehat & daftar obat/resep dalam bahasa Inggris. Bawa obat rutin untuk seluruh perjalanan + cadangan.',
  },
  {
    id: 'dokterAnak', h: 60, cat: 'Anak', when: (c) => c.bayi + c.balita > 0,
    title: 'Konsultasi dokter anak',
    detail: 'Tanyakan imunisasi yang perlu dilengkapi, obat yang aman dibawa (demam, diare, alergi), serta tips menghadapi cuaca panas & AC yang dingin.',
  },

  // H-30
  {
    id: 'visa', h: 30, per: 'all', cat: 'Visa', rekom: 'visa',
    title: (p) => `Visa — ${p.label}`,
    detail: 'Ajukan visa umrah (via Nusuk / penyedia resmi) atau e-visa turis yang mengizinkan umrah, sesuai ketentuan terbaru. Siapkan scan paspor, pas foto latar putih, tiket & bukti hotel.',
  },
  {
    id: 'manasik', h: 30, cat: 'Ibadah',
    title: 'Belajar manasik umrah',
    detail: (c) =>
      "Pelajari urutan ihram → tawaf → sa'i → tahallul di tab Manasik. " +
      (c.anak + c.remaja ? 'Ajak anak ikut belajar lewat cerita & simulasi sederhana di rumah.' : ''),
  },
  {
    id: 'transport', h: 30, cat: 'Transport', rekom: 'transport',
    title: 'Rencanakan transport di Saudi',
    detail: (c) =>
      c.rute === 'madinah'
        ? 'Madinah → Makkah: Kereta Haramain (pesan online) atau mobil/bus. Jika naik mobil, singgah di Bir Ali (miqat Dzulhulaifah) untuk ihram; jika naik kereta, kenakan ihram sebelum berangkat dan niat sebelum kereta melewati miqat. Makkah → Jeddah (pulang): kereta / taksi.'
        : 'Bandara Jeddah → Makkah: Kereta Haramain (ada stasiun di bandara) atau taksi/aplikasi (Uber, Careem). Makkah → Madinah: Kereta Haramain.',
  },

  // H-14
  {
    id: 'nusuk', h: 14, cat: 'Ibadah',
    title: 'Install & daftar aplikasi Nusuk',
    detail: 'Dipakai untuk izin (permit) Raudhah di Masjid Nabawi dan layanan jamaah lainnya. Daftarkan setiap anggota rombongan setelah visa terbit.',
  },
  {
    id: 'riyal', h: 14, cat: 'Keuangan',
    title: 'Siapkan Riyal & kartu',
    detail: 'Tukar sebagian ke Riyal (SAR) untuk keperluan kecil; sisanya pakai kartu debit/kredit yang bisa dipakai di luar negeri (aktifkan transaksi luar negeri).',
  },
  {
    id: 'internet', h: 14, cat: 'Persiapan',
    title: 'Paket internet / eSIM',
    detail: 'Roaming paket umrah dari operator, eSIM, atau beli SIM lokal di bandara. Penting untuk peta, transportasi online, dan komunikasi saat terpisah.',
  },
  {
    id: 'kursiRoda', h: 14, cat: 'Lansia', when: (c) => c.lansia > 0,
    title: 'Rencanakan kursi roda',
    detail: 'Konfirmasi layanan kursi roda di maskapai. Di Masjidil Haram tersedia sewa kursi roda & skuter listrik; atau bawa kursi roda lipat sendiri.',
  },
  {
    id: 'identitasAnak', h: 14, cat: 'Anak', when: (c) => c.kids > 0,
    title: 'Buat gelang/kartu identitas anak',
    detail: 'Tulis nama anak, nomor HP orang tua (dengan +62), dan nama hotel. Pakaikan setiap keluar hotel — Masjidil Haram sangat ramai.',
  },

  // H-7
  {
    id: 'packing', h: 7, cat: 'Persiapan',
    title: 'Packing barang bawaan',
    detail: 'Pakai daftar di tab Barang — jumlahnya sudah disesuaikan dengan rombongan Anda.',
  },
  {
    id: 'salinan', h: 7, cat: 'Dokumen',
    title: 'Simpan salinan dokumen',
    detail: 'Fotokopi paspor, visa, ICV, tiket & bukti hotel. Simpan juga versi digital di HP dan cloud/email. Pisahkan dari dokumen asli.',
  },
  {
    id: 'konfirmasi', h: 7, cat: 'Hotel',
    title: 'Konfirmasi hotel & transport',
    detail: 'Hubungi hotel untuk konfirmasi reservasi & jam check-in. Simpan alamat hotel dalam bahasa Arab untuk ditunjukkan ke sopir.',
  },
  {
    id: 'titikKumpul', h: 7, cat: 'Anak', when: (c) => c.anak + c.remaja > 0,
    title: 'Sepakati titik kumpul dengan anak',
    detail: 'Jelaskan yang harus dilakukan jika terpisah: diam di tempat, atau datangi petugas (askar) dan tunjukkan gelang identitas. Pilih titik kumpul yang mudah dikenali (misalnya nomor pintu masjid).',
  },

  // H-1
  {
    id: 'cekDokumen', h: 1, cat: 'Dokumen',
    title: 'Cek ulang dokumen semua anggota',
    detail: 'Paspor, visa, ICV, tiket, bukti hotel — taruh di tas selempang yang mudah dijangkau.',
  },
  {
    id: 'ihramKabin', h: 1, cat: 'Ibadah',
    title: 'Atur kain ihram',
    detail: (c) =>
      c.rute === 'madinah'
        ? 'Karena ke Madinah dulu, ihram baru dikenakan saat menuju Makkah (miqat Bir Ali / Dzulhulaifah). Kain ihram boleh di koper.'
        : 'Karena langsung ke Makkah, ihram dikenakan dan niat dilakukan di pesawat sebelum melewati miqat (biasanya diumumkan awak kabin). Simpan kain ihram di TAS KABIN.',
  },
];

/* ---------- Barang bawaan ----------
   qty(c) → angka atau teks; when(c) → tampilkan jika benar */
const PACKING = [
  {
    cat: 'Dokumen & Uang', icon: '📄',
    items: [
      { id: 'paspor', name: 'Paspor', qty: (c) => c.total },
      { id: 'icv', name: 'Kartu vaksin (ICV)', qty: (c) => c.total },
      { id: 'salinan', name: 'Fotokopi paspor, visa & ICV', qty: (c) => `${c.total} set` },
      { id: 'tasPaspor', name: 'Tas selempang kecil (dokumen & HP)', qty: (c) => c.adults },
      { id: 'uang', name: 'Riyal tunai & kartu debit/kredit' },
    ],
  },
  {
    cat: 'Perlengkapan Ibadah', icon: '🕌',
    items: [
      { id: 'ihram', name: 'Kain ihram dewasa', qty: (c) => `${c.pria * 2} set`, note: '2 set per orang', when: (c) => c.pria },
      { id: 'sabukIhram', name: 'Sabuk ihram', qty: (c) => c.pria, when: (c) => c.pria },
      { id: 'ihramAnak', name: 'Kain ihram anak', qty: (c) => `${c.boys * 2} set`, note: 'Ukuran anak, 2 set per anak laki-laki', when: (c) => c.boys },
      { id: 'mukena', name: 'Mukena', qty: (c) => `${c.wanita * 2} set`, note: '2 set per orang', when: (c) => c.wanita },
      { id: 'mukenaAnak', name: 'Mukena anak', qty: (c) => `${c.girls * 2} set`, when: (c) => c.girls },
      { id: 'kaosKaki', name: 'Kaos kaki', qty: (c) => `${c.wanita * 3} pasang`, when: (c) => c.wanita },
      { id: 'sajadah', name: 'Sajadah lipat tipis', qty: (c) => c.adults },
      { id: 'sandal', name: 'Sandal nyaman + kantong sandal', qty: (c) => c.total },
      { id: 'sabun', name: 'Sabun, sampo & deodoran TANPA pewangi', note: 'Dipakai selama berihram' },
    ],
  },
  {
    cat: 'Pakaian', icon: '👕',
    items: [
      { id: 'baju', name: 'Baju ganti', qty: (c) => `${Math.ceil(c.days / 2)} stel/orang`, note: 'Bisa laundry di hotel' },
      { id: 'jaket', name: 'Jaket/cardigan tipis', qty: (c) => c.total, note: 'AC masjid & hotel cukup dingin' },
      { id: 'topi', name: 'Topi / payung lipat', qty: (c) => c.total },
    ],
  },
  {
    cat: 'Kesehatan', icon: '💊',
    items: [
      { id: 'masker', name: 'Masker', qty: (c) => `${c.total * c.days} pcs` },
      { id: 'p3k', name: 'Obat P3K (demam, diare, flu, oralit, plester)' },
      { id: 'obatPribadi', name: 'Obat pribadi / rutin + resep' },
      { id: 'sunblock', name: 'Sunblock & lip balm' },
      { id: 'botol', name: 'Botol minum / semprotan air', qty: (c) => c.total },
      { id: 'vitamin', name: 'Vitamin' },
    ],
  },
  {
    cat: 'Elektronik', icon: '🔌',
    items: [
      { id: 'charger', name: 'Charger & kabel HP' },
      { id: 'powerbank', name: 'Power bank', qty: (c) => c.adults, note: 'Wajib di tas kabin, bukan bagasi' },
      { id: 'colokan', name: 'Colokan universal', note: 'Di Saudi umumnya tipe G (3 kaki kotak)' },
    ],
  },
  {
    cat: 'Semua Anak', icon: '🧒', when: (c) => c.kids,
    items: [
      { id: 'gelang', name: 'Gelang/kartu identitas anak', qty: (c) => c.kids, note: 'Nama, HP orang tua (+62), nama hotel' },
      { id: 'obatAnak', name: 'Obat anak (penurun demam, oralit, alergi)' },
      { id: 'snack', name: 'Snack & botol minum anak' },
      { id: 'bajuAnak', name: 'Baju ganti ekstra anak', qty: (c) => `${Math.ceil(c.days / 2) + 2} stel/anak` },
    ],
  },
  {
    cat: 'Bayi (0–1 th)', icon: '👶', when: (c) => c.bayi,
    items: [
      { id: 'popokBayi', name: 'Popok', qty: (c) => `±${c.bayi * c.days * 6} pcs`, note: '±6/hari; bisa beli tambahan di sana' },
      { id: 'tisu', name: 'Tisu basah & kering' },
      { id: 'susu', name: 'Susu / formula & botol susu' },
      { id: 'termos', name: 'Termos air panas kecil' },
      { id: 'gendonganBayi', name: 'Gendongan bayi ergonomis', qty: (c) => c.bayi },
      { id: 'selimut', name: 'Selimut tipis', qty: (c) => c.bayi, note: 'Untuk AC dingin di pesawat & masjid' },
      { id: 'termometer', name: 'Termometer' },
      { id: 'mpasi', name: 'MPASI instan / makanan bayi (jika sudah MPASI)' },
    ],
  },
  {
    cat: 'Balita (2–4 th)', icon: '🧸', when: (c) => c.balita,
    items: [
      { id: 'hipseat', name: 'Gendongan / hipseat', qty: (c) => c.balita, note: 'Lebih praktis dari stroller di area tawaf yang padat' },
      { id: 'stroller', name: 'Stroller lipat ringan (opsional)' },
      { id: 'popokBalita', name: 'Popok / pospak', qty: (c) => `±${c.balita * c.days * 4} pcs` },
      { id: 'mainan', name: 'Mainan kecil / buku cerita' },
    ],
  },
  {
    cat: 'Lansia', icon: '🧓', when: (c) => c.lansia,
    items: [
      { id: 'kursiRoda', name: 'Kursi roda lipat (opsional, bisa sewa di sana)' },
      { id: 'kotakObat', name: 'Kotak obat harian + resep (bahasa Inggris)', qty: (c) => c.lansia },
      { id: 'tongkat', name: 'Tongkat / alat bantu jalan (jika perlu)' },
      { id: 'kursiLipat', name: 'Kursi lipat kecil (opsional)' },
    ],
  },
];

/* ---------- Tips khusus rombongan (Beranda) ---------- */
function buildTips(c) {
  const t = [];
  if (c.bayi) t.push(['👶', 'Bayi', 'Pesan tiket infant & bassinet. Bawa gendongan dan selimut tipis — AC pesawat & masjid dingin.']);
  if (c.balita) t.push(['🧸', 'Balita', 'Gendongan/hipseat lebih praktis daripada stroller di area tawaf yang padat.']);
  if (c.kids) t.push(['🧒', 'Anak', 'Pakaikan gelang identitas, sepakati titik kumpul, pilih waktu tawaf yang lebih lengang, dan hotel dekat masjid.']);
  if (c.lansia) t.push(['🧓', 'Lansia', 'Siapkan kursi roda (maskapai & di Haram), obat rutin + resep, dan jadwal yang tidak terlalu padat.']);
  if (c.wanita) t.push(['🧕', 'Jamaah wanita', 'Jamaah yang sedang haid menunda tawaf hingga suci — pertimbangkan dalam jadwal & konsultasi dokter bila perlu.']);
  t.push(c.rute === 'madinah'
    ? ['✈️', 'Rute Madinah dulu', 'Ihram dikenakan saat berangkat ke Makkah dari miqat Bir Ali (Dzulhulaifah).']
    : ['✈️', 'Rute Jeddah', 'Ihram & niat dilakukan di pesawat sebelum melewati miqat — simpan kain ihram di tas kabin.']);
  t.push(['📌', 'Umrah mandiri', 'Anda mengurus sendiri visa, hotel & transport. Selalu cek regulasi terbaru dari sumber resmi.']);
  return t;
}

/* ---------- Bacaan / doa ----------
   PENTING: verifikasi teks dengan ustadz atau buku manasik resmi sebelum dipublikasikan. */
const DOA = {
  niat: {
    title: 'Niat umrah',
    arab: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً',
    latin: "Labbaika Allāhumma ‘umratan",
    arti: 'Aku penuhi panggilan-Mu ya Allah, untuk berumrah.',
  },
  isytirath: {
    title: 'Syarat (isytirath) — bagi yang khawatir sakit/terhalang',
    arab: 'اللَّهُمَّ مَحِلِّي حَيْثُ حَبَسْتَنِي',
    latin: 'Allāhumma maḥillī ḥaitsu ḥabastanī',
    arti: 'Ya Allah, tempat tahallulku adalah di mana Engkau menahanku.',
  },
  talbiyah: {
    title: 'Talbiyah',
    arab: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
    latin: "Labbaika Allāhumma labbaik, labbaika lā syarīka laka labbaik, innal-ḥamda wan-ni‘mata laka wal-mulk, lā syarīka lak.",
    arti: 'Aku penuhi panggilan-Mu ya Allah, aku penuhi panggilan-Mu. Tiada sekutu bagi-Mu, aku penuhi panggilan-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan milik-Mu. Tiada sekutu bagi-Mu.',
  },
  masukMasjid: {
    title: 'Doa masuk masjid',
    arab: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allāhummaftaḥ lī abwāba raḥmatik',
    arti: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
  },
  istilam: {
    title: 'Saat sejajar Hajar Aswad (tiap putaran)',
    arab: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ',
    latin: 'Bismillāhi wallāhu akbar',
    arti: 'Dengan nama Allah, Allah Maha Besar.',
  },
  rabbana: {
    title: 'Antara Rukun Yamani & Hajar Aswad',
    arab: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin: "Rabbanā ātinā fid-dunyā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā ‘ażāban-nār",
    arti: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka. (QS. Al-Baqarah: 201)',
  },
  maqam: {
    title: 'Menuju Maqam Ibrahim',
    arab: 'وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى',
    latin: 'Wattakhiżū min maqāmi Ibrāhīma muṣallā',
    arti: 'Dan jadikanlah sebagian Maqam Ibrahim tempat salat. (QS. Al-Baqarah: 125)',
  },
  safa: {
    title: "Saat mendekati Safa (awal sa'i)",
    arab: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ ۝ أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ',
    latin: "Innaṣ-ṣafā wal-marwata min sya‘ā’irillāh. Abda’u bimā bada’allāhu bih.",
    arti: "Sesungguhnya Safa dan Marwah termasuk syiar Allah (QS. Al-Baqarah: 158). Aku memulai dengan apa yang Allah mulai.",
  },
  dzikirSafa: {
    title: 'Dzikir di atas Safa & Marwah (menghadap Ka\'bah)',
    arab: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
    latin: "Allāhu akbar (3×). Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr. Lā ilāha illallāhu waḥdah, anjaza wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah.",
    arti: 'Allah Maha Besar. Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya; milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu. Tiada tuhan selain Allah semata; Dia menepati janji-Nya, menolong hamba-Nya, dan mengalahkan golongan-golongan musuh sendirian. (HR. Muslim) — dibaca 3× diselingi doa bebas.',
  },
  rabbighfir: {
    title: "Doa saat sa'i (diriwayatkan dari sahabat)",
    arab: 'رَبِّ اغْفِرْ وَارْحَمْ، إِنَّكَ أَنْتَ الْأَعَزُّ الْأَكْرَمُ',
    latin: "Rabbighfir warḥam, innaka antal-a‘azzul-akram",
    arti: 'Ya Tuhanku, ampunilah dan rahmatilah, sesungguhnya Engkau Maha Perkasa lagi Maha Mulia.',
  },
  keluarMasjid: {
    title: 'Doa keluar masjid',
    arab: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: "Allāhumma innī as’aluka min faḍlik",
    arti: 'Ya Allah, sesungguhnya aku memohon karunia-Mu.',
  },
};

/* ---------- Langkah manasik ---------- */
const MANASIK = [
  {
    id: 'ihram', icon: '🤍', title: '1. Bersiap ihram',
    points: [
      'Mandi, berwudhu, potong kuku & rapikan rambut sebelum berihram.',
      'Pria: dua lembar kain ihram tanpa jahitan (bawah & atas), kepala terbuka, alas kaki yang tidak menutup mata kaki.',
      'Wanita: pakaian menutup aurat, longgar, tidak transparan; wajah & telapak tangan terbuka.',
      'Boleh shalat sunnah sebelum niat bila waktunya memungkinkan.',
    ],
    rute: {
      jeddah: 'Rute Jeddah: kenakan ihram di pesawat/bandara keberangkatan, lalu niat sebelum pesawat melewati miqat (Yalamlam/Qarnul Manazil — biasanya diumumkan awak kabin).',
      madinah: "Rute Madinah: kenakan ihram & niat di miqat Bir Ali (Dzulhulaifah) saat berangkat ke Makkah.",
    },
    doa: [],
  },
  {
    id: 'niat', icon: '🗣️', title: '2. Niat di miqat & talbiyah',
    points: [
      'Ucapkan niat umrah saat di miqat. Setelah itu berlaku larangan ihram.',
      'Bagi yang khawatir sakit/terhalang (misalnya lansia), boleh menambahkan syarat (isytirath).',
      'Perbanyak talbiyah sepanjang perjalanan hingga mulai tawaf. Pria mengeraskan suara, wanita pelan.',
    ],
    anak: 'Anak yang belum mumayyiz diniatkan & diihramkan oleh walinya; anak yang sudah mumayyiz berniat sendiri dengan bimbingan orang tua.',
    doa: ['niat', 'isytirath', 'talbiyah'],
  },
  {
    id: 'masjid', icon: '🕌', title: '3. Masuk Masjidil Haram',
    points: [
      'Masuk dengan kaki kanan sambil membaca doa masuk masjid.',
      'Pastikan masih dalam keadaan berwudhu untuk tawaf.',
      'Catat nomor pintu masuk sebagai titik kumpul rombongan.',
    ],
    doa: ['masukMasjid'],
  },
  {
    id: 'tawaf', icon: '🔄', title: '4. Tawaf 7 putaran',
    points: [
      "Mulai sejajar Hajar Aswad (ditandai lampu hijau), Ka'bah berada di sebelah kiri.",
      'Tiap kali sejajar Hajar Aswad: menghadap & lambaikan tangan kanan sambil membaca takbir.',
      'Pria: idhtiba\' (bahu kanan terbuka) selama tawaf, dan berjalan cepat (raml) pada 3 putaran pertama bila memungkinkan.',
      'Tidak ada doa khusus wajib tiap putaran — perbanyak dzikir & doa dalam bahasa apa pun.',
      'Gunakan penghitung putaran di bawah agar tidak lupa.',
    ],
    anak: 'Dengan anak/lansia: lantai atas lebih lega walau jaraknya lebih jauh. Ikuti arahan petugas untuk jalur kursi roda.',
    doa: ['istilam', 'rabbana'],
  },
  {
    id: 'maqam', icon: '🙏', title: '5. Shalat 2 rakaat & minum Zamzam',
    points: [
      'Shalat 2 rakaat di belakang Maqam Ibrahim; jika padat, boleh di mana saja di dalam masjid.',
      'Sunnah membaca Al-Kafirun (rakaat 1) dan Al-Ikhlas (rakaat 2).',
      'Minum air Zamzam dan berdoa.',
    ],
    doa: ['maqam'],
  },
  {
    id: 'sai', icon: '🚶', title: "6. Sa'i 7 lintasan",
    points: [
      'Mulai dari bukit Safa, berakhir di Marwah. Safa → Marwah = 1 lintasan; Marwah → Safa = lintasan ke-2, dst.',
      "Di atas Safa & Marwah: menghadap Ka'bah, berdzikir dan berdoa.",
      'Pria berlari kecil di antara dua tanda lampu hijau.',
      "Tersedia kursi roda & skuter listrik untuk sa'i.",
    ],
    doa: ['safa', 'dzikirSafa', 'rabbighfir'],
  },
  {
    id: 'tahallul', icon: '✂️', title: '7. Tahallul',
    points: [
      'Pria: mencukur habis (lebih utama) atau memendekkan rambut secara merata.',
      'Wanita: memotong ujung rambut kira-kira seruas jari.',
      'Umrah selesai — larangan ihram berakhir. Alhamdulillah!',
    ],
    anak: 'Anak juga bertahallul (dipotong sedikit rambutnya).',
    doa: ['keluarMasjid'],
  },
];

const LARANGAN_IHRAM = [
  ['Semua', 'Memakai wangi-wangian (termasuk sabun/sampo wangi)'],
  ['Semua', 'Memotong/mencabut rambut dan kuku'],
  ['Semua', 'Berburu binatang darat & merusak tanaman tanah haram'],
  ['Semua', 'Menikah, menikahkan, atau melamar'],
  ['Semua', 'Berhubungan suami istri & pendahuluannya'],
  ['Pria', 'Memakai pakaian berjahit yang membentuk tubuh (baju, celana, kaos kaki)'],
  ['Pria', 'Menutup kepala dengan sesuatu yang menempel (peci, topi)'],
  ['Wanita', 'Memakai cadar/niqab dan sarung tangan'],
];

/* =========================================================
   v2 — BUDGET
   ========================================================= */
const KURS_DEFAULT = 4400; // Rp per 1 SAR — hanya perkiraan, pengguna bisa mengubah

const BUDGET_CATS = [
  { id: 'tiket', icon: '✈️', name: 'Tiket pesawat PP', hint: (c) => `${c.adults} dewasa${c.kids ? `, ${c.kids} anak` : ''}` },
  { id: 'visa', icon: '🛂', name: 'Visa', hint: (c) => `${c.total} orang` },
  { id: 'hotelMakkah', icon: '🕋', name: 'Hotel Makkah', hint: (c) => `±${c.kamar} kamar` },
  { id: 'hotelMadinah', icon: '🕌', name: 'Hotel Madinah', hint: (c) => `±${c.kamar} kamar` },
  { id: 'transport', icon: '🚐', name: 'Transport di Saudi', hint: 'Kereta Haramain, taksi, sewa mobil' },
  { id: 'makan', icon: '🍽️', name: 'Makan & minum', hint: (c) => `${c.total} orang × ${c.days} hari` },
  { id: 'dokumen', icon: '📄', name: 'Paspor, vaksin & asuransi' },
  { id: 'internet', icon: '📶', name: 'Internet / eSIM' },
  { id: 'ziarah', icon: '🗺️', name: 'Ziarah & city tour' },
  { id: 'oleh', icon: '🎁', name: 'Oleh-oleh' },
  { id: 'darurat', icon: '🆘', name: 'Dana darurat', hint: 'Disarankan ±10% dari total' },
  { id: 'lain', icon: '➕', name: 'Lain-lain' },
];

/* =========================================================
   v2 — TRANSPORT
   ========================================================= */
const JARAK = [
  ['Bandara Jeddah → Makkah', '±100 km', '±1–1,5 jam (mobil)'],
  ['Makkah ⇄ Madinah', '±450 km', '±2–2,5 jam kereta · ±5 jam mobil'],
  ['Bandara Madinah → Masjid Nabawi', '±20 km', '±30 menit'],
  ['Masjid Nabawi → Bir Ali (miqat)', '±12 km', '±20 menit'],
];

const TRANSPORT = [
  {
    id: 'sewa', icon: '🚐', title: 'Sewa mobil + sopir',
    desc: 'Paling praktis untuk keluarga dengan anak atau lansia: antar-jemput bandara, Makkah ⇄ Madinah (bisa mampir miqat Bir Ali), dan ziarah. Koper aman di bagasi, jadwal fleksibel.',
    tips: ['Sepakati harga, rute, dan titik jemput sebelum berangkat.', 'Pastikan muat untuk seluruh rombongan + koper.'],
    rekom: 'transport',
  },
  {
    id: 'haramain', icon: '🚄', title: 'Kereta Haramain',
    desc: 'Kereta cepat Makkah ⇄ Jeddah (kota & bandara) ⇄ Madinah. Makkah–Madinah sekitar 2–2,5 jam. Pesan tiket online di kanal resmi; saat musim ramai tiket cepat habis.',
    tips: ['Stasiun tidak berada di depan masjid — siapkan taksi dari/ke stasiun.', 'Cek batas ukuran & jumlah bagasi saat memesan.', 'Dari Madinah ke Makkah: kenakan ihram sebelum naik, niat sebelum kereta melewati miqat.'],
  },
  {
    id: 'taksi', icon: '🚕', title: 'Taksi & aplikasi online',
    desc: 'Uber dan Careem tersedia di Makkah, Madinah, dan Jeddah. Tarif terlihat di aplikasi sebelum memesan.',
    tips: ['Simpan alamat hotel dalam huruf Arab untuk ditunjukkan ke sopir.', 'Rombongan besar/anak-anak: pilih kendaraan yang lebih besar.', 'Area sekitar Masjidil Haram sering ditutup untuk kendaraan — titik jemput bisa agak jauh.'],
  },
  {
    id: 'bus', icon: '🚌', title: 'Bus',
    desc: 'Bus kota di Makkah & Madinah murah untuk rute tetap; bus antarkota tersedia untuk Jeddah–Makkah–Madinah.',
    tips: ['Kurang praktis jika membawa banyak koper atau anak kecil.'],
  },
  {
    id: 'jalan', icon: '🚶', title: 'Jalan kaki, kursi roda & skuter',
    desc: 'Hotel dekat masjid adalah "transport" paling hemat waktu. Di Masjidil Haram tersedia sewa kursi roda dan skuter listrik untuk lansia.',
    tips: ['Pakai sandal/sepatu yang nyaman — jarak jalan kaki harian bisa jauh.'],
  },
];

/* =========================================================
   v2 — ZIARAH
   anak/lansia: true = cukup ramah, false = berat
   ========================================================= */
const ZIARAH = [
  // Makkah
  { id: 'arafah', kota: 'Makkah', cat: 'Sejarah', name: 'Padang Arafah & Jabal Rahmah', durasi: '1–2 jam', anak: true, lansia: true,
    desc: 'Tempat wukuf saat haji. Biasanya dikunjungi dalam satu rute city tour bersama Muzdalifah & Mina.', q: 'Jabal Rahmah Arafat' },
  { id: 'mina', kota: 'Makkah', cat: 'Sejarah', name: 'Mina & Muzdalifah', durasi: 'Dilewati saat city tour', anak: true, lansia: true,
    desc: 'Area perkemahan jamaah haji dan Jamarat (tempat melempar jumrah).', q: 'Mina Makkah' },
  { id: 'jabalNur', kota: 'Makkah', cat: 'Sejarah', name: 'Jabal Nur (Gua Hira)', durasi: '2–3 jam', anak: false, lansia: false,
    desc: 'Tempat turunnya wahyu pertama. Mendaki ratusan anak tangga ±1–2 jam; berangkat pagi sekali atau sore. Di kaki gunung ada kawasan budaya/museum wahyu.', q: 'Jabal al-Nour Makkah' },
  { id: 'jabalTsur', kota: 'Makkah', cat: 'Sejarah', name: 'Jabal Tsur', durasi: '±1 jam (dari bawah)', anak: true, lansia: true,
    desc: 'Gua tempat Nabi ﷺ dan Abu Bakar bersembunyi saat hijrah. Pendakiannya berat — umumnya cukup dilihat dari bawah.', q: 'Jabal Thawr Makkah' },
  { id: 'tanim', kota: 'Makkah', cat: 'Masjid', name: "Masjid Aisyah (Tan'im)", durasi: '±1 jam', anak: true, lansia: true,
    desc: 'Miqat terdekat dari Masjidil Haram bagi yang sudah di Makkah dan ingin umrah lagi.', q: 'Masjid Aisha Tan\'eem Makkah' },
  { id: 'jiranah', kota: 'Makkah', cat: 'Masjid', name: "Masjid Ji'ranah", durasi: '±1 jam', anak: true, lansia: true,
    desc: 'Salah satu miqat bagi yang berada di Makkah dan ingin umrah lagi.', q: 'Masjid Al Jiranah Makkah' },
  // Madinah
  { id: 'quba', kota: 'Madinah', cat: 'Masjid', name: 'Masjid Quba', durasi: '±1 jam', anak: true, lansia: true,
    desc: 'Masjid pertama yang dibangun Rasulullah ﷺ. Shalat 2 rakaat di sini berpahala seperti umrah (HR. Ibnu Majah). Sunnah berwudhu dari hotel.', q: 'Masjid Quba Madinah' },
  { id: 'raudhah', kota: 'Madinah', cat: 'Masjid', name: 'Raudhah (Masjid Nabawi)', durasi: 'Sesuai jadwal permit', anak: true, lansia: true,
    desc: 'Area antara mimbar dan makam Nabi ﷺ. Wajib izin (permit) lewat aplikasi Nusuk; jadwal pria & wanita dipisah.', q: 'Al Masjid an Nabawi Madinah' },
  { id: 'uhud', kota: 'Madinah', cat: 'Sejarah', name: 'Jabal Uhud & Makam Syuhada', durasi: '1–1,5 jam', anak: true, lansia: true,
    desc: 'Lokasi Perang Uhud; makam Hamzah bin Abdul Muthalib dan para syuhada. Ada bukit pemanah (Jabal Rumat) yang bisa didaki ringan.', q: 'Uhud Martyrs Cemetery Madinah' },
  { id: 'qiblatain', kota: 'Madinah', cat: 'Masjid', name: 'Masjid Qiblatain', durasi: '±45 menit', anak: true, lansia: true,
    desc: "Tempat turunnya perintah perpindahan kiblat dari Baitul Maqdis ke Ka'bah.", q: 'Masjid al-Qiblatayn Madinah' },
  { id: 'baqi', kota: 'Madinah', cat: 'Sejarah', name: 'Pemakaman Baqi', durasi: '±30 menit', anak: true, lansia: true,
    desc: 'Makam banyak sahabat & keluarga Nabi ﷺ, di samping Masjid Nabawi. Umumnya hanya jamaah pria yang boleh masuk, pada jam tertentu.', q: 'Al-Baqi Cemetery Madinah' },
  { id: 'khandaq', kota: 'Madinah', cat: 'Sejarah', name: "Masjid Khandaq (Sab'ah)", durasi: '±45 menit', anak: true, lansia: true,
    desc: 'Kawasan bekas Perang Khandaq dengan beberapa masjid kecil bersejarah.', q: 'Seven Mosques Madinah' },
  { id: 'kurma', kota: 'Madinah', cat: 'Belanja', name: 'Pasar & kebun kurma', durasi: '1–2 jam', anak: true, lansia: true,
    desc: 'Pasar kurma dekat Masjid Nabawi dan kebun kurma di pinggiran kota — tempat oleh-oleh kurma Ajwa.', q: 'Dates Market Madinah' },
  { id: 'magnet', kota: 'Madinah', cat: 'Wisata', name: 'Jabal Magnet (Wadi Al-Jinn)', durasi: '2–3 jam (PP)', anak: true, lansia: true,
    desc: '±40 km dari kota. Jalan yang terasa "menarik" mobil — populer di kalangan jamaah Indonesia. Biasanya bersama sopir/tur.', q: 'Magnetic Hill Madinah' },
];

/* =========================================================
   v2 — KONTAK DARURAT
   ========================================================= */
const DARURAT_TEL = [
  { tel: '911', label: 'Darurat terpadu', desc: 'Polisi, ambulans, pemadam' },
  { tel: '997', label: 'Ambulans', desc: 'Red Crescent' },
  { tel: '999', label: 'Polisi', desc: '' },
  { tel: '937', label: 'Layanan kesehatan', desc: 'Call center Kemenkes Saudi' },
];

const DARURAT_INFO = [
  { icon: '🏢', title: 'KJRI Jeddah', desc: 'Perwakilan RI untuk wilayah Jeddah, Makkah & Madinah. Hubungi jika paspor hilang, tertimpa masalah hukum, atau keadaan darurat.', url: 'https://kemlu.go.id/jeddah', link: 'kemlu.go.id/jeddah' },
  { icon: '🏛️', title: 'KBRI Riyadh', desc: 'Kedutaan Besar RI di Arab Saudi.', url: 'https://kemlu.go.id/riyadh', link: 'kemlu.go.id/riyadh' },
  { icon: '📱', title: 'Aplikasi Safe Travel (Kemlu RI)', desc: 'Lapor diri sebelum berangkat dan akses info perwakilan RI terdekat.' },
];

const DARURAT_TIPS = [
  'Simpan foto paspor, visa & tiket di HP dan cloud — sangat membantu jika paspor hilang.',
  'Catat alamat & nomor telepon hotel (dalam huruf Arab) di HP setiap anggota.',
  'Jika anak terpisah: tetap tenang, hubungi petugas (askar) terdekat, tunjukkan foto anak.',
  'Bawa obat pribadi di tas kecil, bukan di koper.',
];
