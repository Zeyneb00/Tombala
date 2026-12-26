-- Görev 4 (Onay): Supabase > SQL Editor'da çalıştır (kurulum.sql, guncelleme.sql ve saat.sql'den sonra).

-- 1) Demo gruplar için sütun ekle.
alter table public.gruplar
  add column if not exists demo boolean not null default false;

-- 2) Kanıt gönder: sadece sahibi, sadece durum 'bos' iken.
--    Tarih 2027 içinde ve gelecekte olamaz; demo açık gruplarda tarih kontrolü atlanır.
create or replace function public.kanit_gonder(
  p_tahmin_id uuid,
  p_tarih date,
  p_not text,
  p_link text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_sahibi uuid;
  v_durum text;
  v_demo boolean;
  v_not text;
  v_link text;
  v_bugun date;
begin
  if auth.uid() is null then
    raise exception 'Oturum yok';
  end if;

  select t.sahibi, t.durum, g.demo
    into v_sahibi, v_durum, v_demo
  from public.tahminler t
  join public.gruplar g on g.id = t.grup_id
  where t.id = p_tahmin_id
  for update of t;

  if not found then
    raise exception 'Tahmin bulunamadı';
  end if;

  if v_sahibi <> auth.uid() then
    raise exception 'Sadece kendi tahminin için kanıt gönderebilirsin';
  end if;

  if v_durum <> 'bos' then
    raise exception 'Bu tahmin için zaten kanıt gönderilmiş';
  end if;

  if p_tarih is null then
    raise exception 'Tarih seçmelisin';
  end if;

  v_not := btrim(coalesce(p_not, ''));
  if v_not = '' then
    raise exception 'Kanıt yazmalısın';
  end if;
  if char_length(v_not) > 200 then
    raise exception 'Kanıt en fazla 200 karakter olabilir';
  end if;

  v_link := nullif(btrim(coalesce(p_link, '')), '');
  if v_link is not null and v_link !~* '^https?://' then
    raise exception 'Link http:// veya https:// ile başlamalı';
  end if;

  if not v_demo then
    v_bugun := (now() at time zone 'Europe/Istanbul')::date;
    if p_tarih < date '2027-01-01' or p_tarih > date '2027-12-31' then
      raise exception 'Tarih 2027 yılı içinde olmalı';
    end if;
    if p_tarih > v_bugun then
      raise exception 'Gelecekteki bir tarihi seçemezsin';
    end if;
  end if;

  update public.tahminler
  set durum = 'bekliyor',
      kanit_tarihi = p_tarih,
      kanit_notu = v_not,
      kanit_linki = v_link,
      onaylayan = null,
      onay_zamani = null
  where id = p_tahmin_id;
end $$;

-- 3) Kanıt iptal: sadece sahibi, sadece 'bekliyor' iken.
create or replace function public.kanit_iptal(
  p_tahmin_id uuid
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_sahibi uuid;
  v_durum text;
begin
  if auth.uid() is null then
    raise exception 'Oturum yok';
  end if;

  select sahibi, durum
    into v_sahibi, v_durum
  from public.tahminler
  where id = p_tahmin_id
  for update;

  if not found then
    raise exception 'Tahmin bulunamadı';
  end if;

  if v_sahibi <> auth.uid() then
    raise exception 'Sadece kendi kanıtını iptal edebilirsin';
  end if;

  if v_durum <> 'bekliyor' then
    raise exception 'Sadece onay bekleyen kanıt iptal edilebilir';
  end if;

  update public.tahminler
  set durum = 'bos',
      kanit_tarihi = null,
      kanit_notu = null,
      kanit_linki = null,
      onaylayan = null,
      onay_zamani = null
  where id = p_tahmin_id;
end $$;

-- 4) Şahit ol: kişi kendi tahminini onaylayamaz.
--    p_onay = true  -> "Şahidim" (durum 'tuttu')
--    p_onay = false -> "Yok öyle bir şey" (durum tekrar 'bos', kanıt temizlenir)
create or replace function public.sahit_ol(
  p_tahmin_id uuid,
  p_onay boolean
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_grup_id uuid;
  v_sahibi uuid;
  v_durum text;
begin
  if auth.uid() is null then
    raise exception 'Oturum yok';
  end if;

  if p_onay is null then
    raise exception 'Karar belirtilmedi';
  end if;

  select grup_id, sahibi, durum
    into v_grup_id, v_sahibi, v_durum
  from public.tahminler
  where id = p_tahmin_id
  for update;

  if not found then
    raise exception 'Tahmin bulunamadı';
  end if;

  if not public.uye_mi(v_grup_id) then
    raise exception 'Bu grubun üyesi değilsin';
  end if;

  if v_sahibi = auth.uid() then
    raise exception 'Kendi tahminine şahit olamazsın';
  end if;

  if v_durum <> 'bekliyor' then
    raise exception 'Bu tahmin onay beklemiyor';
  end if;

  if p_onay then
    update public.tahminler
    set durum = 'tuttu',
        onaylayan = auth.uid(),
        onay_zamani = now()
    where id = p_tahmin_id;
  else
    update public.tahminler
    set durum = 'bos',
        kanit_tarihi = null,
        kanit_notu = null,
        kanit_linki = null,
        onaylayan = null,
        onay_zamani = null
    where id = p_tahmin_id;
  end if;
end $$;

-- 5) İzinler: sadece giriş yapmış (authenticated) kullanıcılar çağırabilsin.
revoke execute on function
  public.kanit_gonder(uuid, date, text, text),
  public.kanit_iptal(uuid),
  public.sahit_ol(uuid, boolean)
  from public, anon;

grant execute on function
  public.kanit_gonder(uuid, date, text, text),
  public.kanit_iptal(uuid),
  public.sahit_ol(uuid, boolean)
  to authenticated;
