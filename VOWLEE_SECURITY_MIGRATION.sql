-- VOWLEE production security migration. Safe to run in Supabase SQL Editor.
-- Never expose a service_role key in frontend code.

alter table public.orders add column if not exists reference_code text;
update public.orders set reference_code='VWL-'||upper(substr(replace(id::text,'-',''),1,10)) where reference_code is null;
alter table public.orders alter column reference_code set default ('VWL-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)));
alter table public.orders alter column reference_code set not null;
create unique index if not exists orders_reference_code_uidx on public.orders(reference_code);

-- Avoid RLS recursion while checking that an order belongs to the authenticated customer.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create or replace function private.customer_owns_vowlee_order(p_order_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.orders o where o.id=p_order_id and o.owner_id=(select auth.uid())); $$;
revoke all on function private.customer_owns_vowlee_order(uuid) from public, anon;
grant execute on function private.customer_owns_vowlee_order(uuid) to authenticated;

drop policy if exists "Customers can add photos to their own orders" on public.order_photos;
create policy "Customers can add photos to their own orders" on public.order_photos
for insert to authenticated with check ((select private.customer_owns_vowlee_order(order_id)));

-- Private bucket only. Do not make it public.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('vowlee-order-photos','vowlee-order-photos',false,10485760,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "Customers can upload into their own folder" on storage.objects;
create policy "Customers can upload into their own folder" on storage.objects
for insert to authenticated with check(bucket_id='vowlee-order-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Customers can read their own uploaded photos" on storage.objects;
create policy "Customers can read their own uploaded photos" on storage.objects
for select to authenticated using(bucket_id='vowlee-order-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Admins can view uploaded VOWLEE order photos" on storage.objects;
create policy "Admins can view uploaded VOWLEE order photos" on storage.objects
for select to authenticated using(bucket_id='vowlee-order-photos' and exists(select 1 from public.admin_users au where au.user_id=(select auth.uid())));

-- Customer order policies should remain owner-scoped; admin policies are separate.
-- Ensure anonymous sign-in is enabled in Authentication > Sign In / Providers.
