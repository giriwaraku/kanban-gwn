// Data awal yang diekstrak dari "Workflow Pembuatan Produk.xlsx"
// 7 Kolom Kanban sesuai workflow Manager Marketing Riset & Pengembangan Produk

window.KANBAN_COLUMNS = [
  {
    id: 'ideation',
    title: 'Ideation & Riset Pasar',
    shortTitle: 'Ideation',
    color: '#6366F1',
    bgTint: '#EEF2FF',
    progress: 14,
    description: 'Brainstorming ide, validasi kebutuhan pasar, dan analisis kompetitor.'
  },
  {
    id: 'feasibility',
    title: 'Feasibility & HPP Approval',
    shortTitle: 'Feasibility',
    color: '#8B5CF6',
    bgTint: '#F5F3FF',
    progress: 28,
    description: 'Kajian kelayakan bisnis, kalkulasi HPP, harga jual, dan persetujuan margin.'
  },
  {
    id: 'rnd',
    title: 'R&D Formulasi & Uji Sampel',
    shortTitle: 'R&D & Sampel',
    color: '#0EA5E9',
    bgTint: '#F0F9FF',
    progress: 42,
    description: 'Pembuatan formulasi awal, iterasi sampel, serta uji efektivitas internal & KOL.'
  },
  {
    id: 'legal_design',
    title: 'Legalitas & Desain Kemasan',
    shortTitle: 'Legal & Desain',
    color: '#F59E0B',
    bgTint: '#FFFBEB',
    progress: 57,
    description: 'Pengurusan izin edar/legalitas, desain label, kemasan, dan prototipe akhir.'
  },
  {
    id: 'production',
    title: 'Pengadaan & Produksi',
    shortTitle: 'Produksi',
    color: '#F97316',
    bgTint: '#FFF7ED',
    progress: 71,
    description: 'Pengadaan bahan baku/kemasan, jadwal produksi massal, dan QC batch awal.'
  },
  {
    id: 'launch',
    title: 'Persiapan & Go-Live Launching',
    shortTitle: 'Go-Live',
    color: '#10B981',
    bgTint: '#ECFDF5',
    progress: 85,
    description: 'Presentasi produk, setup marketplace, materi konten/endorse, dan peluncuran.'
  },
  {
    id: 'evaluation',
    title: 'Evaluasi Pasar (3-4 Bulan)',
    shortTitle: 'Evaluasi',
    color: '#14B8A6',
    bgTint: '#F0FDFA',
    progress: 92,
    description: 'Monitoring performa penjualan, feedback konsumen, repeat order, dan perbaikan.'
  },
  {
    id: 'done',
    title: 'Done (Selesai)',
    shortTitle: 'Done',
    color: '#059669',
    bgTint: '#D1FAE5',
    progress: 100,
    isTerminal: true,
    description: 'Projek selesai penuh hingga tahap evaluasi pasar dan dinyatakan tuntas.'
  },
  {
    id: 'cancel',
    title: 'Cancel (Dibatalkan)',
    shortTitle: 'Cancel',
    color: '#DC2626',
    bgTint: '#FEE2E2',
    progress: 0,
    isTerminal: true,
    description: 'Projek dihentikan atau dibatalkan (arsip untuk referensi riset ke depan).'
  }
];

window.TASK_BOARD_COLUMNS = [
  {
    id: 'todo',
    title: 'To Do / Daftar Tugas',
    shortTitle: 'To Do',
    color: '#6366F1',
    bgTint: '#EEF2FF',
    progress: 15,
    description: 'Daftar tugas yang perlu dikerjakan.'
  },
  {
    id: 'in_progress',
    title: 'Sedang Dikerjakan',
    shortTitle: 'Proses',
    color: '#0EA5E9',
    bgTint: '#F0F9FF',
    progress: 50,
    description: 'Tugas yang sedang aktif dikerjakan.'
  },
  {
    id: 'review',
    title: 'Menunggu Review / Approval',
    shortTitle: 'Review',
    color: '#F59E0B',
    bgTint: '#FFFBEB',
    progress: 80,
    description: 'Menunggu persetujuan atau pengecekan akhir.'
  },
  {
    id: 'done',
    title: 'Done (Selesai)',
    shortTitle: 'Done',
    color: '#059669',
    bgTint: '#D1FAE5',
    progress: 100,
    isTerminal: true,
    description: 'Tugas sudah selesai.'
  },
  {
    id: 'cancel',
    title: 'Cancel (Dibatalkan)',
    shortTitle: 'Cancel',
    color: '#DC2626',
    bgTint: '#FEE2E2',
    progress: 0,
    isTerminal: true,
    description: 'Tugas dibatalkan.'
  }
];

window.COLUMN_COLOR_PRESETS = [
  { id: '#6366F1', label: 'Indigo', bgTint: '#EEF2FF' },
  { id: '#8B5CF6', label: 'Ungu', bgTint: '#F5F3FF' },
  { id: '#0EA5E9', label: 'Biru Langit', bgTint: '#F0F9FF' },
  { id: '#F59E0B', label: 'Kuning', bgTint: '#FFFBEB' },
  { id: '#F97316', label: 'Oranye', bgTint: '#FFF7ED' },
  { id: '#10B981', label: 'Hijau', bgTint: '#ECFDF5' },
  { id: '#14B8A6', label: 'Teal', bgTint: '#F0FDFA' },
  { id: '#EC4899', label: 'Pink', bgTint: '#FDF2F8' },
  { id: '#64748B', label: 'Abu-abu', bgTint: '#F1F5F9' },
  { id: '#DC2626', label: 'Merah', bgTint: '#FEE2E2' }
];

window.BRAND_COLOR_PRESETS = [
  { id: 'blue', label: 'Biru', bg: '#DBEAFE', text: '#1D4ED8' },
  { id: 'orange', label: 'Oranye', bg: '#FFEDD5', text: '#C2410C' },
  { id: 'emerald', label: 'Hijau', bg: '#D1FAE5', text: '#047857' },
  { id: 'purple', label: 'Ungu', bg: '#EDE9FE', text: '#6D28D9' },
  { id: 'pink', label: 'Merah Muda', bg: '#FCE7F3', text: '#BE185D' },
  { id: 'cyan', label: 'Cyan', bg: '#CFFAFE', text: '#0E7490' },
  { id: 'amber', label: 'Kuning', bg: '#FEF3C7', text: '#B45309' },
  { id: 'rose', label: 'Merah', bg: '#FFE4E6', text: '#BE123C' }
];

window.DEFAULT_BRANDS = [
  { name: 'NOVAMOS', color: 'blue' },
  { name: 'NOVAPRO', color: 'orange' },
  { name: 'NOVAPET', color: 'emerald' }
];

window.DEFAULT_TASK_CATEGORIES = [
  { name: 'MARKETING', color: 'blue' },
  { name: 'TIM & KOORDINASI', color: 'purple' },
  { name: 'ADMINISTRASI', color: 'cyan' },
  { name: 'PRIORITAS', color: 'rose' }
];

window.INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    brand: 'NOVAMOS',
    name: 'Sabun Tanah',
    columnId: 'production',
    pic: 'Tim R&D & KOL',
    shortNote: 'Pembuatan sampel kembali; uji drh. Agus selesai, KOL belum',
    targetLaunch: '2027-01-01',
    status: 'perlu_perhatian',
    blockerNote: 'Menunggu hasil pengujian sampel oleh KOL sebelum produksi massal.',
    description: 'Sabun cuci tangan untuk menyucikan orang yang terkena air liur/sesuatu yang najis dari anjing atau hewan yang diharamkan.',
    progressNotes: 'Brainstorming, riset pasar, sampel awal, pengujian drh. Agus, dan desain kemasan sudah selesai. Perlu pembuatan sampel kembali dan pengujian oleh KOL. Proses produksi belum dimulai.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-1-1',
        label: 'Link Riset & Dokumen Produk',
        url: 'https://drive.google.com/file/d/11NYB3slqEpiUVsk6OE-amsAZy5s4BSw0/view?usp=drive_link'
      },
      {
        id: 'lnk-1-2',
        label: 'Link Desain Kemasan',
        url: 'https://drive.google.com/drive/folders/1cqaIR45gwMwJ0_dTjI4zOEdOCsxHQapv'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:00:00.000Z',
    updatedAt: '2026-12-07T08:00:00.000Z'
  },
  {
    id: 'prod-2',
    brand: 'NOVAMOS',
    name: 'Vitamin Gel',
    columnId: 'rnd',
    pic: 'Tim R&D',
    shortNote: 'Masukan: buat warna sampel lebih gelap',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Multivitamin anabul dalam bentuk pasta.',
    progressNotes: 'Brainstorming dan riset pasar selesai. Tahap awal sampel dan pengujian sampel sedang berproses. Ada masukan untuk membuat sampel lebih berwarna gelap.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-2-1',
        label: 'Link Riset & Konsep Produk',
        url: 'https://drive.google.com/file/d/1ELbXASmlIvLXNJU5cTEtLSY4NAzFIkKa/view?usp=sharing'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:01:00.000Z',
    updatedAt: '2026-12-07T08:01:00.000Z'
  },
  {
    id: 'prod-3',
    brand: 'NOVAMOS',
    name: 'Shampo 1 Liter',
    columnId: 'ideation',
    pic: 'Tim Marketing R&D',
    shortNote: 'Sampel awal & uji selesai, lengkapi riset pasar',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Varian shampo kemasan ekonomis ukuran 1 liter untuk kebutuhan grooming dan pemakaian rutin.',
    progressNotes: 'Brainstorming, tahap awal sampel, dan pengujian sampel sudah selesai. Dokumen riset pasar perlu difinalisasi sebelum lanjut ke desain kemasan.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-3-1',
        label: 'Folder Dokumen Riset Shampo',
        url: 'https://drive.google.com/drive/folders/1QqOreKxM1iKOO_TedPn9K1DSn5WKqL_c?usp=drive_link'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:02:00.000Z',
    updatedAt: '2026-12-07T08:02:00.000Z'
  },
  {
    id: 'prod-4',
    brand: 'NOVAMOS',
    name: 'Hair Ball',
    columnId: 'ideation',
    pic: 'Tim Marketing R&D',
    shortNote: 'Tahap awal brainstorming konsep',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Produk untuk pencernaan anabul (mengatasi hairball).',
    progressNotes: 'Masih di tahap awal ideation, belum dilakukan brainstorming detail maupun pembuatan sampel.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:03:00.000Z',
    updatedAt: '2026-12-07T08:03:00.000Z'
  },
  {
    id: 'prod-5',
    brand: 'NOVAMOS',
    name: 'Shampo Kitten',
    columnId: 'legal_design',
    pic: 'Tim Desain & R&D',
    shortNote: 'Lanjut pengerjaan desain kemasan & label',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Shampo khusus untuk baby anabul (kitten) dengan formula lembut.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel sudah selesai. Saat ini masuk tahap desain label & kemasan.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-5-1',
        label: 'Folder Dokumen Riset Shampo',
        url: 'https://drive.google.com/drive/folders/1QqOreKxM1iKOO_TedPn9K1DSn5WKqL_c?usp=drive_link'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:04:00.000Z',
    updatedAt: '2026-12-07T08:04:00.000Z'
  },
  {
    id: 'prod-6',
    brand: 'NOVAMOS',
    name: 'Obat Flu',
    columnId: 'evaluation',
    pic: 'Tim Marketing & Sales',
    shortNote: 'Sudah launching 11 Nov 2026 (Evaluasi 3-4 bln)',
    targetLaunch: '2026-11-11',
    status: 'selesai',
    blockerNote: '',
    description: 'Produk obat flu untuk anabul.',
    progressNotes: 'Seluruh tahapan selesai. Tanggal produksi: 1 Oktober 2026. Launching: 11 November 2026 (presentasi produk, konten & endorse selesai).',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: 'Periode evaluasi pasar 3-4 bulan pasca launching (Nov 2026 – Mar 2027). Pantau angka penjualan awal, rating marketplace, dan feedback konsumen.',
    createdAt: '2026-12-07T08:05:00.000Z',
    updatedAt: '2026-12-07T08:05:00.000Z'
  },
  {
    id: 'prod-7',
    brand: 'NOVAMOS',
    name: 'Obat FLUTD',
    columnId: 'evaluation',
    pic: 'Tim Marketing & Sales',
    shortNote: 'Sudah launching 11 Nov 2026 (Evaluasi 3-4 bln)',
    targetLaunch: '2026-11-11',
    status: 'selesai',
    blockerNote: '',
    description: 'Obat kencing batu (FLUTD) untuk anabul.',
    progressNotes: 'Seluruh tahapan selesai. Tanggal produksi: 1 Oktober 2026. Launching: 11 November 2026.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: 'Periode evaluasi pasar 3-4 bulan pasca launching (Nov 2026 – Mar 2027). Pantau repeat order, testimoni efektivitas, dan performa iklan.',
    createdAt: '2026-12-07T08:06:00.000Z',
    updatedAt: '2026-12-07T08:06:00.000Z'
  },
  {
    id: 'prod-8',
    brand: 'NOVAMOS',
    name: 'Disinfektan',
    columnId: 'ideation',
    pic: 'Tim Marketing R&D',
    shortNote: 'Brainstorming & uji sampel awal selesai',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Produk disinfektan aman untuk lingkungan anabul.',
    progressNotes: 'Brainstorming, tahap awal sampel, dan pengujian sampel sudah selesai. Perlu kelengkapan dokumen riset pasar & approval HPP.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:07:00.000Z',
    updatedAt: '2026-12-07T08:07:00.000Z'
  },
  {
    id: 'prod-9',
    brand: 'NOVAPET',
    name: 'Penggacor Burung Kicau (Dextro)',
    columnId: 'ideation',
    pic: 'Tim R&D NOVAPET',
    shortNote: 'Brainstorming & uji sampel awal selesai',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Suplemen penggacor burung kicau (dextro).',
    progressNotes: 'Brainstorming, tahap awal sampel, dan pengujian sampel sudah selesai. Lanjut kelengkapan riset pasar dan persiapan desain.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:08:00.000Z',
    updatedAt: '2026-12-07T08:08:00.000Z'
  },
  {
    id: 'prod-10',
    brand: 'NOVAPET',
    name: 'Pengencer Dahak Burung',
    columnId: 'ideation',
    pic: 'Tim R&D NOVAPET',
    shortNote: 'Tahap awal & pengujian sampel berproses',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Produk perawatan pernapasan dan pengencer dahak burung.',
    progressNotes: 'Brainstorming selesai. Tahap awal sampel dan pengujian sampel sedang berproses.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:09:00.000Z',
    updatedAt: '2026-12-07T08:09:00.000Z'
  },
  {
    id: 'prod-11',
    brand: 'NOVAPRO',
    name: 'Discbrake Cleaner',
    columnId: 'rnd',
    pic: 'Tim R&D NOVAPRO',
    shortNote: 'Riset selesai, sampel awal sedang proses',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pembersih piringan rem (discbrake cleaner) untuk kendaraan.',
    progressNotes: 'Brainstorming dan riset pasar selesai. Tahap awal sampel sedang dalam proses pengerjaan, pengujian sampel belum dilakukan.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-11-1',
        label: 'Dokumen Riset Produk Baru NOVAPRO',
        url: 'https://drive.google.com/drive/folders/1ucIG6HZcpUYq_x4OvQPVghtFVs-aBHEe'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:10:00.000Z',
    updatedAt: '2026-12-07T08:10:00.000Z'
  },
  {
    id: 'prod-12',
    brand: 'NOVAPRO',
    name: 'Travel Size Chain Lube 60ml',
    columnId: 'rnd',
    pic: 'Tim R&D NOVAPRO',
    shortNote: 'Riset selesai, sampel awal sedang proses',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pelumas rantai motor kemasan praktis travel size 60ml.',
    progressNotes: 'Brainstorming dan riset pasar selesai. Tahap awal sampel sedang berproses, menunggu jadwal pengujian sampel.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-12-1',
        label: 'Dokumen Riset Produk Baru NOVAPRO',
        url: 'https://drive.google.com/drive/folders/1ucIG6HZcpUYq_x4OvQPVghtFVs-aBHEe'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:11:00.000Z',
    updatedAt: '2026-12-07T08:11:00.000Z'
  },
  {
    id: 'prod-13',
    brand: 'NOVAPRO',
    name: 'Travel Size Grid 100ml',
    columnId: 'legal_design',
    pic: 'Tim Desain NOVAPRO',
    shortNote: 'Uji sampel selesai, lanjut desain label',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Produk perawatan kendaraan Grid kemasan travel size 100ml.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel sudah selesai. Masuk tahap desain label & prototipe kemasan.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [
      {
        id: 'lnk-13-1',
        label: 'Dokumen Riset Produk Baru NOVAPRO',
        url: 'https://drive.google.com/drive/folders/1ucIG6HZcpUYq_x4OvQPVghtFVs-aBHEe'
      }
    ],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:12:00.000Z',
    updatedAt: '2026-12-07T08:12:00.000Z'
  },
  {
    id: 'prod-14',
    brand: 'NOVAPRO',
    name: 'Grid Reformulasi',
    columnId: 'legal_design',
    pic: 'Tim Desain & R&D',
    shortNote: 'Formulasi & uji selesai, lanjut desain kemasan',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pengembangan reformulasi produk Grid untuk peningkatan kualitas.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel selesai. Masuk tahap desain label & prototipe.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:13:00.000Z',
    updatedAt: '2026-12-07T08:13:00.000Z'
  },
  {
    id: 'prod-15',
    brand: 'NOVAPRO',
    name: 'Dressing Reformulasi',
    columnId: 'legal_design',
    pic: 'Tim Desain & R&D',
    shortNote: 'Formulasi & uji selesai, lanjut desain kemasan',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pengembangan reformulasi produk Dressing.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel selesai. Masuk tahap desain label & prototipe.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:14:00.000Z',
    updatedAt: '2026-12-07T08:14:00.000Z'
  },
  {
    id: 'prod-16',
    brand: 'NOVAPRO',
    name: 'Wax Reformulasi',
    columnId: 'legal_design',
    pic: 'Tim Desain & R&D',
    shortNote: 'Formulasi & uji selesai, lanjut desain kemasan',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pengembangan reformulasi produk Wax.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel selesai. Masuk tahap desain label & prototipe.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:15:00.000Z',
    updatedAt: '2026-12-07T08:15:00.000Z'
  },
  {
    id: 'prod-17',
    brand: 'NOVAPRO',
    name: 'Wash Reformulasi',
    columnId: 'legal_design',
    pic: 'Tim Desain & R&D',
    shortNote: 'Formulasi & uji selesai, lanjut desain kemasan',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pengembangan reformulasi produk Wash.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel selesai. Masuk tahap desain label & prototipe.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:16:00.000Z',
    updatedAt: '2026-12-07T08:16:00.000Z'
  },
  {
    id: 'prod-18',
    brand: 'NOVAPRO',
    name: 'Foam Cleaner Reformulasi',
    columnId: 'legal_design',
    pic: 'Tim Desain & R&D',
    shortNote: 'Formulasi & uji selesai, lanjut desain kemasan',
    targetLaunch: '',
    status: 'on_track',
    blockerNote: '',
    description: 'Pengembangan reformulasi produk Foam Cleaner.',
    progressNotes: 'Brainstorming, riset pasar, tahap awal sampel, dan pengujian sampel selesai. Masuk tahap desain label & prototipe.',
    hpp: null,
    sellingPrice: null,
    driveLinks: [],
    evaluationNotes: '',
    createdAt: '2026-12-07T08:17:00.000Z',
    updatedAt: '2026-12-07T08:17:00.000Z'
  }
];
