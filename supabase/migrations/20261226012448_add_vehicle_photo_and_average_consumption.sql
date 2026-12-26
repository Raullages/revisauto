alter table public.vehicles
  add column if not exists photo_path text,
  add column if not exists average_consumption_km_l numeric(6, 2);

comment on column public.vehicles.photo_path is 'Private Storage object path for the vehicle photo';
comment on column public.vehicles.average_consumption_km_l is 'Optional average fuel consumption in kilometers per liter';
