// Sitenin tek ayar dosyası: ad, slogan, yazar ve menü buradan değişir.
export const SITE = {
  ad: 'Atölye',
  slogan: 'Projeler, yapay zekâ ve finans araştırmaları',
  aciklama:
    'Kendi geliştirdiğim projeler ile yapay zekâ, quant ve şirket değerleme üzerine çalışmalarımı yayınladığım blog.',
  yazar: 'Enes Parlak', // adını yazınca yazı sayfalarında ve RSS'te görünür
  github: 'https://github.com/Enesp4rl4k', // örn. 'https://github.com/kullanici'
  dil: 'tr',
} as const;

export const MENU = [
  { ad: 'Yazılar', yol: '/yazilar/' },
  { ad: 'Projeler', yol: '/projeler/' },
  { ad: 'Araçlar', yol: '/araclar/' },
  { ad: 'Etiketler', yol: '/etiket/' },
  { ad: 'Hakkında', yol: '/hakkinda/' },
] as const;

export const KATEGORILER = {
  'yapay-zeka': 'Yapay zekâ',
  quant: 'Quant',
  degerleme: 'Şirket değerleme',
  teknoloji: 'Teknoloji',
} as const;

export type Kategori = keyof typeof KATEGORILER;

// Finans yazılarının altında gösterilen uyarı.
export const FINANS_KATEGORILERI: Kategori[] = ['quant', 'degerleme'];
export const YASAL_UYARI =
  'Buradaki içerik kişisel araştırma ve eğitim amaçlıdır; yatırım tavsiyesi değildir.';

export const DURUMLAR = {
  aktif: 'Aktif',
  deneysel: 'Deneysel',
  tamamlandi: 'Tamamlandı',
} as const;

// GitHub Discussions üzerinden Giscus yorumları (etkinleştirmek için repoId/categoryId girin).
export const YORUMLAR = {
  etkin: false,
  repo: 'Enesp4rl4k/blog',
  repoId: '',
  category: 'Announcements',
  categoryId: '',
} as const;
