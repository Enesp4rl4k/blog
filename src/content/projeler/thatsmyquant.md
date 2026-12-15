---
ad: "ThatsMyQuant"
ozet: "OKX kripto piyasaları için .NET 9 worker servisi, WPF kontrol paneli ve DPAPI anahtar kasasıyla çalışan, EdgeLab sözleşmelerini uygulayan yürütme motoru."
durum: aktif
teknolojiler: ["C#", ".NET 9", "WPF", "SQLite", "PostgreSQL", "Prometheus", "OKX API"]
repo: "https://github.com/Enesp4rl4k/ThatsMyQuant"
sira: 25
taslak: false
---

## Ne yapıyor

ThatsMyQuant, [EdgeLab](../quantlab/) tarafında istatistiksel doğrulamadan geçen strateji ve sinyal sözleşmelerini OKX sürekli vadeli (demo veya canlı) piyasasında uygulamak için geliştirdiğim .NET 9 tabanlı yürütme motoru. Araştırma ile emir iletimini bilerek ayırdığım için EdgeLab hiçbir zaman borsaya bağlanmıyor; ThatsMyQuant ise strateji keşfi yapmıyor, yalnızca ön kayıtlı kuralları ve atomik sinyal sözleşmelerini risk kapılarından geçirip yürütüyor.

Şu an desteklenen birincil çalışma yolu kâğıt işlem (`paper`) modu. Canlı mod da aynı kimlik doğrulama ve risk kontrollerinin arkasında tutuluyor.

## Nasıl çalışıyor

Çözüm 6 katmandan oluşuyor:

- **`01_Services`:** Ana worker (`ThatsMyQuant.Bot`), imzalı webhook girişini alan `Listener.Api` (HMAC `TMQ_WEBHOOK_SECRET`), emir yürütme servisi `Execution.Worker` ve `Gateway.Api`.
- **`02_Core` ve `06_Contracts`:** Alan kuralları, uygulama mantığı ve katmanlar arası ortak sözleşmeler.
- **`03_Infrastructure`:** SQLite (ve Postgres geçişine hazır şema) kalıcılığı, OKX REST/WebSocket borsa adaptörleri ve isteğe bağlı yardımcı analiz katmanı.
- **`04_UI`:** Operatör kontrol merkezi olan WPF `Dashboard` ve güvenli başlatıcı `Launcher`.
- **`05_Tests`:** Çekirdek motor ve arayüz için birim ve entegrasyon testleri.

Güvenlik tarafında borsa anahtarları repoya konulmuyor; yerel makinede Windows DPAPI ile şifrelenmiş ikili dosyalar (`exchange_credentials.dpapi`) olarak saklanıyor. Etkileşimli Windows oturumunda `Launcher` üzerinden şifre çözülmeden doğrudan `dotnet run` ile kâğıt modunu başlatmaya çalışıldığında worker güvenlik gereği çıkış kodu `78` ile durmayı tercih ediyor. Gözlemlenebilirlik için Prometheus `/metrics` uç noktası, sağlık kontrolleri, Grafana pano şablonu ve acil pozisyon kapatma (`Kill-OkxPositions.ps1`) ile izleme betikleri bulunuyor.

## Durum ve sıradaki adımlar

Kâğıt işlem hattı, DPAPI başlatıcısı, Prometheus metrikleri ve Windows CI iş akışı çalışıyor. Ön kayıtlı kurallarla çalışan, henüz doğrulanmamış iki kâğıt işlem stratejisi (`Funding-Long`, `N=200` durdurma kuralı ve 4 saatlik `Pairs-Long`, `N=50`) sabit eşiklerle izleniyor; test ortasında eşik değiştirmek istatistiksel doğrulamayı bozacağı için yasak.

- EdgeLab'in tek varlıklı yapıcı emir (`maker_fill_test_dow`) dolum oranı testi için `HybridMode` kablolaması tamamlandı; canlıya geçiş kararı bu dolum oranı ölçümüne bağlı.
- Uzun vadeli kalıcılık için SQLite'tan PostgreSQL'e geçiş belgelenmiş durumda, canlı sermaye öncesi hazırlık denetimleri açık duruyor.
