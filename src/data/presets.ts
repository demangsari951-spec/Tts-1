import { PresetSample } from '../types';

export const PRESET_SAMPLES: PresetSample[] = [
  {
    id: 'berita-1',
    title: 'Warta Pagi: Teknologi AI Masa Depan',
    category: 'berita',
    suggestedVoice: 'Charon',
    suggestedStyle: 'news',
    text: `Selamat pagi pendengar setia. Perkembangan kecerdasan buatan di Indonesia kini semakin pesat dan merambah ke berbagai sektor vital, mulai dari pendidikan, kesehatan, hingga industri kreatif. Para inovator muda terus menghadirkan terobosan teknologi yang mempermudah kehidupan masyarakat sehari-hari.`,
  },
  {
    id: 'pengumuman-1',
    title: 'Pengumuman Penerbangan Bandara',
    category: 'pengumuman',
    suggestedVoice: 'Kore',
    suggestedStyle: 'news',
    text: `Perhatian kepada seluruh penumpang Garuda Indonesia nomor penerbangan GA 412 tujuan Denpasar Bali. Dimohon segera menuju ke Pintu Keberangkatan Tiga B. Pintu pesawat akan segera ditutup dalam waktu sepuluh menit. Terima kasih.`,
  },
  {
    id: 'cerita-1',
    title: 'Kisah Lembah Bintang (Dongeng)',
    category: 'cerita',
    suggestedVoice: 'Aoede',
    suggestedStyle: 'storytelling',
    text: `Dahulu kala, di sebuah lembah tersembunyi yang diselimuti kabut perak, tinggallah seekor burung merak berbulu keemasan. Setiap kali malam purnama tiba, burung merak itu akan bernyanyi menyapa bintang-bintang di langit luas. Suaranya begitu merdu, hingga hembusan angin malam pun terhenti untuk mendengarkannya.`,
  },
  {
    id: 'promosi-1',
    title: 'Iklan Kopi Nusantara Spesial',
    category: 'promosi',
    suggestedVoice: 'Puck',
    suggestedStyle: 'cheerful',
    text: `Mulai pagimu dengan aroma biji kopi pilihan asli pegunungan Indonesia! Kopi Nusantara kini hadir dengan cita rasa lebih mantap dan kaya rempah. Dapatkan diskon spesial lima puluh persen hanya hari ini di gerai terdekat! Rasakan semangatnya sekarang juga!`,
  },
  {
    id: 'relaksasi-1',
    title: 'Panduan Relaksasi & Pernapasan',
    category: 'cerita',
    suggestedVoice: 'Zephyr',
    suggestedStyle: 'calm',
    text: `Pejamkan mata Anda perlahan. Rasakan bahu Anda menjadi rileks dan lepaskan segala ketegangan hari ini. Tarik napas dalam-dalam melalui hidung... satu, dua, tiga... lalu hembuskan perlahan melalui mulut. Nikmati kedamaian di saat ini.`,
  },
  {
    id: 'dialog-1',
    title: 'Percakapan Dua Sahabat: Rencana Liburan',
    category: 'dialog',
    text: `Budi: Hai Siti! Akhir pekan ini kamu ada rencana liburan ke mana?
Siti: Hai Budi! Aku berencana hiking santai ke Gunung Prau di Dieng. Pemandangan matahari terbitnya sangat memukau!
Budi: Wah, kedengarannya seru sekali! Apakah medannya cocok untuk pemula seperti aku?
Siti: Sangat cocok! Jalurnya ramah dan udaranya sangat sejuk. Yuk, kita berangkat bersama!`,
    dialogueSpeakers: {
      speaker1Name: 'Budi',
      speaker1Voice: 'Puck',
      speaker2Name: 'Siti',
      speaker2Voice: 'Kore',
    },
  },
  {
    id: 'lidah-1',
    title: 'Latihan Artikulasi (Tongue Twister)',
    category: 'lidah',
    suggestedVoice: 'Puck',
    suggestedStyle: 'cheerful',
    text: `Kuku kaki kakek-kakekku kaku-kaku kena paku karat di pinggir kali. Satu ribu, dua biru, tiga ribu, empat biru, kelapa diparut, kelapa dikukus!`,
  },
  {
    id: 'belajar-1',
    title: 'Edukasi: Mengapa Langit Berwarna Biru?',
    category: 'belajar',
    suggestedVoice: 'Fenrir',
    suggestedStyle: 'neutral',
    text: `Tahukah Anda mengapa langit tampak berwarna biru pada siang hari? Fenomena ini disebut Hamburan Rayleigh. Cahaya matahari terdiri dari berbagai panjang gelombang, dan gas di atmosfer bumi lebih banyak menghamburkan cahaya biru yang memiliki gelombang lebih pendek ke segala arah.`,
  },
];
