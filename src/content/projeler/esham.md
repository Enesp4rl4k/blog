---
ad: "Esham"
ozet: "BIST, KAP bildirimleri, VİOP ve makro verileri her gün otomatik işleyip Türkçe piyasa raporları yayınlayan, yatırımcılara yönelik medya aracı."
durum: aktif
teknolojiler: ["Python", "Gemini API", "Next.js", "React", "Tailwind CSS", "GitHub Actions", "Flask"]
repo: "https://github.com/Enesp4rl4k/esham"
demo: "https://esham.pages.dev"
sira: 60
taslak: false
---

## Ne yapıyor

Esham, adını Osmanlıcada "hisse senetleri" anlamına gelen kelimeden alıyor. Türkiye piyasalarını takip eden bireysel yatırımcının her gün aynı kaynakları tek tek gezmesi gerekiyor: KAP bildirimleri, endeks verisi, ekonomik takvim, VİOP teminat durumu, halka arz belgeleri. Bu işi otomatikleştirmek için Esham'ı geliştirdim. Araç bu kaynaklardan veriyi topluyor, dil modeliyle özetleyip analiz ediyor ve sonucu bir web sitesinde rapor olarak yayınlıyor. Sabah bülteni, açılış ve kapanış notları, haftalık sektör rotasyonu ve halka arz analizleri bu şekilde üretiliyor.

Üretilen içerik yatırım tavsiyesi değildir; her raporda yasal uyarı yer alıyor.

## Nasıl çalışıyor

Proje, tek bir sözleşmeyle birbirine bağlı iki katmandan oluşuyor:

- **`bot/` (Python):** Kaynak modülleri (`sources/kap`, `sources/bist`, `sources/viop`, `sources/turib`, `sources/peer` ve diğerleri) veriyi çekiyor. `ai/` altındaki analizörler bu veriden yapılandırılmış JSON çıktı üretiyor. `pipeline` sabah raporunu, `news_stream` ise sürekli KAP taramasını yönetiyor.
- **`web/` (Next.js):** Bot her raporu bir JSON dosyası olarak yazıyor; site bu dosyaları okuyup statik sayfa, kategori listesi ve RSS beslemesi üretiyor. Veritabanı yok, içerik köprüsü dosya sistemi.

Önem verdiğim tasarım kararları:

1. **Önce süz, sonra modele gönder.** Yüzlerce sayfalık izahname doğrudan modele gitmiyor; `documents/sections` önce fiyat tespiti, iskonto, risk faktörleri gibi ilgili bölümleri ayıklıyor.
2. **KAP önem filtresi.** `sources/kap_filter` kural tabanlı, ağırlıklı bir anahtar kelime skorlayıcısı. Genel kurul çağrısı gibi rutin bildirimleri eliyor; Türkçe eklere dayanıklı olması için kök eşleştirme kullanıyor.
3. **Yayın öncesi denetim.** `evals/` içindeki kontroller (tavsiye kalıbı dedektörü, sayıların kaynak belgede geçip geçmediğine bakan dayanak kontrolü, biçim kontrolü ve LLM ile puanlama) hem CI kapısı hem de `guardrails` üzerinden yayın öncesi engel olarak çalışıyor.
4. **Zarif bozulma.** API anahtarı yoksa şablon tabanlı çıktı üretiliyor, bir veri kaynağı kırılırsa örnek veriyle devam ediliyor.
5. **Deterministik risk hesabı.** `risk/margin` VİOP teminat ve margin-call hesabını modelden bağımsız yapıyor.

Zamanlama iki şekilde çalışabiliyor: `scheduler` ile uzun ömürlü tek süreç ya da her işi kendi cron'unda çalıştıran GitHub Actions iş akışı. Rapor görselleri Pillow ile yerelde üretiliyor; aynı kart hem sosyal paylaşımda hem sayfa görselinde kullanılıyor. Ayrıca veriyi dil modeli istemcilerine açan bir MCP sunucusu ve tarımsal emtia tarafı için TÜRİB, TMO ve depolama backtest modülleri var.

## Durum ve sıradaki adımlar

Aktif olarak kullanıyorum; zamanlanmış iş akışı raporları otomatik üretip depoya işliyor. Bugün çalışan kısımlar:

- Günlük bültenler, KAP haber akışı ve halka arz belgelerinin otomatik analizi
- VİOP teminat izleme, sektör ve benzer şirket çarpan kıyası
- E-posta bülteni, halka arz takvimi sayfası, sağlık uç noktası ve acil durdurma anahtarı
- KAP filtresi, haber kuyruğu, VİOP ve TÜRİB modülleri için testler

Yol haritamda açık duran işler:

- Takasbank'ın kontrat bazlı teminat parametrelerinin canlı entegrasyonu; şu an erişim engeli nedeniyle bu kısım temsili değerlerle çalışıyor
- KAP eklerinden otomatik dosya çözümünün tamamlanması
- İçerik köprüsünün dosyalardan veritabanına taşınması; böylece anlık güncelleme ve arama mümkün olacak
