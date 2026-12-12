# Peri Bacası Koşusu

Kapadokya'da gün batımında peri bacaları arasında koşan, tek dokunuşlu bir koşu oyunu. Başka oyuncuların kayıtları yarı saydam **hayaletler** olarak seninle aynı parkurda koşar. Expo Go'da çalışır, veriler Supabase'e kaydedilir.

MYE104 · Yapay Zekâ Destekli Modern Yazılım Geliştirme · Ödev 1

## Nasıl oynanır

- Kısa dokun: alçak zıpla (küçük kayalar)
- Basılı tut: yüksek zıpla (uzun kayalar)
- Kuşların altından koş, üstlerinden zıplama
- Çarpınca oyun biter. Adını yaz, skorunu kaydet, liderlik tablosuna bak.

## Hayalet sistemi

Oyun saniyede 60 karelik sabit zaman adımıyla çalışır ve engel sırası sabit seed'lidir. Bu yüzden oyuncunun sadece hangi karede dokunduğu ve ne kadar bastığı kaydedilir (örnek: `[[42,6],[118,20]]`). Bu küçük liste Supabase'e yazılır. En iyi 3 kayıt oyun açılırken çekilir ve aynı kurallarla yeniden oynatılır.

## Supabase

Tablo: `hayaletler` (`id`, `oyuncu_adi`, `mesafe`, `hamleler`, `created_at`)

- RLS açık
- Sadece `select` ve `insert` izni var (silme ve güncelleme yok)
- Uygulamada yalnızca **publishable** anahtar kullanılır

## Supabase kurulumu

SQL Editor'de çalıştırılan komutlar:

```sql
create table public.hayaletler (
  id bigint generated always as identity primary key,
  oyuncu_adi text not null check (char_length(oyuncu_adi) between 1 and 20),
  mesafe int not null check (mesafe >= 0),
  hamleler jsonb not null check (jsonb_array_length(hamleler) <= 500),
  created_at timestamptz not null default now()
);

alter table public.hayaletler enable row level security;

create policy "herkes okuyabilir" on public.hayaletler
  for select to anon using (true);

create policy "herkes ekleyebilir" on public.hayaletler
  for insert to anon with check (true);

grant select, insert on public.hayaletler to anon;
grant usage, select on all sequences in schema public to anon;
```

## Çalıştırma

1. Snack linkini aç: **SNACK_LINKINI_BURAYA_YAZ**
2. Telefona Expo Go'yu kur, QR kodu okut (önizleme "My Device" seçili olmalı)
3. Kendi Supabase bilgilerini kullanmak istersen `App.js` başındaki `SUPABASE_URL` ve `SUPABASE_KEY` değerlerini kendi Project URL'in ve publishable key'inle değiştir.

## Dosyalar

- `App.js`: tüm oyun (HTML/CSS/JS, `react-native-webview` içine gömülü)
- `prompts.md`: kullanılan LLM, promptlar, hatalar ve çözümleri
- `screenshots/`: Expo Go ekran görüntüleri

## Teknolojiler

Expo Snack, Expo Go, react-native-webview, Supabase, Claude (kod üretimi)
