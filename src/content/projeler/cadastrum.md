---
ad: "Cadastrum"
ozet: "Türkiye'de arsa ve tarla inceleyenler için parsel, imar, risk ve emsal verisini tek panelde toplayan Chrome eklentisi, API ve web sitesi."
durum: aktif
teknolojiler: ["TypeScript", "React", "Chrome MV3", "Cloudflare Workers", "D1", "Hono", "Astro"]
demo: "https://cadastrum.com.tr"
sira: 10
taslak: false
---

## Ne yapıyor

Bir arsayı ya da tarlayı incelerken bilgi dağınık duruyor: parsel sınırı bir yerde, imar durumu başka bir yerde, deprem ve taşkın verisi başka kaynaklarda, emsal ilanlar ise ilan sitelerinde. Cadastrum'u bu parçaları tek ekranda görmek için geliştirdim. Haritada bir parsele tıkladığımda ada/parsel, alan ve nitelik bilgisi, imar değerleri (TAKS, KAKS, emsal, kat), çevredeki yol ve tesis mesafeleri, eğim, deprem, taşkın, heyelan, toprak ve iklim verileri ile mahalle bazlı bir TL/m² fiyat bandı yan panelde açılıyor.

Araç bir ekspertiz raporu üretmiyor ve al/sat kararı vermiyor. Amacı piyasa bandını, riskleri, verinin kaynağını ve bilinmeyenleri göstermek; bilinmeyen bir madde olumlu sayılmıyor.

## Nasıl çalışıyor

Proje üç parçadan oluşuyor:

- **Chrome eklentisi** (`src/`): MV3 yan paneli; React, TypeScript, Tailwind ve MapLibre GL ile yazıldı. Sorgu sonuçları Dexie üzerinden IndexedDB'de önbelleğe alınıyor.
- **Backend** (`backend/api/`): Cloudflare Workers üzerinde Hono ile yazılmış bir REST API. Veriler D1'de (SQLite) duruyor, zamanlanmış görevler cron ile çalışıyor.
- **Web sitesi** (`site/`): Astro ile üretilen, Cloudflare Pages'te yayınlanan harita, sorgu ve il/ilçe fiyat sayfaları.

Parsel değiştiğinde `analiz-orkestrator.ts` veri katmanlarını paralel olarak çekiyor: TKGM parsel bilgisi, e-Plan imar verisi, Overpass (OSM) çevre analizi, Open-Meteo eğim verisi, AFAD ve GloFAS risk verileri. Paneldeki her kart `katmanlar.ts` içinde tanımlı bir katmana bağlı; hangi katmanların görüneceğini kullanıcı seçiyor, verisi olmayan kart hiç çizilmiyor.

Fiyat tarafında `fiyat-tahmin.ts` mahalle taban fiyatını, emsal ilanları ve çevre sinyallerini birleştiriyor. Düzeltmeler `carpan-zinciri.ts` içindeki saf fonksiyonlardan geçiyor ve toplam sapma bir üst sınırla kısıtlanıyor. Gösterilen aralık elle ayarlanmış katsayılardan değil, ayrılmış test verisinde ölçülen hata dağılımından geliyor (`aralik-kalibrasyon.ts`). Fiyat motoruna dokunan her değişikliği `npm run backtest:real` ile ölçüyorum; olumsuz çıkan deneylerin sonuçlarını silmeden saklıyorum.

Yapay zekâ destekli uygunluk analizi backend üzerinden Gemini ile, yedek olarak Groq üzerindeki Llama ile çalışıyor. Depoda ayrıca aynı veriyi yapay zekâ asistanlarına açmayı amaçlayan bir MCP paketi bulunuyor.

## Durum ve sıradaki adımlar

Eklentinin 0.6.0 sürümü Chrome Web Store'da, site ve API yayında; API hâlâ beta olarak işaretli. Eklenti ve backend için ayrı test paketleri var, CI her değişiklikte denetim, test ve gizli anahtar taramasını çalıştırıyor.

Bilinen eksikler:

- Fiyat bandı geniş: arsa için yüzde 50'lik aralık bile tahminin kabaca 0,79 ile 1,70 katı arasında kalıyor.
- Bazı ilçelerde arsa ve tarla için hiç emsal ilan verisi yok.
- Gerçek satış fiyatı için geri bildirim akışı hazır, ancak son ölçümde henüz kayıt birikmemişti.
- Mahalle düzeyinde nüfus verisi eksik; sit, orman ve mera gibi kısıtlar şimdilik metin eşleştirmeyle sezgisel olarak tespit ediliyor.
- Getiri hesabı konut ve kira odaklı varsayımlara dayanıyor; arsa ve tarla için güvenilir varsayımlar bulunana kadar bu kısmı kesin sonuç gibi sunmuyorum.

Sıradaki planlı iş, ilanı, parseli, notları ve tarihli analiz görüntüsünü tek yerde tutan bir taşınmaz inceleme dosyası. Ondan önce mevcut fiyat ve imar verisinin doğruluğunu kabul ölçütleriyle sınamaya devam ediyorum.
