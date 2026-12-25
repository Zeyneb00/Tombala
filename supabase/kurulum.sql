-- 2027 Tombalası: Supabase > SQL Editor'da BİR KEZ, tamamını çalıştır.

create table public.gruplar (
  id uuid primary key default gen_random_uuid(),
  ad text not null check (char_length(ad) between 1 and 40),
  kod text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  -- +04 = Bakü. Ekip Türkiye saatini istiyorsa +03 yap.
  kilit_zamani timestamptz not null default '2026-12-31 23:59:00+04'
);

create table public.uyeler (
  grup_id uuid not null references public.gruplar on delete cascade,
  kullanici_id uuid not null references auth.users on delete cascade,
  ad text not null check (char_length(ad) between 1 and 30),
  katilma_zamani timestamptz not null default now(),
  primary key (grup_id, kullanici_id)
);

create table public.tahminler (
  id uuid primary key default gen_random_uuid(),
  grup_id uuid not null,
  sahibi uuid not null,
  sira int not null check (sira between 0 and 8),
  metin text not null default '' check (char_length(metin) <= 120),
  durum text not null default 'bos' check (durum in ('bos', 'bekliyor', 'tuttu')),
  kanit_tarihi date,
  kanit_notu text check (char_length(kanit_notu) <= 200),
  kanit_linki text,
  onaylayan uuid,
  onay_zamani timestamptz,
  unique (grup_id, sahibi, sira),
  foreign key (grup_id, sahibi) references public.uyeler on delete cascade
);

-- security definer: uyeler kuralı kendine bakıp sonsuz döngüye girmesin.
create function public.uye_mi(p_grup uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.uyeler
                 where grup_id = p_grup and kullanici_id = auth.uid());
$$;

-- Katılma ekranı için: üye olmayan yalnızca grubun adını öğrenir.
create function public.grup_adi(p_kod text) returns text
language sql stable security definer set search_path = '' as $$
  select ad from public.gruplar where kod = p_kod;
$$;

-- Katılır ve kişiye 9 boş kutu açar. İkinci kez çağrılması zararsız.
create function public.gruba_katil(p_kod text, p_ad text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'Oturum yok'; end if;
  select id into g from public.gruplar where kod = p_kod;
  if g is null then raise exception 'Bu grubu bulamadık'; end if;
  insert into public.uyeler (grup_id, kullanici_id, ad)
    values (g, auth.uid(), trim(p_ad))
    on conflict (grup_id, kullanici_id) do nothing;
  insert into public.tahminler (grup_id, sahibi, sira)
    select g, auth.uid(), s from generate_series(0, 8) as s
    on conflict (grup_id, sahibi, sira) do nothing;
  return g;
end $$;

create function public.grup_kur(p_grup_adi text, p_ad text) returns text
language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  if auth.uid() is null then raise exception 'Oturum yok'; end if;
  insert into public.gruplar (ad) values (trim(p_grup_adi)) returning kod into k;
  perform public.gruba_katil(k, p_ad);
  return k;
end $$;

alter table public.gruplar enable row level security;
alter table public.uyeler enable row level security;
alter table public.tahminler enable row level security;

create policy "uyeler grubu gorur" on public.gruplar
  for select to authenticated using (public.uye_mi(id));
create policy "uyeler uyeleri gorur" on public.uyeler
  for select to authenticated using (public.uye_mi(grup_id));
create policy "uyeler tahminleri gorur" on public.tahminler
  for select to authenticated using (public.uye_mi(grup_id));

-- Yeni Supabase projelerinde tablo izinleri elle verilir. Yazma izni yok:
-- katılma fonksiyonlarla olur. (Görev 2 metin için izin ve kural ekleyecek.)
revoke all on public.gruplar, public.uyeler, public.tahminler from anon, authenticated;
grant select on public.gruplar, public.uyeler, public.tahminler to authenticated;

revoke execute on function
  public.uye_mi(uuid), public.grup_adi(text),
  public.gruba_katil(text, text), public.grup_kur(text, text)
  from public, anon;
grant execute on function
  public.uye_mi(uuid), public.grup_adi(text),
  public.gruba_katil(text, text), public.grup_kur(text, text)
  to authenticated;

-- Sayfa yenilenmeden güncelleme
alter publication supabase_realtime add table public.uyeler, public.tahminler;
