# Atölye

Kendi projelerimi ve yapay zekâ, quant, şirket değerleme üzerine yazılarımı yayınladığım kişisel blog. [Astro](https://astro.build) ile üretilen durağan (statik) bir sitedir; GitHub Pages üzerinde yayınlanır.

## Klasör yapısı

```
.github/workflows/deploy.yml   GitHub Pages yayın iş akışı
public/                        Olduğu gibi kopyalanan dosyalar (favicon vb.)
src/
  site.ts                      Site adı, slogan, yazar, menü, kategoriler
  content.config.ts            Yazı ve proje alanlarının şeması
  content/yazilar/             Yazılar (.md / .mdx)
  content/projeler/            Projeler (.md / .mdx)
  components/                  Bileşenler (ör. LineChart.astro)
  layouts/                     Sayfa şablonları
  pages/                       Sayfalar ve RSS akışı (rss.xml.js)
  lib/icerik.ts                İçerik yardımcıları
icerik-sablonu.md              Yeni yazı için hazır şablon
astro.config.mjs               Astro ayarları
```

## Yerelde çalıştırma

Node 22 veya üstü gerekir.

```sh
npm install
npm run dev
```

Site `http://localhost:4321` adresinde açılır. Yayın çıktısını denemek için:

```sh
npm run build
npm run preview
```

## Yeni yazı eklemek

`src/content/yazilar/` içine bir dosya ekleyin. Dosya adı yazının adresi olur: `faiz-ve-degerleme.md` → `/yazilar/faiz-ve-degerleme/`. Dosya adında Türkçe karakter ve boşluk kullanmayın. En kolayı, proje kökündeki `icerik-sablonu.md` dosyasını kopyalayıp düzenlemektir.

Dosyanın başındaki alanlar:

```yaml
---
baslik: "Yazının başlığı"
ozet: "Listelerde ve RSS'te görünen bir iki cümlelik özet."
tarih: 2026-11-22
guncelleme: 2026-12-01      # isteğe bağlı
kategori: quant             # yapay-zeka | quant | degerleme | teknoloji
etiketler: [faktör, python] # isteğe bağlı
proje: quantlab             # isteğe bağlı (src/content/projeler/ içindeki dosya adı)
gorsel: /og-default.png     # isteğe bağlı (sosyal paylaşım görseli)
taslak: false               # isteğe bağlı
---
```

- `baslik`, `ozet`, `tarih` ve `kategori` zorunludur. `kategori` yalnızca şu dört değerden biri olabilir: `yapay-zeka`, `quant`, `degerleme`, `teknoloji`.
- `taslak: true` olan yazı yerelde (`npm run dev`) görünür; yayınlanan sitede ve RSS'te görünmez.
- `quant` ve `degerleme` yazılarının altına yatırım tavsiyesi uyarısı kendiliğinden eklenir.

**.md mi, .mdx mi?** Düz metin, formül ve kod için `.md` yeterlidir. Yazının içinde bileşen (ör. grafik) kullanacaksanız `.mdx` uzantısını seçin.

**Formül.** Satır içi formül `$…$`, ayrı satırda formül `$$…$$` ile yazılır:

```md
Sharpe oranı $S = \frac{R_p - R_f}{\sigma_p}$ ile hesaplanır.

$$
DCF = \sum_{t=1}^{n} \frac{FCF_t}{(1 + r)^t}
$$
```

**Kod bloğu.** Üç ters tırnak ve dil adıyla açılır; renklendirme kendiliğinden yapılır:

````md
```python
getiri = fiyat.pct_change().dropna()
```
````

**Grafik (yalnızca .mdx).** Başlık alanlarının hemen altında bileşeni içe aktarın, sonra istediğiniz yerde kullanın:

```mdx
import LineChart from '../../components/LineChart.astro'

<LineChart
  baslik="Kümülatif getiri"
  etiketler={['2022', '2023', '2024', '2025']}
  seriler={[
    { ad: 'Strateji', veri: [100, 112, 131, 150] },
    { ad: 'Endeks', veri: [100, 108, 119, 127] },
  ]}
  birim="TL"
  kaynak="Kendi hesaplamam"
/>
```

`baslik`, `seriler` (`{ ad, veri }` listesi) ve `etiketler` zorunlu; `birim` ve `kaynak` isteğe bağlıdır. Her serideki değer sayısı etiket sayısıyla aynı olmalıdır.

Sütun grafik (`BarChart.astro`) ve not kutusu (`NotKutusu.astro`) da `.mdx` yazılarda kullanılabilir; çalışan örnekler `src/content/yazilar/bicim-rehberi.mdx` içindedir.

## Arama, etiketler ve yorumlar

- **Site içi arama:** Üst menüdeki arama düğmesi veya `Ctrl+K` / `/` kısayolu ile anlık arama penceresi açılır. Tam sayfa arama `/ara/` adresindedir.
- **Etiket arşivi:** Yazılardaki etiketler tıklanabilir; tüm etiketler `/etiket/` sayfasında listelenir.
- **Yorumlar (Giscus):** İstenirse `src/site.ts` içindeki `YORUMLAR` nesnesine GitHub Discussions `repoId` ve `categoryId` bilgileri girilip `etkin: true` yapılarak açılabilir.

> **Dikkat: yazılar arası bağlantılar göreli olmalı.** Site bir alt dizinden (ör. `kullanici.github.io/blog/`) sunulabildiği için markdown içinde başka bir yazıya `/yazilar/diger-yazi/` diye değil, `../diger-yazi/` diye bağlantı verin: `[önceki yazı](../diger-yazi/)`.

## Yeni proje eklemek

`src/content/projeler/` içine bir `.md` ya da `.mdx` dosyası ekleyin:

```yaml
---
ad: "Projenin adı"
ozet: "Ne işe yaradığını anlatan kısa açıklama."
durum: aktif                  # aktif | deneysel | tamamlandi (varsayılan: aktif)
teknolojiler: [Python, DuckDB]
repo: "https://github.com/kullanici/proje"   # isteğe bağlı
demo: "https://ornek.com"                    # isteğe bağlı; yazılırsa ürün ana sayfada "yayında" diye listelenir
sira: 10                      # küçük olan önce listelenir (varsayılan: 100)
taslak: false
---
```

`ad` ve `ozet` zorunludur. Alanların altına projeyi anlatan metni yazabilirsiniz.

## Site adı, yazar ve menü

Hepsi `src/site.ts` dosyasındadır: `SITE` (ad, slogan, açıklama, yazar, GitHub adresi), `MENU` (üst menü) ve `KATEGORILER` (kategori adları). Yeni bir kategori eklerseniz `src/content.config.ts` içindeki `kategori` listesine de ekleyin.

## GitHub Pages'te yayınlama

1. GitHub'da yeni bir depo oluşturun. Site adresi `kullanici.github.io/depo-adi/` olur; depoya `kullanici.github.io` adını verirseniz site doğrudan `kullanici.github.io` adresinde açılır.
2. Projeyi `main` dalına gönderin:

   ```sh
   git init -b main
   git add .
   git commit -m "İlk sürüm"
   git remote add origin https://github.com/kullanici/depo-adi.git
   git push -u origin main
   ```

3. Depoda **Settings → Pages → Build and deployment → Source** alanını **GitHub Actions** yapın.
4. **Actions** sekmesinde "GitHub Pages'e yayınla" iş akışının bitmesini bekleyin; site adresi iş akışının özetinde görünür. Kaynak ayarını ilk gönderimden sonra yaptıysanız iş akışını aynı sekmeden **Run workflow** ile yeniden çalıştırın.

Bundan sonra `main` dalına yapılan her gönderim siteyi kendiliğinden yeniler.

Site adresini ve alt dizini (taban yolunu) iş akışı GitHub'dan okuyup derlemeye `SITE_URL` ve `BASE_PATH` olarak verir; elle bir şey ayarlamanız gerekmez. Site haritası (`sitemap-index.xml`) ve RSS akışı (`rss.xml`) da bu adrese göre üretilir.

**Özel alan adı.** **Settings → Pages → Custom domain** alanına alan adınızı yazın ve alan adı sağlayıcınızda DNS kaydını GitHub belgelerindeki gibi tanımlayın. Sonraki yayında adres ve taban yolu kendiliğinden yeni alan adına göre ayarlanır; `CNAME` dosyası eklemeniz gerekmez.
