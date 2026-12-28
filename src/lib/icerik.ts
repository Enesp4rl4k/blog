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
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

export function okumaSuresi(govde: string | undefined): number {
  const kelime = (govde ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(kelime / 200));
}

const TR_HARF_HARITASI: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  I: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
  â: 'a',
  Â: 'a',
  î: 'i',
  Î: 'i',
  û: 'u',
  Û: 'u',
};

/** Türkçe karakterleri güvenli biçimde URL dostu etiket slug'ına çevirir. */
export function etiketSlug(etiket: string): string {
  return etiket
    .replace(/[çÇğĞıIİöÖşŞüÜâÂîÎûÛ]/g, (ch) => TR_HARF_HARITASI[ch] ?? ch)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface EtiketBilgisi {
  ad: string;
  slug: string;
  sayi: number;
}

/** Yayındaki yazılardan tüm etiketleri tekilleştirip kullanım sayısına göre sıralar. */
export async function etiketleriGetir(): Promise<EtiketBilgisi[]> {
  const yazilar = await yazilariGetir();
  const harita = new Map<string, EtiketBilgisi>();
  for (const yazi of yazilar) {
    const gorulen = new Set<string>();
    for (const etiket of yazi.data.etiketler) {
      const slug = etiketSlug(etiket);
      if (!slug || gorulen.has(slug)) continue;
      gorulen.add(slug);
      const mevcut = harita.get(slug);
      if (mevcut) {
        mevcut.sayi += 1;
      } else {
        harita.set(slug, { ad: etiket, slug, sayi: 1 });
      }
    }
  }
  return [...harita.values()].sort((a, b) => b.sayi - a.sayi || a.ad.localeCompare(b.ad, 'tr'));
}

/** Verilen etiket slug'ına sahip yazıları ve görünen etiket adını döner. */
export async function etiketeGoreYazilar(slug: string): Promise<{ ad: string; yazilar: Yazi[] } | null> {
  const yazilar = await yazilariGetir();
  let ad: string | null = null;
  const eslesenler = yazilar.filter((yazi) =>
    yazi.data.etiketler.some((etiket) => {
      if (etiketSlug(etiket) !== slug) return false;
      if (!ad) ad = etiket;
      return true;
    }),
  );
  if (!ad) return null;
  return { ad, yazilar: eslesenler };
}

/** Ortak proje, etiket ve kategori üzerinden ilgili yazıları puanlayıp döner. */
export async function ilgiliYazilariGetir(hedef: Yazi, limit = 3): Promise<Yazi[]> {
  const yazilar = await yazilariGetir();
  const hedefEtiketler = new Set(hedef.data.etiketler.map(etiketSlug).filter(Boolean));

  const puanli = yazilar
    .filter((y) => y.id !== hedef.id)
    .map((y) => {
      let puan = 0;
      if (hedef.data.proje && y.data.proje === hedef.data.proje) puan += 4;
      for (const e of y.data.etiketler) {
        if (hedefEtiketler.has(etiketSlug(e))) puan += 3;
      }
      if (y.data.kategori === hedef.data.kategori) puan += 1;
      return { yazi: y, puan };
    })
    .filter((item) => item.puan > 0)
    .sort((a, b) => b.puan - a.puan || b.yazi.data.tarih.valueOf() - a.yazi.data.tarih.valueOf());

  return puanli.slice(0, limit).map((item) => item.yazi);
}

/** Belirli bir projeyle ilişkilendirilmiş yayındaki yazıları döner. */
export async function projeyeGoreYazilar(projeId: string): Promise<Yazi[]> {
  const yazilar = await yazilariGetir();
  return yazilar.filter((y) => y.data.proje === projeId);
}

/** Arama indeksi için Markdown/MDX gövdesini düz metne indirger. */
export function metinDuzlestir(markdown: string | undefined): string {
  if (!markdown) return '';
  return markdown
    .replace(/^import\s+.*$/gm, ' ')
    .replace(/^export\s+(?:const|let|var|function)\s+.*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(?:#{1,6}|>|-|\*|\+|\d+\.)\s+/gm, ' ')
    .replace(/[*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
