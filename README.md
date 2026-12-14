# Pictogram Kütüphanesi

Design system pictogramlarının Lottie animasyonlarını listeleyen statik site.

- Tüm pictogramlar ızgarada dizilir; dinlenme halinde animasyonun son karesi (orijinal SVG görünümü) görünür.
- Mouse ile üzerine gelince (dokunmatikte ya da klavyede tıklayınca) animasyon baştan oynar.
- Kartın köşesinde beliren **↓ JSON** butonu Lottie dosyasını indirir.
- Ad, kategori ve etiketlerle arama yapılır. Telefonda bir satırda 3 pictogram görünür.

Sunucu tarafı kodu yoktur: HTML, CSS, JS ve `vendor/` içindeki `lottie-web` oynatıcısı (MIT lisansı) yeterlidir.

## Klasör yapısı

```
index.html              sayfa
styles.css              görünüm
app.js                  listeleme, hover'da oynatma, indirme, arama
vendor/                 lottie-web oynatıcısı (lottie_light.min.js) ve lisansı
pictograms/
  manifest.json         sitede görünen pictogram listesi
  lottie/*.json         Lottie animasyonları
  svg/*.svg             kaynak SVG'ler
```

## Yeni pictogram eklemek

1. Lottie dosyasını `pictograms/lottie/` içine koy (ör. `wallet.json`).
2. Kaynak SVG'yi `pictograms/svg/` içine koy.
3. `pictograms/manifest.json` içine bir satır ekle:

```json
{ "id": "wallet", "name": "Cüzdan", "file": "lottie/wallet.json", "category": "Finans" }
```

- `id`: indirilen dosyanın adı olur (`wallet.json`).
- `name`: kartta görünen ad.
- Arama ad, `id`, kategori ve `tags` içinde yapılır; büyük/küçük harf ve Türkçe karakter farkı gözetmez (“yilbasi” → “Yılbaşı”).
- `category`: aramada kullanılan grup adı.
- `tags` (isteğe bağlı): aramada ad dışında eşleşecek kelimeler, ör. `["like", "onay"]`.
- `"placeholder": true`: kartta “Örnek” etiketi gösterir. Şu anki örnek kartların hepsi geçici olarak hediye paketi animasyonunu kullanıyor; gerçek pictogramlar geldikçe bu satırlar değiştirilecek.

## Yerelde açmak

Site dosyaları `fetch` ile okuduğu için `index.html`'e çift tıklayarak açılmaz; bir web sunucusu gerekir:

```bash
python3 -m http.server 8000
# ardından http://localhost:8000
```

## Yayınlamak

Statik olduğu için GitHub Pages, Cloudflare Pages, Netlify gibi servislerde ek ayar gerekmeden çalışır.
`.nojekyll` dosyası GitHub Pages'in dosyaları olduğu gibi sunmasını sağlar.
