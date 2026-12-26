-- Görev 2 (Kart): Supabase > SQL Editor'da çalıştır (guncelleme.sql'den sonra).
-- Yazma izni ve kilit kuralı guncelleme.sql'de. Burada tahmin sınırı 120'den 80'e iner.
alter table public.tahminler drop constraint if exists tahminler_metin_check;
alter table public.tahminler
  add constraint tahminler_metin_check check (char_length(metin) <= 80);
