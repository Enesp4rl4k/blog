---
ad: "bist-quant"
ozet: "BIST için gün sonu sinyallerini risk kontrolünden geçirip dahili kâğıt portföyde sınayan, canlı emir göndermeyen kişisel araştırma platformu."
durum: deneysel
teknolojiler: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "pandas", "React", "Pine Script"]
sira: 30
taslak: false
---

## Ne yapıyor

Bir alım satım fikrinin işlem maliyetlerinden sonra gerçekten bir avantaj taşıyıp taşımadığını, para riske atmadan ölçmek istiyordum. Bu platformu bunun için geliştirdim: Borsa İstanbul'da kapanışı onaylanmış günlük barlardan sinyal üretiyor, her sinyali risk kurallarından geçiriyor ve sonucu dahili bir kâğıt portföye işliyor.

Sistem yalnızca kâğıt üzerinde işlem yapıyor. Aracı kuruma hiçbir canlı emir gitmiyor; varsayılan emir kapısı (`NoOpExecutionPort`) her canlı isteği reddediyor. TradingView'i grafik ve alarm kaynağı olarak kullanıyorum, gerçek bir işlem yapılacaksa o karar ve uygulama elle, platformun dışında kalıyor. Burada anlatılanlar yöntem ve araçtır, yatırım tavsiyesi değildir.

## Nasıl çalışıyor

Akış tek yönlü ve her adımı kayıt altında:

1. **Sinyal girişi:** Pine Script ile yazdığım TOMA göstergesi (açılış fiyatları üzerinde hareketli ortalama ve iz süren bant) TradingView alarmı olarak FastAPI'deki webhook'a düşüyor. Aynı mantığın Python karşılığı `TomaStrategyAdapter` içinde duruyor ve ikisinin aynı sonucu verdiğini eşlik testleriyle kontrol ediyorum.
2. **Değişmez defter:** `ImmutableLedger` ham mesajı, sinyali, risk kararını, kâğıt emri, gerçekleşmeyi ve pozisyonu sırayla saklıyor. Yerelde SQLite, Docker kurulumunda PostgreSQL kullanıyorum; şema Alembic ile yönetiliyor.
3. **Risk ve boyutlama:** `RiskGovernor` bayat veri, genel duraklatma ve düşüş merdiveni gibi kontrolleri yapıyor; reddettiği sinyalin nedenini kodlu olarak yazıyor. `PositionSizer` pozisyon büyüklüğünü belirliyor.
4. **Kâğıt gerçekleşme:** `t` günü kapanışında oluşan sinyal, bir sonraki seansın açılışında dolduruluyor. `BistCostModel` komisyon, BSMV, makas ve kaymayı fiyata ekliyor. Bu işi ayrı bir worker süreci yapıyor.
5. **Masa ekranı:** React ve Vite ile yazılmış küçük bir arayüz sinyalleri, risk kararlarını ve kâğıt pozisyonları gösteriyor.

Araştırma tarafında walk-forward pencereleri, purged k-fold, blok bootstrap, deflated Sharpe ve PBO hesapları var. Her strateji önce yazılı bir hipotez olarak kaydediliyor, parametreleri kilitleniyor ve `draft → backtest → shadow → paper → proven` aşamalarından geçmeden ilerleyemiyor. TOMA dışında VİOP baz (spot–vadeli) taraması ve düşük oynaklık stratejisi için de adaptörler yazdım.

## Durum ve sıradaki adımlar

- Webhook'tan kâğıt gerçekleşmeye kadar olan hat çalışıyor; takvim, risk, boyutlama, defter ve kâğıt motoru için pytest testleri ve bir GitHub Actions iş akışı var.
- TOMA hipotezi hâlâ taslak aşamasında ve kâğıt örneklem bekliyor. Durdurma kurallarına göre en az 30 kapanmış kâğıt işlem birikmeden bir sonuca varmayacağım.
- Canlı emir yolu bilerek kapalı. Bir aracı kurum adaptörü yazmadan önce tamamlanması gereken kontrol listesinin (emir API'si, hız limitleri, saat eşitleme, acil durdurma yolu) hiçbir maddesi henüz işaretli değil.
- `alpha_engine` ve `backtest_engine` klasörleri ile kökteki tarama betikleri eski araştırma prototipleri olarak yerinde duruyor; TOMA adaptörü hâlâ oradaki motoru sarıyor.
