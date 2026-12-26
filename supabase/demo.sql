-- Demo grubu: Supabase > SQL Editor'da çalıştır (onay.sql ve kart.sql'den sonra).
-- Önce sitede grubu kur, 3 kişi daha linkle katılsın. Sunumu yapan grubu kuran kişi olsun:
-- onun kartında 8 tahmin tutmuş olur, 9.nun kanıtı ve onayı sunumda canlı yapılır.
-- Provadan sonra tekrar çalıştırınca kartlar başa döner.
do $$
declare
  v_kod text := 'GRUP-KODU'; -- linkteki /g/ kısmından sonrası
  g public.gruplar;
  v_uyeler uuid[];
  v_metinler text[] := array[
    -- 1. kişi (sunumu yapan)
    'Can bir kedi sahiplenir', 'Defne ehliyet alır', 'Hep birlikte kampa gideriz',
    'Gruptan biri taşınır', 'Biri saçını maviye boyar', 'İlk maaşla yemek ısmarlanır',
    'Biri maraton koşar', 'İstanbul’a kar yağar', 'GDG ekibi yarışmada derece alır',
    -- 2. kişi
    'Birimiz yeni işe başlar', 'Biri telefonunu kırar', 'Grupça konsere gideriz',
    'Biri vejetaryen olur', 'Birimiz yurt dışına çıkar', 'Buluşmaya herkes geç kalır',
    'Biri gitar çalmayı öğrenir', 'Yazın her hafta denize gideriz', 'Biri podcast başlatır',
    -- 3. kişi
    'Biri spora başlar, bir ay dayanamaz', 'Birimiz mezun olur', 'Gruba yeni biri katılır',
    'Biri bisiklet alır', 'Finallerde kimse kalmaz', 'Birimiz sahnede konuşma yapar',
    'Biri kahveyi bırakır', 'Birlikte bir uygulama yayınlarız', 'Biri kendi ekmeğini yapar',
    -- 4. kişi
    'Biri uçağı kaçırır', 'Birimiz staj bulur', 'Biri yeni bir dil öğrenir',
    'Grup fotoğrafı duvara asılır', 'Biri kamp çadırını unutur', 'Birimiz evlenir',
    'Biri 50 kitap okur', 'Tatilde yağmura yakalanırız', 'Yılbaşında yine buluşuruz'
  ];
begin
  select * into g from public.gruplar where kod = v_kod for update;
  if not found then
    raise exception 'Bu kodla grup yok: %', v_kod;
  end if;
  -- Yanlış kod yazılırsa gerçek bir grubun kartları silinmesin.
  if not g.demo and exists (
    select 1 from public.tahminler where grup_id = g.id and metin <> '') then
    raise exception 'Bu grupta yazılmış tahminler var. Demo için yeni bir grup kur.';
  end if;

  select array_agg(kullanici_id order by katilma_zamani, kullanici_id) into v_uyeler
  from public.uyeler where grup_id = g.id;
  if cardinality(v_uyeler) < 4 then
    raise exception 'Demo için 4 kişi gerekli, grupta % kişi var.', cardinality(v_uyeler);
  end if;

  update public.gruplar
  set demo = true, kilit_zamani = now() - interval '1 minute'
  where id = g.id;

  update public.tahminler t
  set metin = v_metinler[(k.no - 1) * 9 + t.sira + 1],
      durum = case when k.tuttu then 'tuttu' else 'bos' end,
      kanit_tarihi = case when k.tuttu then date '2027-01-15' + t.sira * 30 end,
      kanit_notu = case when k.tuttu then 'Hepimiz oradaydık, fotoğrafı grupta.' end,
      kanit_linki = null,
      onaylayan = case when k.tuttu then v_uyeler[k.no % 4 + 1] end,
      onay_zamani = case when k.tuttu then now() - (9 - t.sira) * interval '1 minute' end
  from (
    select t2.id, u.no::int as no,
      (u.no = 1 and t2.sira <= 7)
        or (u.no = 2 and t2.sira in (0, 1, 2, 5)) -- bir çinko
        or (u.no = 3 and t2.sira in (1, 4))
        or (u.no = 4 and t2.sira = 3) as tuttu
    from public.tahminler t2
    join unnest(v_uyeler[1:4]) with ordinality as u(id, no) on u.id = t2.sahibi
    where t2.grup_id = g.id
  ) k
  where t.id = k.id;
end $$;
