import type { APIRoute } from 'astro';
import { KATEGORILER } from '../../../site';
import { yazilariGetir, tarihYaz, okumaSuresi, type Yazi } from '../../../lib/icerik';
import { ogKartUret } from '../../../lib/og';

export async function getStaticPaths() {
  const yazilar = await yazilariGetir();
  return yazilar.map((yazi) => ({
    params: { slug: yazi.id },
    props: { yazi },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { yazi } = props as { yazi: Yazi };
  const png = await ogKartUret({
    baslik: yazi.data.baslik,
    ozet: yazi.data.ozet,
    ustEtiket: KATEGORILER[yazi.data.kategori],
    altBilgi: `${tarihYaz(yazi.data.tarih)} · ${okumaSuresi(yazi.body)} dk okuma`,
  });

  return new Response(png as unknown as BodyInit, {
    headers: { 'Content-Type': 'image/png' },
  });
};
