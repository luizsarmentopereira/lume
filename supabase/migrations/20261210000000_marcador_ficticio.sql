-- Marca fichas de demonstração (dados fictícios), para filtrar e remover antes do uso real.
alter table public.pacientes add column if not exists ficticio boolean not null default false;
create index if not exists pacientes_ficticio_idx on public.pacientes (ficticio) where ficticio;
