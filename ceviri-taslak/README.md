# İngilizce Çeviri Taslakları (`ceviri-taslak/`)

Bu klasördeki dosyalar, blogdaki iki yazının İngilizce geliştirici topluluklarında (Hacker News, Dev.to, Reddit, Substack vb.) sonradan paylaşılabilmesi için hazırlanan **yayınlanmamış taslak çevirileridir**.

Klasör `src/` dışında tutulduğu için Astro derlemesine girmez; canlı site çıktısı ve mevcut sayfalar değişmez.

## Dosya bazında kontrol edilmesi gereken noktalar

### 1. `git-repo-as-database-esham-postmortem.en.md`
- **Kaynak yazı:** `src/content/yazilar/git-deposu-veritabani-esham-otopsisi.mdx`
- **Türkiye'ye özgü finansal kısaltmalar:** `KAP`, `BIST` ve `VIOP` metinde özgün kısaltmalarıyla bırakıldı (`TCMB` için parantez içinde `Central Bank of Turkey` eklendi). Uluslararası okurlar için ilk geçişte KAP, BIST ve VIOP'a da kısa açıklama eklemek isteyebilirsiniz.
- **Özel terimler ve Türkçe etiketler:** "Et-Yem paritesi" `Meat-to-Feed (Et-Yem) parity`, `"Düzeltme (23 Kasım 2026)"` ise `"Correction (November 23, 2026)"` olarak çevrildi; canlı sitedeki etiket Türkçe olduğu için Türkçe ibareyi de yanına eklemek isteyip istemediğinizi kontrol edin. Tablodaki `TP/YP/toplam` ifadesi `TRY/FX/total` olarak aktarıldı.
- **Proje bağlantısı:** Kaynaktaki göreli `../../projeler/esham/` bağlantısı, dış paylaşım için tam adrese (`https://enesp4rl4k.github.io/blog/projeler/esham/`) çevrildi; isterseniz GitHub deposu veya canlı Esham adresiyle değiştirebilirsiniz.
- **MDX bileşen dönüşümleri:** `BarChart` bileşeni düz Markdown tablosuna, `NotKutusu` (`tur="uyari"`) alıntı kutusuna (`>`) dönüştürüldü.
- **Yatırım tavsiyesi notu:** Kaynak yazı `teknoloji` kategorisinde olduğu için ne yazı gövdesinde ne de site şablonunda yasal uyarı vardı; çeviriye de eklenmedi. Dış platformlarda paylaşırken piyasa verileri geçtiği için kısa bir *"not investment advice"* notu eklemek isteyebilirsiniz.

### 2. `how-to-trust-financial-agents.en.md`
- **Kaynak yazı:** `src/content/yazilar/finansal-ajanlara-nasil-guvenilir.mdx`
- **Para birimi gösterimi:** `TL` kısaltması uluslararası okunabilirlik için `TRY` olarak yazıldı (ör. `100,000 TRY`, `thousand TRY`). Tercihiniz `TL` ise güncelleyebilirsiniz.
- **Türk muhasebe ve mevzuat terimleri:** `Tekdüzen Hesap Planı` (`Uniform Chart of Accounts`), `e-Fatura`, `e-Defter`, `SMMM` (`certified public accountant`) ve `TMS 24` korundu. Uluslararası okurlar için `TMS 24` yanına IAS 24 karşılığı olduğunu belirten kısa bir not eklemek isteyebilirsiniz.
- **Uygulama içi terimler:** `acknowledge` adımı, `/onay` ekran yolu ve `Tiphys` çalışma adı kaynaktaki biçimiyle bırakıldı. `acknowledge` için "completes `acknowledge`" ifadesi kullanıldı; bu adım bir buton veya API çağrısı ise fiili netleştirebilirsiniz.
- **Proje bağlantısı:** Göreli `../../projeler/agentic-cfo/` bağlantısı tam adrese (`https://enesp4rl4k.github.io/blog/projeler/agentic-cfo/`) çevrildi.
- **LaTeX formülü ve MDX bileşenleri:** `$$...$$` matematik bloğu GitHub Markdown'da işlenir; ancak Dev.to, Medium veya Substack gibi platformlarda desteklenmiyorsa düz kod bloğuna çevirmeniz gerekebilir. `BarChart` düz Markdown tablosuna, `NotKutusu` (`tur="varsayim"`) alıntı kutusuna (`>`) dönüştürüldü.
- **Yasal uyarı:** Kaynak yazı `yapay-zeka` kategorisinde olduğundan gövdede veya şablonda yatırım/finansal tavsiye uyarısı yoktu; çeviriye de sonradan eklenmedi. Gerekirse paylaşım öncesi ekleyebilirsiniz.
