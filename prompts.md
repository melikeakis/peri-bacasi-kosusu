# prompts.md

**Kullanılan LLM:** Claude

## Prompt 1 (ilk istek)

```
Expo Snack'te çalışacak, tek dosyalık bir App.js yazmanı istiyorum. Oyunun tamamı (HTML, CSS ve JavaScript)
App.js içinde bir şablon string olarak durmalı ve react-native-webview ile gösterilmeli. WebView'de
originWhitelist={['*']}, javaScriptEnabled ve domStorageEnabled kullan; kaynak olarak source={{ html: ..., baseUrl: '' }}
ver. Başka dosya veya paket gerektirme (sadece react, react-native ve react-native-webview).

OYUN: "Peri Bacası Koşusu" adında, yan kaydırmalı, tek dokunuşlu bir koşu oyunu.
- Tema: Kapadokya'da gün batımı, turuncu-mor gökyüzü, arkada peri bacaları siluetleri. Karakter küçük bir koşucu.
- Kontrol: Ekrana kısa dokunuşta alçak, basılı tutunca yüksek zıplama. Çarptığında oyun biter.
- Engeller: kaya ve kuş. Engel sırası her oyunda AYNI olmalı (sabit seed'li basit bir rastgele sayı üreteci kullan).
- Skor: çarpana kadar koşulan mesafe.

HAYALET SİSTEMİ (en önemli kısım):
- Oyun SABİT ZAMAN ADIMIYLA (saniyede 60 kare) çalışmalı; hareket ve fizik gerçek zamana (delta time) değil,
  kare sayısına bağlı olmalı ki aynı girdiler her zaman aynı sonucu versin.
- Oyun sırasında oyuncunun hangi karelerde dokunduğunu ve ne kadar bastığını bir diziye kaydet.
  Örnek: [[42,6],[118,20],[203,5]] (kare numarası, basılı tutulan kare sayısı).
- Oyun açılırken Supabase'den en iyi 3 kaydı çek ve aynı parkurda yarı saydam hayaletler olarak
  bu kayıtları yeniden oynat. Hayalet, kendi kaydındaki mesafede düşsün.
- Hayaletlerin üstünde oyuncu adı ve mesafesi küçük etiketle görünsün.

SUPABASE:
- Bağlantı için CDN kullan: https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2
- Kodun başında SUPABASE_URL ve SUPABASE_KEY adlı yer tutucu sabitler bırak (gerçek değerleri sen yazma).
- Tablo adı: hayaletler. Sütunlar: id (otomatik), oyuncu_adi (text, 1-20 karakter), mesafe (int),
  hamleler (jsonb), created_at (otomatik).
- Sadece select ve insert yap. Asla update ya da delete kullanma.
- Oyun bitince oyuncudan ad iste, kaydı insert et, ardından en iyi 10 kişilik liderlik tablosunu
  mesafeye göre azalan sırayla göster.
- Ağ ya da Supabase hatasında oyun çökmesin; ekranda "Bağlantı kurulamadı" gibi anlaşılır bir mesaj
  göster ve hayaletsiz oynamaya izin ver.

EKRANLAR: Başlangıç (oyna butonu), oyun, oyun sonu (ad girişi + kaydet), liderlik tablosu.
Arayüz Türkçe olsun ve telefon ekranına (dikey ya da yatay) sığsın.

Çıktı olarak sadece tam App.js dosyasını ver.
```

## Prompt 2

```
Oyun yatay olsun ve webde de açılsın.
```

## Prompt 3

```
Ekranın yarısı boş, oyun tüm ekranı kaplamıyor, yarısı renkli yarısı renksiz.
(Ekran görüntüsü ile birlikte gönderdim.)
```

## Hatalar ve çözümleri

| # | Hata | Neden | Çözüm |
|---|------|-------|-------|
| 1 | `React Native WebView does not support this platform.` | Snack'te önizleme **Web** sekmesindeydi; `react-native-webview` tarayıcıda çalışmıyor. | Önizlemeyi **My Device**'a alıp Expo Go ile telefonda çalıştırdım. Web için de Prompt 2 ile `iframe` desteği ekledirdim. |
| 2 | Oyun dikeyde küçük kalıyordu, web'de açılmıyordu. | WebView web'de desteklenmiyor; yatay kilit yoktu. | Web'de `iframe`, telefonda WebView; yatay kilit için `expo-screen-orientation` (Add dependency). |
| 3 | Oyun ekranın sadece yarısına (sol üst çeyreğine) çiziliyordu. | Tuval 2 kat çözünürlükte (1600x800) açılmıştı ama çizim bağlamı `ctx.setTransform(2,0,0,2,0,0)` ile ölçeklenmemişti. | Çizim bağlamı 2 kat ölçeklendi, oyun genişliği ekran oranına göre ayarlandı. |
| 4 | Düzeltmeden sonra da eski görüntü geldi. | Yeni kod Snack'e tam yapıştırılmamış / telefon eski sürümü gösteriyordu. | `App.js` içeriğini tamamen silip yeniden yapıştırdım, Expo Go'yu yeniden başlattım; menüdeki "sürüm 4" yazısıyla doğruladım. |

## Güvenlik notu

Supabase secret key'i bir ara sohbete yapıştırdım, kullanılmadan hemen fark edildi ve Supabase'den yenilendi/silindi. Kodda yalnızca publishable key kullanılıyor ve tabloda sadece `select` ve `insert` izni var.
