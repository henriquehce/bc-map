-- ============================================================
-- BC Map — Setup do banco no Supabase
-- Execute no SQL Editor do seu projeto em supabase.com
-- ============================================================

-- 1. Tabela de locais aprovados (leitura pública)
create table if not exists public.places (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  category    text not null,
  address     text,
  lat         float not null,
  lng         float not null,
  phone       text,
  hours       text,
  open_24h    boolean default false,
  status      text default 'active' check (status in ('active', 'inactive')),
  description text,
  created_at  timestamptz default now()
);

-- 2. Tabela de sugestões (acesso somente via admin autenticado)
create table if not exists public.suggestions (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  category     text not null,
  address      text,
  lat          float,
  lng          float,
  phone        text,
  hours        text,
  open_24h     boolean default false,
  description  text,
  status       text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at timestamptz default now()
);

-- 3. Row Level Security (RLS)
alter table public.places     enable row level security;
alter table public.suggestions enable row level security;

-- Qualquer um pode LER locais ativos
create policy "Leitura pública de places"
  on public.places for select
  using (status = 'active');

-- Somente autenticados (admin) podem escrever em places
create policy "Admin pode tudo em places"
  on public.places for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Qualquer um pode INSERIR sugestões
create policy "Qualquer um pode sugerir"
  on public.suggestions for insert
  with check (true);

-- Somente admin pode ver e editar sugestões
create policy "Admin lê e edita sugestões"
  on public.suggestions for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 4. Dados de exemplo (opcional - remova se não quiser)
insert into public.places (name, category, address, lat, lng, phone, hours, open_24h, description)
values
  ('Praia Central', 'praia', 'Av. Atlântica, s/n - Centro', -26.9934, -48.6349, null, 'Aberta 24h', true, 'A famosa Praia Central, cartão-postal de BC.'),
  ('Hospital Marieta Konder Bornhausen', 'hospital', 'R. Cel. Marcos Konder, 1120 - Centro', -26.9901, -48.6384, '(47) 3261-5900', '24h', true, 'Principal hospital da região.'),
  ('Corpo de Bombeiros BC', 'bombeiros', 'R. 3100, 385 - Centro', -26.9916, -48.6401, '193', '24h', true, null),
  ('Posto Ipiranga Centro', 'posto', 'Av. do Estado, 1200 - Centro', -26.9880, -48.6370, null, '24h', true, null),
  ('Farmácia São João', 'farmacia', 'R. 3000, 450 - Centro', -26.9910, -48.6355, '(47) 3366-5678', '07h-22h', false, null),
  ('Hotel Marambaia', 'hotel', 'Av. Atlântica, 600 - Centro', -26.9944, -48.6344, '(47) 3366-0000', 'Recepção 24h', true, 'Hotel à beira-mar com vista para a Praia Central.'),
  ('Supermercado Angeloni', 'supermercado', 'Av. do Estado, 2500 - Pioneiros', -26.9862, -48.6420, '(47) 3261-9000', '07h-22h', false, null),
  ('Restaurante Peixe na Trave', 'restaurante', 'Av. Atlântica, 800 - Centro', -26.9955, -48.6340, '(47) 3366-1234', 'Seg-Dom: 11h-23h', false, 'Especialidade em frutos do mar.'),
  ('Banco do Brasil', 'banco', 'R. 3000, 200 - Centro', -26.9905, -48.6365, '(47) 3261-1234', 'Seg-Sex: 10h-16h', false, null);
