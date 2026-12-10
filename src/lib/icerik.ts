import { getCollection, type CollectionEntry } from 'astro:content';

export type Yazi = CollectionEntry<'yazilar'>;
export type Proje = CollectionEntry<'projeler'>;

// Taslaklar yalnızca yerel geliştirmede görünür.
const yayinda = (taslak: boolean) => (import.meta.env.PROD ? !taslak : true);

export async function yazilariGetir(): Promise<Yazi[]> {
  const hepsi = await getCollection('yazilar', ({ data }) => yayinda(data.taslak));
  return hepsi.sort((a, b) => b.data.tarih.valueOf() - a.data.tarih.valueOf());
}

export async function projeleriGetir(): Promise<Proje[]> {
  const hepsi = await getCollection('projeler', ({ data }) => yayinda(data.taslak));
  return hepsi.sort((a, b) => a.data.sira - b.data.sira || a.data.ad.localeCompare(b.data.ad, 'tr'));
}

// GitHub Pages alt dizininde de çalışan iç bağlantı: yol('/yazilar/')
export function yol(p: string): string {
  const taban = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${taban}${p.startsWith('/') ? p : `/${p}`}`;
}

export function tarihYaz(d: Date): string {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

export function okumaSuresi(govde: string | undefined): number {
  const kelime = (govde ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(kelime / 200));
}
