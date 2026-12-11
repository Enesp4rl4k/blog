---
ad: "C-Suite"
ozet: "CFO'su olmayan aile şirketleri için finansal analiz, Türk muhasebe akışı ve onay yapısını bir araya getiren ajan tabanlı yönetim platformu."
durum: aktif
teknolojiler: ["Python", "FastAPI", "LangGraph", "Next.js", "TypeScript", "PostgreSQL", "Redis"]
repo: "https://github.com/Enesp4rl4k/agentic-cfo"
sira: 40
taslak: false
---

## Ne yapıyor

Büyüyen aile şirketlerinde kararların çoğu kurucudan geçiyor; kimin neyi onaylayabileceği yazılı değil ve bir kaydın neden öyle atıldığına dair iz kalmıyor. Bu projeyi, işin yazılımla disipline edilebilen kısmını otomatikleştirmek için geliştirdim.

Platform, yüklenen banka ekstresi, e-Fatura ve muhasebe programı dökümlerinden gelir tablosu, nakit akışı, 12 aylık tahmin, bütçe sapması, vergi takvimi ve anomali listesi çıkarıyor. Aynı veriden Tekdüzen Hesap Planı'na göre çift taraflı yevmiye kaydı önerip mali müşavirin onay kuyruğuna koyuyor. Üstüne bir yönetişim katmanı ekledim: yetki matrisi, ilişkili taraf sicili, dönem bazında hash ile mühürlenen kayıt paketi ve 0–100 arası bir kurumsallaşma endeksi.

Çıktılar bilgi amaçlıdır; muhasebe ya da yatırım tavsiyesi yerine geçmez, kayıtlar insan onayından geçer.

## Nasıl çalışıyor

- **CFO hattı:** LangGraph üzerinde, kontrol noktalı bir grafik. Düğümler sırayla veri alımı, gelir tablosu, nakit akışı, tahmin, anomali, vergi, bütçe, uyarı, mutabakat, doğrulayıcı ve rapor adımlarını çalıştırıyor.
- **Güven kapısı:** Güven skoru 0,80'in altında kalan çalıştırma `hold_for_review` düğümünde insan onayını bekliyor; arayüz skoru hangi adımın düşürdüğünü gösteriyor.
- **Bağımsız doğrulama:** Sonucu hesaplayan ajan kendi işini denetlemiyor. Ayrı bir mutabakat adımı aritmetik özdeşlikleri yeniden kontrol ediyor ve anlatıdaki, hesaplanan değerlerle desteklenmeyen rakamları işaretliyor.
- **Diğer roller:** CEO, risk, denetim, uyum, CTO, CMO, CHRO ve COO ayrı grafikler; bunları bir `conductor` birleştiriyor. Bağlı veri kaynağı olmayan rollerin metrikleri tahmini kalıyor ve `real`, `estimated`, `benchmark` etiketlerinden biriyle işaretleniyor. Tahmini bir sonuç başka bir ajanı otomatik tetikleyemiyor.
- **Model Gateway:** Dil modeline giden tek çıkış noktası; yönlendirme, yeniden deneme, kurum bazında bütçe ve maliyet defteri burada.
- **Ayrıştırıcılar:** Türk bankalarının ekstre biçimleri, muhasebe programı dökümleri ve UBL-TR e-Fatura için ayrı modüller var; PDF tarafında OCR kullanıyorum.
- **Altyapı:** FastAPI arka uç, Next.js 14 ön yüz, canlı adım akışı için SSE, kuyruk için ARQ ve Redis, geliştirmede SQLite, üretimde PostgreSQL. Tutarlar kuruş cinsinden tam sayı olarak saklanıyor.

## Durum ve sıradaki adımlar

Bugün çalışan uçtan uca zincir şu: kayıt, çalışma alanı, dosya yükleme, CFO analizi, yevmiye kaydı, mali müşavir onayı, mühürlü paket, yetki politikası ve endeks. Bu zinciri hem API hem arayüz üzerinden yürüyen betiklerle sınıyorum. Testler canlı model çağrısı yapmıyor; ajanlar sabit şablonlara düşüyor. Son eklediğim parça, ödeme tarihi değişikliğinin önerilip ayrı bir onay sayfasında karara bağlanması.

Eksikler açık: canlı bir ortam henüz yok ve sistem şimdiye kadar örnek verilerle sınandı, gerçek bir şirketin ekstresi ve e-Faturası ile değil. Yol haritasında sırada yönetişim takvimi, sahip ve operatör panellerinin ayrılması, yönetim kurulu sunumundaki her rakamdan kaynak satıra inen karar izi ve ikinci bir veri bağlayıcısı var. Ürün adı da kesinleşmedi; ad yapılandırmadan okunuyor ve koddaki varsayılanı şu an Tiphys.
