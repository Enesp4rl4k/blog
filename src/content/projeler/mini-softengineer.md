---
ad: "SENTINEL"
ozet: "Küçük yerel dil modellerini durum makinesi ve doğrulama araçlarıyla saran, çevrimdışı çalışması hedeflenen yazılım mühendisliği ajanı çekirdeği."
durum: deneysel
teknolojiler: ["Python", "llama-cpp-python", "tree-sitter", "Z3", "Pydantic", "Typer"]
sira: 50
taslak: false
---

## Ne yapıyor

SENTINEL, küçük bir yerel dil modelini (SLM) tek başına bırakmak yerine sıkı bir iskeletin içine oturtan bir yazılım mühendisliği ajanı çekirdeği. Hedefim, hata düzeltme, test üretme, refactor ve kod inceleme gibi işleri internet bağlantısı olmadan, sıradan bir bilgisayarda çalışan GGUF modelleriyle yürütebilmek. Küçük modeller serbest bırakıldığında kolayca dağılıyor; bu yüzden modelin ne zaman ne üreteceğini bir sonlu durum makinesi belirliyor, çıktının biçimini gramer kısıtlıyor ve sonucu deterministik araçlar denetliyor.

## Nasıl çalışıyor

- **Durum makinesi (`core/fsm.py`)**: Görev `INTAKE`, `DIAGNOSE`, `PLAN`, `HYPOTHESIZE`, `CRITIQUE`, `EXECUTE`, `VERIFY`, `DELIVER` durumlarından geçiyor. Basit işler için `FAST_TRACK` kısa yolu var; doğrulama başarısız olursa akış `DIAGNOSE` durumuna dönüyor, deneme hakkı bitince `ESCALATE` ile duruyor.
- **Orkestratör ve yönlendirici**: `Orchestrator` döngüyü ve token/iterasyon bütçesini yönetiyor. `TaskRouter` görevi anahtar kelimelere bakarak hata düzeltme, mimari, test, refactor ya da inceleme olarak sınıflandırıyor.
- **Kısıtlı çıktı**: `inference/grammar.py` her durum için GBNF grameri tutuyor; model yalnızca beklenen XML yapısını üretebiliyor. `protocols` altındaki ayrıştırıcı ve Pydantic şemaları bu çıktıyı doğruluyor.
- **Model katmanı**: `BaseModelEngine` soyut arayüzü sayesinde çekirdek modele bağlı değil. Mevcut uygulama llama.cpp üzerinden çalışıyor ve göreve göre LoRA adaptörü (mimar, hata ayıklayıcı, QA, refactor) değiştirmeyi öngörüyor.
- **Araçlar**: tree-sitter tabanlı AST ayrıştırıcı, linter, test çalıştırıcı ve unified diff motoru.
- **Doğrulama katmanları**: `verification` modülündeki ConformalGuard, modelin birden fazla yanıtı arasındaki tutarlılığı ölçüp tutarlılık kalibre edilmiş bir eşiğin altında kalırsa yanıt vermekten kaçınıyor ve bir güven sertifikası üretiyor. `finproof` modülü ise finansal işlem izlerini Z3 ile AML/KYC kurallarına karşı denetleyip ihlalde karşı örnek döndürüyor.
- **Eğitim hattı**: `data/generator` bir öğretmen modelden akıl yürütme örnekleri damıtıyor; `training` altında SFT eğitimi, LoRA birleştirme ve GGUF dışa aktarma betikleri var.

Temel tasarım kararım şu: modele güvenmek yerine her adımı model dışı bir mekanizmayla sınırlamak ve emin olunmayan durumda çıktı vermek yerine işi insana devretmek.

## Durum ve sıradaki adımlar

Proje 0.1.0 sürümünde ve henüz uçtan uca çalışmıyor.

- **Çalışan kısımlar**: Durum geçişleri, ConformalGuard ve FinProof modülleri kendi başlarına çalışıyor; son ikisi için pytest testleri ve demo betikleri mevcut. Sentetik veri üreticisi sahte (mock) öğretmenle örnek üretebiliyor.
- **Eksikler**: Orkestratördeki durum işleyicileri şimdilik yer tutucu; teşhis, yama ve doğrulama sonuçları sabit değerler dönüyor. CLI'daki `analyze` komutu da simüle edilmiş bir akış gösteriyor. Orkestratör yapılandırmayı henüz YAML dosyasından okumuyor. Çekirdek durum makinesi ve araçlar için test yok.
- **Sırada ne var**: İşleyicileri gerçek model çağrılarına, gramerlere ve araçlara bağlamak; ConformalGuard ile Z3 doğrulamasını `CONFORMAL_CHECK` ve `FORMAL_VERIFY` durumlarına gerçekten entegre etmek; LoRA adaptörlerini eğitip modeli gerçek görevlerde denemek.
