-- Supabase > SQL Editor'da BİR KEZ çalıştır (kurulum.sql'den sonra).

-- 1) Aynı grupta aynı adla ikinci hesap açılmasın.
create or replace function public.gruba_katil(p_kod text, p_ad text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'Oturum yok'; end if;
  select id into g from public.gruplar where kod = p_kod for update;
  if g is null then raise exception 'Bu grubu bulamadık'; end if;
  if exists (select 1 from public.uyeler
             where grup_id = g and kullanici_id <> auth.uid()
               and lower(ad) = lower(trim(p_ad))) then
    raise exception 'Bu adla biri var. Sensen ilk girdiğin tarayıcıdan aç, değilsen başka ad yaz.';
  end if;
  insert into public.uyeler (grup_id, kullanici_id, ad)
    values (g, auth.uid(), trim(p_ad))
    on conflict (grup_id, kullanici_id) do nothing;
  insert into public.tahminler (grup_id, sahibi, sira)
    select g, auth.uid(), s from generate_series(0, 8) as s
    on conflict (grup_id, sahibi, sira) do nothing;
  return g;
end $$;

-- 2) Görev 2: sahibi yalnızca metni, kilitten önce ve kutu boşken değiştirir.
grant update (metin) on public.tahminler to authenticated;
create policy "sahibi kilitten once yazar" on public.tahminler
  for update to authenticated
  using (sahibi = auth.uid() and durum = 'bos' and exists (
    select 1 from public.gruplar g where g.id = grup_id and now() < g.kilit_zamani))
  with check (sahibi = auth.uid() and durum = 'bos');
