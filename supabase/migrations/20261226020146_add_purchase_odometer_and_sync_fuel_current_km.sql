alter table public.vehicles
  add column if not exists purchase_km integer;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'vehicles_purchase_km_nonnegative'
      and conrelid = 'public.vehicles'::regclass
  ) then
    alter table public.vehicles
      add constraint vehicles_purchase_km_nonnegative
      check (purchase_km is null or purchase_km >= 0);
  end if;
end;
$$;

comment on column public.vehicles.purchase_km is 'Vehicle odometer reading at purchase, retained for historical reference';

create or replace function public.sync_vehicle_current_km_from_fuel_logs()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  target_vehicle_id uuid;
  target_vehicle_ids uuid[];
  latest_odometer integer;
begin
  if tg_op = 'INSERT' then
    target_vehicle_ids := array[new.vehicle_id];
  elsif tg_op = 'DELETE' then
    target_vehicle_ids := array[old.vehicle_id];
  elsif old.vehicle_id is distinct from new.vehicle_id then
    target_vehicle_ids := array[old.vehicle_id, new.vehicle_id];
  else
    target_vehicle_ids := array[new.vehicle_id];
  end if;

  foreach target_vehicle_id in array target_vehicle_ids loop
    select fuel.odometer_km
      into latest_odometer
      from public.fuel_logs as fuel
     where fuel.vehicle_id = target_vehicle_id
     order by fuel.date desc, fuel.created_at desc, fuel.id desc
     limit 1;

    if found then
      update public.vehicles
         set current_km = latest_odometer
       where id = target_vehicle_id
         and user_id = (select auth.uid());
    else
      update public.vehicles
         set current_km = coalesce(purchase_km, current_km)
       where id = target_vehicle_id
         and user_id = (select auth.uid());
    end if;
  end loop;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_vehicle_current_km_after_fuel_log_change on public.fuel_logs;
create trigger sync_vehicle_current_km_after_fuel_log_change
after insert or update or delete on public.fuel_logs
for each row execute function public.sync_vehicle_current_km_from_fuel_logs();
