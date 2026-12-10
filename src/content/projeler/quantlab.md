---
ad: "EdgeLab"
ozet: "Kripto vadeli işlemler için strateji hipotezlerini ön kayıtla test edip istatistiksel doğrulamadan geçiren kişisel araştırma altyapım."
durum: aktif
teknolojiler: ["Python", "pandas", "statsmodels", "arch", "ccxt", "Parquet", "Click"]
sira: 20
taslak: false
---

## Ne yapıyor

EdgeLab, kripto sürekli vadeli (perpetual) piyasalarında bir işlem fikrinin gerçekten işe yarayıp yaramadığını sınamak için geliştirdiğim araştırma ve doğrulama altyapısı. Deposunun adı Quantlab, içindeki Python paketi `edgelab`. Çözmeye çalıştığım sorun şu: aynı veride yeterince deneme yapınca şans eseri iyi görünen bir strateji mutlaka çıkar. Bu yüzden araç, fikri koda döküp geriye dönük test etmekle yetinmiyor; sonucu çoklu deneme düzeltmeleri ve maliyet varsayımlarıyla birlikte değerlendirip "kabul" ya da "ret" kararı üretiyor.

Araştırmayı emir iletiminden bilerek ayırdım. EdgeLab yalnızca doğrulanmış sinyal ve sözleşme dosyaları yazıyor; emirleri ayrı bir bot bu dosyaları okuyarak veriyor. İletişim tek yönlü. Bu sayfadaki hiçbir şey yatırım tavsiyesi değildir.

## Nasıl çalışıyor

- **Veri:** `data.py`, ccxt üzerinden OKX, Bybit ve Binance geçmiş verisini çekip Parquet olarak önbelleğe alıyor. Zamanlanmış toplayıcı betikler fonlama oranı, açık pozisyon, likidasyon, emir defteri ve Deribit opsiyon verisi biriktiriyor.
- **Hipotezler:** Her fikir `edgelab/hypotheses/` altında ayrı bir modül ve komut satırı bunları kayıt defterinden kendiliğinden buluyor. Fonlama, baz, kırılım, çift işlemi ve kesitsel momentum aileleri var.
- **Geriye dönük test:** `backtest.py` vektörleştirilmiş bir motor. Karar kapanmış mumda veriliyor, getiri bir sonraki mumdan alınıyor; komisyon ve fonlama ödemeleri modele dahil.
- **Doğrulama:** `validation.py`, `walkforward.py`, `cv.py`, `pbo.py` ve `stats/` altındaki modüller walk-forward, deflated Sharpe, blok bootstrap, permütasyon testi ve aşırı uyum olasılığı hesaplıyor. `gates/multilevel.py` sonuçları üç kademeli eşiklerle sınıflandırıyor. Araştırma betiklerinde `arch` kütüphanesiyle Hansen SPA ve StepM testleri, o güne kadar denenen bütün varyantlar üzerinden çalışıyor.
- **Ön kayıt:** Her çalışmadan önce `hypotheses/` klasörüne hipotezi, eşikleri ve tek seferlik test koşulunu yazan bir `PREREG_` dosyası, ardından bir `RESULTS_` dosyası ekliyorum. Reddedilen fikirler `REJECTED/` altında otopsi notlarıyla duruyor. Ayrılmış son dönem verisi kod düzeyinde kilitli.
- **Çıktı:** `contract.py` sürümlü bir JSON sözleşme şeması tanımlıyor; sinyal betikleri hedef ağırlıkları `signals/` altına atomik olarak yazıyor.
- **İzleme:** `decay.py` kayan pencerede bozulmayı takip ediyor. Gölge kâğıt defteri, botun stratejilerini gerçek piyasa fiyatlarıyla işaretliyor; çünkü demo hesabın fiyatlarının canlı piyasadan saptığını gördüm.

Komut satırı Click ile yazılı, isteğe bağlı bir Streamlit paneli de var.

## Durum ve sıradaki adımlar

Projeyi aktif olarak geliştiriyorum. Çekirdek motor, doğrulama katmanı, sinyal üretimi ve veri toplayıcılar çalışıyor; `tests/` altında bu modüllerin pytest testleri var.

- Son çalışmalarım opsiyon akışı ve opsiyon satıcılarının gamma pozisyonu üzerineydi. İkisi de kendi ön kayıtlı testlerini geçemedi ve benimsenmedi.
- Footprint ve hacim profili tabanlı kurulumların değerlendirmesi ön kayıtlı; test örneklemi belirlenen tarihten önce kullanılmayacak.
- Makalelerden fikir çıkaran keşif hattında (arXiv taraması, LLM ile özet çıkarma, DuckDB kuyruğu) çıkarım aşaması hazır. Aday üretimi ve otomatik test aşaması henüz iskelet halinde.
- Botun işlem kayıtlarını bozulma takibine geri besleyen döngü yol haritasında açık duruyor.
- README ilk sürümü anlatıyor; sonradan eklenen modüllerin çoğunu henüz belgelemedim.
