---
ad: "Örnek proje"
ozet: "Proje sayfalarının biçimini gösteren örnek kayıt. Gerçek bir proje değildir; kopyalayıp kendi projenle doldur."
durum: deneysel
teknolojiler: ["Python", "SQLite"]
sira: 999
taslak: true
---

Bu sayfa bir şablondur. `taslak: true` olduğu için yayınlanan sitede görünmez, yalnızca yerel geliştirme sırasında listelenir. Yeni bir proje eklemek için bu dosyayı `src/content/projeler/` içinde yeni bir adla kopyala, üstteki alanları doldur ve `taslak` satırını sil.

## Ne yapıyor

Projenin çözdüğü sorunu iki üç cümleyle anlat. Kim için, hangi girdiyi alıp hangi çıktıyı üretiyor? Okuyan kişi bu bölümü bitirdiğinde projenin ne işe yaradığını bilmeli.

## Nasıl çalışıyor

Ana parçaları ve aralarındaki akışı yaz:

1. Veri nereden geliyor, nasıl saklanıyor.
2. Asıl işi yapan adım (model, hesap, kural) ne.
3. Sonuç nasıl sunuluyor.

Önemli bir tasarım kararı varsa gerekçesiyle birlikte buraya ekle. Kısa bir kod parçası çoğu zaman uzun bir açıklamadan daha anlaşılırdır:

```python
def ornek(girdi):
    return girdi
```

## Durum ve sıradaki adımlar

- Şu an çalışan kısımlar
- Bilinen eksikler ve hatalar
- Sırada ne var

Kaynak kodu ya da çalışan bir sürümü paylaşıyorsan üstteki alanlara `repo` ve `demo` adreslerini ekle; ikisi de isteğe bağlıdır.
