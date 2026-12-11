---
ad: "BIST Trader MCP"
ozet: "Claude ve diğer dil modeli ajanları için TCMB EVDS, KAP, BIST, VİOP, opsiyon matematiği ve TradingView çizim araçlarını tek arayüzde toplayan açık kaynak MCP sunucusu."
durum: aktif
teknolojiler: ["Python", "MCP", "Playwright", "pandas", "NumPy", "Pine Script", "pytest"]
repo: "https://github.com/Enesp4rl4k/bist-trader-mcp"
sira: 15
taslak: false
---

## Ne yapıyor

Dil modelleri finansal konularda kendi başlarına bırakıldığında iki hata yapıyor: ya eski ya da hayali piyasa verisiyle konuşuyor ya da opsiyon fiyatlaması, getiri eğrisi ve risk hesabını metin üzerinden tahmin etmeye çalışıyor. BIST Trader MCP, bu iki boşluğu kapatmak için geliştirdiğim açık kaynaklı bir Model Context Protocol (MCP) sunucusu.

Sunucu, Türkiye piyasalarını (BIST hisseleri ve endeksleri, VİOP vadeli ve opsiyon sözleşmeleri, KAP bildirimleri, TCMB EVDS, Hazine DİBS ihaleleri, MKK verileri) ile küresel/kripto piyasa akışlarını tek bir deterministik araç yüzeyinde topluyor. Amacı "kâr botu" olmak değil; araştırma, temel kontrol ve kural bazlı teknik senaryo analizini tek akışta birleştiren bir işlem asistanı sunmak. Aracı kurumlara canlı emir göndermiyor ve yatırım tavsiyesi vermiyor.

## Nasıl çalışıyor

Proje üç katmanlı bir yapıda çalışıyor:

- **Füzyon ve işlem asistanı (`run_market_assistant`):** TradingView Masaüstü üzerinden CDP (port `9222`) bağlantısıyla OHLCV verisini okuyor; Price Action (destek/direnç, range/FVG, yapı) ile pozisyon boyutunu hesaplıyor, Elliott dalga katmanını senaryo olarak ekliyor, KAP ve temel kontrol listesini birleştirip sohbet raporu (`chat_report`) ile birlikte TradingView grafiğine Long/Short pozisyon kutusunu çiziyor.
- **Veri katmanı:** TCMB EVDS politika faizi ve getiri eğrisi, PDF'ten `pdfplumber` ile ayrıştırılan DİBS ihale takvimi ve MKK aylık istatistikleri, Playwright tabanlı KAP bildirim akışı, Takasbank VİOP teminat özeti ve 480'den fazla canlı VİOP sözleşmesi tek noktadan sorgulanabiliyor.
- **Kantitatif araç seti (v0.4–v0.8):** Black-Scholes Greeks ve ima edilen oynaklık (IV) çözücüsü, VİOP ve Deribit IV yüzey taraması, parametrik/tarihsel VaR ve stres testleri, EWMA ve GARCH(1,1) oynaklık tahmini, Nelson-Siegel-Svensson getiri eğrisi uydurma, Markowitz portföy optimizasyonu, Kelly/ATR pozisyon boyutlama, çoklu varlık korelasyon matrisi ve 6 adet Pine v6 şablon üreticisi bu katmanda yer alıyor.

Veri güvenilirliği açısından araçlar üç açık etiketle ayrılıyor: `[LIVE]` (gerçek veriyle doğrulanmış), `[KEY]` (TCMB EVDS anahtarı gerektiren) ve `[WIP]` (hedef kaynağın WAF/CAPTCHA arkasında olması nedeniyle henüz bağlanmamış uç noktalar).

## Durum ve sıradaki adımlar

Açık beta (`v0.4.0` asistan katmanı, `v0.8` kantitatif araç seti) olarak yayında. Çevrimdışı tarafta Price Action, Elliott, füzyon kapıları ve tahvil/opsiyon matematiğini doğrulayan **304 pytest testi** geçiyor; ağ erişimi gerektiren canlı kaynaklar ise ayrı bir `smoke_test.py` betiğiyle sınanıyor.

- Takasbank ve MKK tarafında WAF/CAPTCHA veya erişim kapısı arkasında kalan birkaç `[WIP]` uç noktasının (yabancı takas oranı, sözleşme bazlı SPAN parametreleri, teminat tamamlama uyarıları) entegrasyonu açık duruyor.
- Kaynak verideki gecikme ve kesintileri görünür tutan `get_health_status` önbellek tazelik denetimini genişletmeye devam ediyorum.
