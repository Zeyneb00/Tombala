alter table public.gruplar alter column kilit_zamani set default '2026-12-31 23:59:00+03';
update public.gruplar set kilit_zamani = '2026-12-31 23:59:00+03';