import type { APIRoute } from 'astro';
import { KATEGORILER, DURUMLAR } from '../site';
import { yazilariGetir, projeleriGetir, yol, tarihYaz, metinDuzlestir } from '../lib/icerik';
import type { AramaKaydi } from '../lib/arama';

export const GET: APIRoute = async () => {
  const [yazilar, projeler] = await Promise.all([yazilariGetir(), projeleriGetir()]);

  const kayitlar: AramaKaydi[] = [
    ...yazilar.map((y) => ({
      tur: 'yazi' as const,
      baslik: y.data.baslik,
      ozet: y.data.ozet,
      url: yol(`/yazilar/${y.id}/`),
      kategori: KATEGORILER[y.data.kategori],
      etiketler: y.data.etiketler,
      tarih: tarihYaz(y.data.tarih),
      icerik: metinDuzlestir(y.body).slice(0, 1200),
    })),
    ...projeler.map((p) => ({
      tur: 'proje' as const,
      baslik: p.data.ad,
      ozet: p.data.ozet,
      url: yol(`/projeler/${p.id}/`),
      kategori: DURUMLAR[p.data.durum],
      etiketler: p.data.teknolojiler,
      tarih: '',
      icerik: metinDuzlestir(p.body).slice(0, 800),
    })),
  ];

  return new Response(JSON.stringify(kayitlar), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
