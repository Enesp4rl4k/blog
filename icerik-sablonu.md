# İçerik şablonları

Yeni yazı ve proje eklerken kopyalanacak şablonlar. Alanların tanımı `src/content.config.ts` dosyasındadır; orada olmayan bir alan ya da izin verilmeyen bir değer derlemeyi durdurur.

## Yazı

Dosya yeri: `src/content/yazilar/dosya-adi.md`. Dosya adı adresin son parçası olur; küçük harf, Türkçe karaktersiz ve tireli yaz (örnek: `sharpe-orani-notlari.md`). Grafik bileşeni ya da başka bir bileşen kullanacaksan uzantı `.mdx` olmalı.

```md
---
baslik: "Yazının başlığı"
ozet: "Listelerde ve arama sonuçlarında görünen bir iki cümlelik özet."
tarih: 2026-11-22
guncelleme: 2026-12-01
kategori: quant
etiketler: ["etiket-bir", "etiket-iki"]
proje: quantlab
taslak: true
---

Giriş paragrafı: yazı hangi soruya bakıyor, sonuç ne.

## Yöntem

## Varsayımlar

## Sonuç

## Sınırlar ve açık sorular
```

| Alan | Zorunlu | İzin verilen değer |
| :--- | :---: | :--- |
| `baslik` | evet | Metin |
| `ozet` | evet | Metin |
| `tarih` | evet | Tarih, `YYYY-AA-GG` biçiminde |
| `guncelleme` | hayır | Tarih, `YYYY-AA-GG`; yazıyı sonradan değiştirdiysen ekle, yoksa satırı sil |
| `kategori` | evet | `yapay-zeka`, `quant`, `degerleme`, `teknoloji` değerlerinden biri |
| `etiketler` | hayır | Metin listesi; yazılmazsa boş liste |
| `proje` | hayır | İlgili projenin dosya adı (ör. `quantlab`); yazı ile proje arasında çift yönlü bağlantı kurar |
| `gorsel` | hayır | Sosyal paylaşım (`og:image`) görsel yolu veya tam URL |
| `onecikan` | hayır | `true` ya da `false`; yazılmazsa `false` |
| `taslak` | hayır | `true` ya da `false`; yazılmazsa `false`. `true` iken yazı yayınlanan sitede görünmez |

`quant` ve `degerleme` kategorisindeki yazıların altına yatırım tavsiyesi olmadığına dair uyarı otomatik eklenir.

## Proje

Dosya yeri: `src/content/projeler/dosya-adi.md`.

```md
---
ad: "Projenin adı"
ozet: "Projenin ne yaptığını anlatan bir iki cümle."
durum: aktif
teknolojiler: ["Python", "Astro"]
repo: "https://ornek.com/kullanici/proje"
demo: "https://ornek.com"
sira: 10
taslak: true
---

## Ne yapıyor

## Nasıl çalışıyor

## Durum ve sıradaki adımlar
```

| Alan | Zorunlu | İzin verilen değer |
| :--- | :---: | :--- |
| `ad` | evet | Metin |
| `ozet` | evet | Metin |
| `durum` | hayır | `aktif`, `deneysel`, `tamamlandi` değerlerinden biri; yazılmazsa `aktif` |
| `teknolojiler` | hayır | Metin listesi; yazılmazsa boş liste |
| `repo` | hayır | Tam adres (`https://` ile başlayan); yoksa satırı sil |
| `demo` | hayır | Tam adres (`https://` ile başlayan); yoksa satırı sil |
| `sira` | hayır | Sayı; küçük olan listede önce gelir, yazılmazsa `100` |
| `taslak` | hayır | `true` ya da `false`; yazılmazsa `false` |

## MDX yazarken dikkat

- Düz metinde süslü parantez ve küçüktür işareti bileşen söz dizimi sayılır. Bunları formülün ya da ters tırnaklı kodun içinde kullan.
- Satır içi formül tek dolar işareti, ayrı satırdaki formül çift dolar işareti arasına yazılır.
- Grafik için: `import LineChart from '../../components/LineChart.astro';` veya `import BarChart from '../../components/BarChart.astro';` satırını üst bilgi bloğunun hemen altına ekle.
- Not/uyarı kutusu için: `import NotKutusu from '../../components/NotKutusu.astro';` (`tur`: `not | ipucu | uyari | varsayim`). Çalışan örnekler `src/content/yazilar/bicim-rehberi.mdx` dosyasında.
