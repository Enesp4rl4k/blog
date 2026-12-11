import type { APIRoute } from 'astro';
import { DURUMLAR } from '../../../site';
import { projeleriGetir, type Proje } from '../../../lib/icerik';
import { ogKartUret } from '../../../lib/og';

export async function getStaticPaths() {
  const projeler = await projeleriGetir();
  return projeler.map((proje) => ({
    params: { slug: proje.id },
    props: { proje },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { proje } = props as { proje: Proje };
  const tekn = proje.data.teknolojiler.slice(0, 3).join(' · ');
  const png = await ogKartUret({
    baslik: proje.data.ad,
    ozet: proje.data.ozet,
    ustEtiket: `Proje · ${DURUMLAR[proje.data.durum]}`,
    altBilgi: tekn || 'Yazılım projesi',
  });

  return new Response(png as unknown as BodyInit, {
    headers: { 'Content-Type': 'image/png' },
  });
};
