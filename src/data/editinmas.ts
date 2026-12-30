export type ServiceOption =
  | 'Tanya Dulu'
  | 'Desain Basic'
  | 'Video Standar'
  | 'Konten Sosmed'
  | 'PPT Interaktif'
  | 'Paket Sultan';

export type PortfolioCategory = 'Semua' | 'Video' | 'Sosmed' | 'Desain' | 'PPT';

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  icon: 'send' | 'upload' | 'wand' | 'check';
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  startingPrice: string;
  unit: string;
  serviceOption: ServiceOption;
  icon: 'video' | 'smartphone' | 'pen' | 'presentation';
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'Semua'>;
  subtitle: string;
  description: string;
  image: string;
  alt: string;
  projectUrl?: string;
  featured?: boolean;
  tall?: boolean;
  sortOrder?: number;
  ownerId?: string;
}

export interface PricingTier {
  id: string;
  category: string;
  name: string;
  priceLabel: string;
  priceUnit: string;
  highlighted?: boolean;
  tag?: string;
  features: string[];
  buttonLabel: string;
  serviceOption: ServiceOption;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CONTACT_INFO = {
  brandName: 'Editin Mas',
  whatsappNumber: '6285859514504',
  whatsappDisplay: '0858-5951-4504',
  whatsappFormatted: '+62 858-5951-4504',
  email: 'bedesireng06@gmail.com',
  location: 'Malang, Jawa Timur',
  instagramUrl: 'https://www.instagram.com/editinmas/',
  instagramHandle: '@editinmas',
  operatingHours: '09.00 - 21.00 WIB',
  logoSrc: '/img/WEB.png',
  heroImageSrc: '/src/assets/images/hero_editing_desk_1798476307791.jpg',
};

export const TYPING_WORDS = ['Video', 'Makalah', 'PPT', 'Desain', 'Skripsi'];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Chat Admin',
    description: 'Konsultasi kebutuhan tugas dan sepakati harga lewat WhatsApp.',
    icon: 'send',
  },
  {
    number: '02',
    title: 'Kirim File',
    description: 'Unggah bahan mentah dan referensi ke Google Drive.',
    icon: 'upload',
  },
  {
    number: '03',
    title: 'Proses Edit',
    description: 'Tim kami mengerjakan visual sesuai arahan dan deadline kamu.',
    icon: 'wand',
  },
  {
    number: '04',
    title: 'File Jadi',
    description: 'Cek preview hasil, ajukan revisi bila perlu, lalu pelunasan.',
    icon: 'check',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'video-editing',
    number: '01',
    title: 'Video Editing',
    description: 'Vlog, tugas wawancara, dokumenter, dan film pendek. Sudah termasuk subtitle serta backsound bebas hak cipta.',
    startingPrice: 'Rp40.000',
    unit: 'per menit',
    serviceOption: 'Video Standar',
    icon: 'video',
  },
  {
    id: 'konten-sosmed',
    number: '02',
    title: 'Konten Sosmed',
    description: 'Video vertikal Reels dan TikTok yang dinamis untuk tugas personal branding maupun publikasi organisasi kampus.',
    startingPrice: 'Rp40.000',
    unit: 'per video',
    serviceOption: 'Konten Sosmed',
    icon: 'smartphone',
  },
  {
    id: 'desain-grafis',
    number: '03',
    title: 'Desain Grafis',
    description: 'Poster ilmiah, banner event, feed Instagram, logo kelompok, hingga CV kreatif dengan file resolusi tinggi.',
    startingPrice: 'Rp35.000',
    unit: 'per item',
    serviceOption: 'Desain Basic',
    icon: 'pen',
  },
  {
    id: 'ppt-interaktif',
    number: '04',
    title: 'PPT Interaktif',
    description: 'Slide presentasi yang rapi dan mudah diikuti dengan animasi halus serta visualisasi data yang jelas.',
    startingPrice: 'Rp35.000',
    unit: 'mulai dari',
    serviceOption: 'PPT Interaktif',
    icon: 'presentation',
  },
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'take-cinematic',
    title: 'Take Cinematic',
    category: 'Video',
    subtitle: 'Color Grading & Transisi',
    description: 'Pengeditan video bergaya sinematik untuk kebutuhan dokumenter, tugas akhir, dan video promosi kegiatan.',
    image: '/img/KO.png',
    alt: 'Karya video editing sinematik Editin Mas',
    featured: true,
  },
  {
    id: 'reels-tiktok',
    title: 'Konten Vertikal TikTok & Reels',
    category: 'Sosmed',
    subtitle: 'Short-Form Video',
    description: 'Format video vertikal 9:16 lengkap dengan subtitle dinamis, pacing cepat, dan audio tren.',
    image: '/img/TIKTOK.png',
    alt: 'Contoh konten TikTok dan Reels buatan Editin Mas',
  },
  {
    id: 'banner-event',
    title: 'Banner Event Kampus',
    category: 'Desain',
    subtitle: 'Desain Grafis Cetak & Digital',
    description: 'Desain spanduk dan materi publikasi acara seminar, lomba, dan organisasi mahasiswa.',
    image: '/img/Banner.png',
    alt: 'Desain banner event mahasiswa karya Editin Mas',
  },
  {
    id: 'feed-instagram',
    title: 'Feed Instagram',
    category: 'Sosmed',
    subtitle: 'Identitas Visual Grid',
    description: 'Perencanaan tata letak dan desain carousel Instagram yang konsisten agar profil tampak profesional.',
    image: '/src/assets/images/portfolio_ig_feed_1798476308942.jpg',
    alt: 'Contoh tata letak feed Instagram minimalis berwarna biru dan putih',
    tall: true,
  },
  {
    id: 'ppt-presentasi',
    title: 'PPT Presentasi Interaktif',
    category: 'PPT',
    subtitle: 'Slide Kuliah & Sidang',
    description: 'Penataan materi presentasi dengan tipografi terbaca, alur visual rapi, dan animasi transisi halus.',
    image: '/img/PPT.png',
    alt: 'Contoh desain slide PPT interaktif karya Editin Mas',
  },
  {
    id: 'mood-grading',
    title: 'Story & Subtitle Sinematik',
    category: 'Video',
    subtitle: 'Typography & Atmosfer',
    description: 'Penyesuaian nuansa warna moody dengan subtitle puitis untuk video cerita pendek dan karya kreatif.',
    image: '/img/cine.PNG',
    alt: 'Cuplikan video sinematik dengan subtitle karya Editin Mas',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'paket-hemat',
    category: 'Desain Grafis',
    name: 'Paket Hemat',
    priceLabel: '35K',
    priceUnit: '/item',
    features: [
      'Poster atau Feed IG (1 Slide)',
      'Pengerjaan 2-3 hari kerja',
      '1x revisi minor',
      'File HD JPG / PNG',
    ],
    buttonLabel: 'Pilih Paket',
    serviceOption: 'Desain Basic',
  },
  {
    id: 'paket-tugas',
    category: 'Video Editing',
    name: 'Paket Tugas',
    priceLabel: '40K',
    priceUnit: '/menit',
    highlighted: true,
    tag: 'Paling Laris',
    features: [
      'Potong sambung & transisi halus',
      'Backsound no copyright',
      'Subtitle standar rapi',
      '2x revisi',
      'Prioritas pengerjaan',
    ],
    buttonLabel: 'Pilih Paket',
    serviceOption: 'Video Standar',
  },
  {
    id: 'paket-sultan',
    category: 'Proyek Kompleks',
    name: 'Sultan / Nego',
    priceLabel: 'Call',
    priceUnit: ' us',
    features: [
      'Film pendek atau dokumenter',
      'Color grading cinematic',
      'Diskusi konsep mendalam',
      'Revisi sampai tuntas',
    ],
    buttonLabel: 'Hubungi Admin',
    serviceOption: 'Paket Sultan',
  },
];

export const ESTIMATOR_ITEMS = [
  { service: 'Desain Basic' as ServiceOption, label: 'Desain Grafis (Poster / Feed)', unitLabel: 'item', unitPrice: 35000, defaultQty: 1 },
  { service: 'Video Standar' as ServiceOption, label: 'Video Editing (Tugas / Vlog)', unitLabel: 'menit', unitPrice: 40000, defaultQty: 2 },
  { service: 'Konten Sosmed' as ServiceOption, label: 'Konten Reels / TikTok', unitLabel: 'video', unitPrice: 40000, defaultQty: 1 },
  { service: 'PPT Interaktif' as ServiceOption, label: 'PPT Interaktif', unitLabel: 'paket (10 slide)', unitPrice: 35000, defaultQty: 1 },
];

export const EXPRESS_SURCHARGE = 25000;

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'khairul',
    name: 'Khairul Bashar',
    role: 'Mahasiswa Tadris Indonesia',
    avatar: '/img/basor.jpg',
    rating: 5,
    quote: 'Sumpah penyelamat banget! Deadline tinggal 5 jam, kirim ke Editin Mas langsung sat-set jadi. Terima kasih Mas.',
  },
  {
    id: 'abduh',
    name: 'M. Abduh',
    role: 'Mahasiswa PAI',
    avatar: '/img/abduh.JPG',
    rating: 5,
    quote: 'PPT interaktifnya gokil sih. Animasi smooth dan elegan, kelompokku auto dapat nilai A. Worth it banget harganya!',
  },
  {
    id: 'aisyah',
    name: 'Siti Aisyah',
    role: 'Mahasiswi Kesehatan',
    avatar: '/img/Nurhapsah.jpg',
    rating: 4,
    quote: 'Desain feed IG-nya estetik, revisi juga cepat tanggap. Adminnya ramah banget dan enak diajak diskusi.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'durasi',
    question: 'Berapa lama pengerjaannya?',
    answer: 'Standar pengerjaan kami adalah 2-3 hari kerja. Jika kamu butuh lebih cepat, tersedia layanan Express 24 Jam dengan tambahan biaya yang terjangkau.',
  },
  {
    id: 'pembayaran',
    question: 'Bagaimana sistem pembayarannya?',
    answer: 'DP 50% di awal sebagai tanda jadi, dan sisanya dilunasi setelah file preview dikirim serta kamu setuju dengan hasilnya. Pembayaran bisa lewat Transfer Bank, Dana, OVO, atau GoPay.',
  },
  {
    id: 'revisi',
    question: 'Kalau hasilnya belum sesuai bagaimana?',
    answer: 'Kami menyediakan garansi revisi: Paket Hemat mendapat 1x revisi minor, dan Paket Tugas mendapat 2x revisi. Apabila terdapat kesalahan teknis dari tim kami, revisi gratis tanpa batasan.',
  },
  {
    id: 'kirim-file',
    question: 'Bahan mentahnya dikirim lewat mana?',
    answer: 'Untuk menjaga kualitas resolusi tetap tajam, kirimkan bahan video, foto, atau materi presentasi melalui tautan Google Drive saat berdiskusi dengan admin di WhatsApp.',
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsappMessage(params: {
  name: string;
  service: string;
  deadline: string;
  message: string;
  estimateSummary?: string;
}): string {
  const lines = [
    'Halo Admin Editin Mas!',
    '',
    'Saya mau order jasa editing.',
    '',
    `Nama: ${params.name.trim()}`,
    `Layanan: ${params.service}`,
    `Deadline: ${params.deadline}`,
  ];

  if (params.estimateSummary) {
    lines.push(`Estimasi: ${params.estimateSummary}`);
  }

  lines.push(`Detail Request: ${params.message.trim()}`, '', 'Mohon infonya ya kak.');
  return lines.join('\n');
}

export function buildWhatsappUrl(message: string): string {
  return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
