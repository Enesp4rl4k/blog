import rss from '@astrojs/rss';
import { SITE, KATEGORILER } from '../site.ts';
import { yazilariGetir, yol } from '../lib/icerik.ts';

export async function GET(context) {
  const yazilar = await yazilariGetir();
  // Site bir alt dizinden (örn. /blog/) sunuluyorsa kanal bağlantısı da onu içermeli.
  const site = new URL(import.meta.env.BASE_URL, context.site);

  return rss({
    title: SITE.ad,
    description: SITE.aciklama,
    site,
    trailingSlash: true,
    customData: `<language>${SITE.dil}</language>`,
    items: yazilar.map((yazi) => ({
      title: yazi.data.baslik,
      description: yazi.data.ozet,
      pubDate: yazi.data.tarih,
      author: SITE.yazar || undefined,
      categories: [KATEGORILER[yazi.data.kategori], ...yazi.data.etiketler],
      // yol() taban yolu ekler; @astrojs/rss bunu site kökenine göre tam adrese çevirir.
      link: yol(`/yazilar/${yazi.id}/`),
    })),
  });
}
