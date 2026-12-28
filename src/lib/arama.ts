export interface AramaKaydi {
  tur: 'yazi' | 'proje';
  baslik: string;
  ozet: string;
  url: string;
  kategori: string;
  etiketler: string[];
  tarih: string;
  icerik: string;
}

const TR_MAP: Record<string, string> = {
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

/** Türkçe karakterleri ve aksanları normalize ederek arama eşleşmesini kolaylaştırır. */
export function normTr(metin: string): string {
  return metin
    .replace(/[çÇğĞıIİöÖşŞüÜâÂîÎûÛ]/g, (ch) => TR_MAP[ch] ?? ch)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const onbellek = new Map<string, Promise<AramaKaydi[]>>();

export function indeksYukle(indeksUrl: string): Promise<AramaKaydi[]> {
  let istek = onbellek.get(indeksUrl);
  if (!istek) {
    istek = fetch(indeksUrl).then((res) => {
      if (!res.ok) throw new Error(`Arama indeksi yüklenemedi (${res.status})`);
      return res.json() as Promise<AramaKaydi[]>;
    });
    onbellek.set(indeksUrl, istek);
  }
  return istek;
}

export function araKayitlarda(
  kayitlar: AramaKaydi[],
  sorgu: string,
  turFiltre: 'hepsi' | 'yazi' | 'proje' = 'hepsi',
): AramaKaydi[] {
  const temiz = normTr(sorgu);
  const kelimeler = temiz ? temiz.split(' ').filter(Boolean) : [];

  const adaylar = kayitlar.filter((k) => turFiltre === 'hepsi' || k.tur === turFiltre);
  if (kelimeler.length === 0) return adaylar;

  const puanli: { kayit: AramaKaydi; puan: number }[] = [];

  for (const k of adaylar) {
    const baslik = normTr(k.baslik);
    const etiket = normTr(`${k.kategori} ${k.etiketler.join(' ')}`);
    const ozet = normTr(k.ozet);
    const icerik = normTr(k.icerik);

    let eslesti = true;
    let puan = 0;

    for (const kelime of kelimeler) {
      let kelimePuani = 0;
      if (baslik.includes(kelime)) {
        kelimePuani += baslik.startsWith(kelime) ? 12 : 8;
      }
      if (etiket.includes(kelime)) kelimePuani += 6;
      if (ozet.includes(kelime)) kelimePuani += 4;
      if (icerik.includes(kelime)) kelimePuani += 1;

      if (kelimePuani === 0) {
        eslesti = false;
        break;
      }
      puan += kelimePuani;
    }

    if (eslesti) puanli.push({ kayit: k, puan });
  }

  puanli.sort((a, b) => b.puan - a.puan);
  return puanli.map((x) => x.kayit);
}

/**
 * Arama sonuç satırı DOM öğesini güvenli şekilde oluşturur.
 * `secenekId` verilirse satır, arama penceresindeki listbox'ın seçeneği olur.
 */
export function sonucOgesiOlustur(kayit: AramaKaydi, aktif = false, secenekId?: string): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'arama-sonuc';
  if (aktif) li.dataset.aktif = 'true';

  const a = document.createElement('a');
  a.href = kayit.url;
  a.className = 'arama-sonuc-bag';

  if (secenekId) {
    li.id = secenekId;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(aktif));
    a.tabIndex = -1; // odak girdide kalır; satırlar ok tuşlarıyla gezilir
  }

  const ust = document.createElement('div');
  ust.className = 'arama-sonuc-ust';

  const tur = document.createElement('span');
  tur.className = 'etiket arama-tur';
  tur.dataset.tur = kayit.tur;
  tur.textContent = kayit.tur === 'yazi' ? 'Yazı' : 'Proje';
  ust.appendChild(tur);

  if (kayit.kategori) {
    const kat = document.createElement('span');
    kat.className = 'etiket';
    kat.textContent = kayit.kategori;
    ust.appendChild(kat);
  }

  if (kayit.tarih) {
    const tar = document.createElement('span');
    tar.className = 'etiket';
    tar.textContent = kayit.tarih;
    ust.appendChild(tar);
  }

  const baslik = document.createElement('strong');
  baslik.className = 'arama-sonuc-baslik';
  baslik.textContent = kayit.baslik;

  const ozet = document.createElement('p');
  ozet.className = 'arama-sonuc-ozet';
  ozet.textContent = kayit.ozet;

  a.append(ust, baslik, ozet);
  li.appendChild(a);
  return li;
}
