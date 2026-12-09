-- =====================================================================
-- Lume Cicatrização: esquema inicial
-- Site + área do paciente + prontuário eletrônico (versão inicial)
--
-- Princípios:
--   * Toda tabela tem RLS ligado. Sem política, ninguém acessa.
--   * O papel (perfil de acesso) vem só da tabela profiles e só um
--     administrador pode alterá-lo.
--   * Atendimento assinado não muda mais: correções entram como adendo.
--   * Nada é apagado do prontuário (Lei 13.787/2018: guarda mínima de 20 anos).
--   * Alterações e acessos ao prontuário ficam na tabela auditoria.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.papel as enum ('paciente', 'recepcao', 'tecnico', 'enfermeiro', 'admin');
create type public.status_solicitacao as enum ('pendente', 'confirmada', 'cancelada', 'realizada');
create type public.status_atendimento as enum ('rascunho', 'assinado');
create type public.modalidade_atendimento as enum ('presencial', 'domiciliar', 'teleenfermagem');
create type public.tipo_anexo as enum ('foto_ferida', 'exame', 'documento', 'enviado_paciente');

-- ---------------------------------------------------------------------
-- Unidades
-- ---------------------------------------------------------------------
create table public.unidades (
  slug text primary key,
  nome text not null,
  ativa boolean not null default true
);
insert into public.unidades (slug, nome) values
  ('unidade-1', 'Unidade 1'),
  ('unidade-2', 'Unidade 2');

-- ---------------------------------------------------------------------
-- Perfis (1 por usuário do Supabase Auth)
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  email text,
  telefone text,
  papel public.papel not null default 'paciente',
  registro_profissional text,          -- COREN-UF 000000
  unidade_slug text references public.unidades (slug),
  termos_aceitos_em timestamptz,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Funções de apoio para as políticas
-- (security definer para ler profiles sem cair em recursão de RLS)
-- ---------------------------------------------------------------------
create or replace function public.meu_papel()
returns public.papel
language sql stable security definer set search_path = ''
as $$
  select p.papel from public.profiles p
  where p.id = auth.uid() and p.ativo
$$;

create or replace function public.eh_equipe()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.meu_papel() in ('recepcao', 'tecnico', 'enfermeiro', 'admin'), false)
$$;

create or replace function public.eh_clinico()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.meu_papel() in ('tecnico', 'enfermeiro', 'admin'), false)
$$;

create or replace function public.pode_assinar()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.meu_papel() in ('enfermeiro', 'admin'), false)
$$;

create or replace function public.eh_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.meu_papel() = 'admin', false)
$$;

-- Cria o perfil quando alguém se cadastra. O papel é sempre "paciente":
-- os metadados do cadastro nunca definem o papel.
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, nome, email, telefone, termos_aceitos_em)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    new.email,
    new.raw_user_meta_data ->> 'telefone',
    case when (new.raw_user_meta_data ->> 'aceitou_termos') = 'true' then now() end
  );
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- Só administrador muda papel, situação ou registro profissional.
create or replace function public.proteger_campos_perfil()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (new.papel is distinct from old.papel
      or new.ativo is distinct from old.ativo
      or new.registro_profissional is distinct from old.registro_profissional
      or new.unidade_slug is distinct from old.unidade_slug)
     and not public.eh_admin()
     and auth.uid() is not null then
    raise exception 'Apenas administradores podem alterar papel, situação ou registro profissional.';
  end if;
  new.id := old.id;
  new.email := old.email;
  return new;
end;
$$;

create trigger proteger_perfil
  before update on public.profiles
  for each row execute function public.proteger_campos_perfil();

-- ---------------------------------------------------------------------
-- Pacientes
-- ---------------------------------------------------------------------
create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles (id) on delete set null,
  nome text not null,
  nome_social text,
  data_nascimento date,
  cpf text unique,
  sexo text,
  telefone text,
  email text,
  endereco text,
  contato_emergencia text,
  convenio text,
  unidade_preferida text references public.unidades (slug),
  -- Histórico informado (o paciente pode preencher no pré-cadastro)
  diabetes text,                        -- 'nao', 'tipo1', 'tipo2', 'outro'
  diabetes_desde text,
  comorbidades text,
  medicamentos text,
  alergias text,
  consentimento_em timestamptz,         -- consentimento LGPD (dados de saúde)
  criado_por uuid references public.profiles (id),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index pacientes_nome_idx on public.pacientes using gin (to_tsvector('portuguese', nome));

-- Paciente não pode trocar o vínculo da ficha com a conta.
create or replace function public.proteger_vinculo_paciente()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id and not public.eh_equipe() and auth.uid() is not null then
    raise exception 'Vínculo da ficha só pode ser alterado pela equipe.';
  end if;
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger proteger_paciente
  before update on public.pacientes
  for each row execute function public.proteger_vinculo_paciente();

-- Ficha do paciente logado (atalho para as políticas)
create or replace function public.minha_ficha()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select id from public.pacientes where user_id = auth.uid()
$$;

-- ---------------------------------------------------------------------
-- Solicitações de agendamento (feitas pela área do paciente)
-- ---------------------------------------------------------------------
create table public.solicitacoes_agendamento (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id),
  unidade_slug text not null references public.unidades (slug),
  periodo_preferido text not null,            -- 'manha', 'tarde', 'qualquer'
  motivo text not null,
  primeira_consulta boolean not null default true,
  status public.status_solicitacao not null default 'pendente',
  data_confirmada timestamptz,
  observacao_equipe text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index solicitacoes_status_idx on public.solicitacoes_agendamento (status, criado_em);

-- ---------------------------------------------------------------------
-- Atendimentos (Processo de Enfermagem em 5 etapas – COFEN 736/2024)
-- ---------------------------------------------------------------------
create table public.atendimentos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id),
  unidade_slug text references public.unidades (slug),
  profissional_id uuid not null references public.profiles (id),
  modalidade public.modalidade_atendimento not null default 'presencial',
  data_atendimento timestamptz not null default now(),
  status public.status_atendimento not null default 'rascunho',
  -- Etapas 1 a 4 em JSON (avaliação, diagnósticos, planejamento, implementação)
  dados jsonb not null default '{}'::jsonb,
  -- Campos extraídos para listagens e gráficos de evolução da ferida
  area_ferida_cm2 numeric(7, 2),
  push_total smallint,
  -- Etapa 5
  evolucao text,
  orientacoes_paciente text,
  retorno_em date,
  -- Assinatura eletrônica simples (ver README: ICP-Brasil é expansão)
  assinado_em timestamptz,
  assinado_por_nome text,
  assinado_por_registro text,
  hash_conteudo text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index atendimentos_paciente_idx on public.atendimentos (paciente_id, data_atendimento desc);

-- Atendimento assinado fica travado.
create or replace function public.travar_atendimento_assinado()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.status = 'assinado' then
      raise exception 'Atendimento assinado não pode ser excluído.';
    end if;
    return old;
  end if;
  if old.status = 'assinado' then
    raise exception 'Atendimento assinado não pode ser alterado. Registre um adendo.';
  end if;
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger travar_atendimento
  before update or delete on public.atendimentos
  for each row execute function public.travar_atendimento_assinado();

-- Adendos: correções e anotações depois da assinatura (técnicos também anotam)
create table public.adendos (
  id uuid primary key default gen_random_uuid(),
  atendimento_id uuid references public.atendimentos (id),
  paciente_id uuid not null references public.pacientes (id),
  autor_id uuid not null references public.profiles (id),
  autor_nome text not null,
  autor_registro text,
  texto text not null check (length(trim(texto)) > 0),
  criado_em timestamptz not null default now()
);
create index adendos_paciente_idx on public.adendos (paciente_id, criado_em desc);

-- Orientações publicadas para o paciente (cópia feita na assinatura)
create table public.orientacoes (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id),
  atendimento_id uuid references public.atendimentos (id),
  texto text not null,
  retorno_em date,
  autor_nome text not null,
  publicado_em timestamptz not null default now()
);
create index orientacoes_paciente_idx on public.orientacoes (paciente_id, publicado_em desc);

-- Anexos (arquivos ficam no Storage, bucket privado "prontuario")
create table public.anexos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id),
  atendimento_id uuid references public.atendimentos (id),
  caminho text not null unique,            -- pacientes/<paciente_id>/<pasta>/<arquivo>
  nome_arquivo text not null,
  tipo public.tipo_anexo not null,
  descricao text,
  visivel_paciente boolean not null default false,
  enviado_por uuid not null references public.profiles (id),
  criado_em timestamptz not null default now()
);
create index anexos_paciente_idx on public.anexos (paciente_id, criado_em desc);

-- ---------------------------------------------------------------------
-- Auditoria
-- ---------------------------------------------------------------------
create table public.auditoria (
  id bigint generated always as identity primary key,
  usuario_id uuid,
  acao text not null,                 -- INSERT, UPDATE, DELETE, ACESSO, ASSINATURA
  tabela text not null,
  registro_id text,
  paciente_id uuid,
  detalhes jsonb,
  em timestamptz not null default now()
);
create index auditoria_em_idx on public.auditoria (em desc);
create index auditoria_paciente_idx on public.auditoria (paciente_id, em desc);

create or replace function public.registrar_auditoria()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  linha jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  pac uuid;
begin
  pac := case
    when tg_table_name = 'pacientes' then (linha ->> 'id')::uuid
    when linha ? 'paciente_id' then (linha ->> 'paciente_id')::uuid
  end;
  insert into public.auditoria (usuario_id, acao, tabela, registro_id, paciente_id, detalhes)
  values (
    auth.uid(), tg_op, tg_table_name, linha ->> 'id', pac,
    case when tg_table_name = 'profiles'
      then jsonb_build_object('papel', linha ->> 'papel', 'ativo', linha ->> 'ativo')
    end
  );
  return null;
end;
$$;

create trigger auditar_pacientes after insert or update or delete on public.pacientes
  for each row execute function public.registrar_auditoria();
create trigger auditar_atendimentos after insert or update or delete on public.atendimentos
  for each row execute function public.registrar_auditoria();
create trigger auditar_adendos after insert on public.adendos
  for each row execute function public.registrar_auditoria();
create trigger auditar_anexos after insert or update or delete on public.anexos
  for each row execute function public.registrar_auditoria();
create trigger auditar_profiles after update of papel, ativo on public.profiles
  for each row execute function public.registrar_auditoria();

-- Registra a abertura de uma ficha (acesso a dado sensível)
create or replace function public.registrar_acesso_ficha(p_paciente uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.eh_equipe() then
    return;
  end if;
  insert into public.auditoria (usuario_id, acao, tabela, registro_id, paciente_id)
  values (auth.uid(), 'ACESSO', 'pacientes', p_paciente::text, p_paciente);
end;
$$;

-- ---------------------------------------------------------------------
-- Funções de negócio
-- ---------------------------------------------------------------------

-- Assina o atendimento: grava hash, nome e registro do profissional,
-- trava o registro e publica as orientações para o paciente.
create or replace function public.assinar_atendimento(p_atendimento uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  a public.atendimentos;
  prof public.profiles;
begin
  if not public.pode_assinar() then
    raise exception 'Somente enfermeiros podem assinar atendimentos.';
  end if;

  select * into a from public.atendimentos where id = p_atendimento for update;
  if not found then
    raise exception 'Atendimento não encontrado.';
  end if;
  if a.profissional_id <> auth.uid() then
    raise exception 'Somente o profissional responsável pode assinar este atendimento.';
  end if;
  if a.status = 'assinado' then
    raise exception 'Atendimento já assinado.';
  end if;
  if coalesce(trim(a.evolucao), '') = '' then
    raise exception 'Preencha a evolução de enfermagem antes de assinar.';
  end if;

  select * into prof from public.profiles where id = auth.uid();

  update public.atendimentos set
    status = 'assinado',
    assinado_em = now(),
    assinado_por_nome = prof.nome,
    assinado_por_registro = prof.registro_profissional,
    hash_conteudo = encode(extensions.digest(
      convert_to(coalesce(a.dados::text, '') || '|' || coalesce(a.evolucao, '') || '|' ||
        coalesce(a.orientacoes_paciente, '') || '|' || a.paciente_id::text || '|' ||
        auth.uid()::text || '|' || now()::text, 'UTF8'), 'sha256'), 'hex')
  where id = p_atendimento;

  if coalesce(trim(a.orientacoes_paciente), '') <> '' then
    insert into public.orientacoes (paciente_id, atendimento_id, texto, retorno_em, autor_nome)
    values (a.paciente_id, a.id, a.orientacoes_paciente, a.retorno_em, prof.nome);
  end if;

  insert into public.auditoria (usuario_id, acao, tabela, registro_id, paciente_id)
  values (auth.uid(), 'ASSINATURA', 'atendimentos', a.id::text, a.paciente_id);
end;
$$;

-- Equipe vincula uma ficha à conta do paciente pelo e-mail da conta.
create or replace function public.vincular_conta_paciente(p_paciente uuid, p_email text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  conta uuid;
begin
  if not public.eh_equipe() then
    raise exception 'Sem permissão.';
  end if;
  select id into conta from public.profiles
  where lower(email) = lower(trim(p_email)) and papel = 'paciente';
  if conta is null then
    raise exception 'Nenhuma conta de paciente com esse e-mail.';
  end if;
  if exists (select 1 from public.pacientes where id = p_paciente and user_id is not null and user_id <> conta) then
    raise exception 'Esta ficha já está vinculada a outra conta.';
  end if;
  if exists (select 1 from public.pacientes where user_id = conta and id <> p_paciente) then
    raise exception 'Essa conta já está vinculada a outra ficha.';
  end if;
  update public.pacientes set user_id = conta where id = p_paciente;
end;
$$;

-- Paciente cancela uma solicitação ainda pendente.
create or replace function public.cancelar_solicitacao(p_solicitacao uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.solicitacoes_agendamento
     set status = 'cancelada', atualizado_em = now()
   where id = p_solicitacao
     and status = 'pendente'
     and paciente_id = public.minha_ficha();
  if not found then
    raise exception 'Solicitação não encontrada ou já analisada.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.unidades enable row level security;
alter table public.profiles enable row level security;
alter table public.pacientes enable row level security;
alter table public.solicitacoes_agendamento enable row level security;
alter table public.atendimentos enable row level security;
alter table public.adendos enable row level security;
alter table public.orientacoes enable row level security;
alter table public.anexos enable row level security;
alter table public.auditoria enable row level security;

-- unidades: leitura pública
create policy "unidades_leitura" on public.unidades for select to anon, authenticated using (true);

-- profiles
create policy "perfil_proprio_ler" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.eh_equipe());
create policy "perfil_proprio_editar" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.eh_admin())
  with check (id = (select auth.uid()) or public.eh_admin());

-- pacientes
create policy "pacientes_ler" on public.pacientes for select to authenticated
  using (public.eh_equipe() or user_id = (select auth.uid()));
create policy "pacientes_criar" on public.pacientes for insert to authenticated
  with check (public.eh_equipe() or user_id = (select auth.uid()));
create policy "pacientes_editar" on public.pacientes for update to authenticated
  using (public.eh_equipe() or user_id = (select auth.uid()))
  with check (public.eh_equipe() or user_id = (select auth.uid()));

-- solicitações
create policy "solicitacoes_ler" on public.solicitacoes_agendamento for select to authenticated
  using (public.eh_equipe() or paciente_id = public.minha_ficha());
create policy "solicitacoes_criar" on public.solicitacoes_agendamento for insert to authenticated
  with check (
    public.eh_equipe()
    or (paciente_id = public.minha_ficha() and status = 'pendente' and data_confirmada is null)
  );
create policy "solicitacoes_equipe_editar" on public.solicitacoes_agendamento for update to authenticated
  using (public.eh_equipe()) with check (public.eh_equipe());

-- atendimentos: recepção NÃO vê conteúdo clínico
create policy "atendimentos_ler" on public.atendimentos for select to authenticated
  using (public.eh_clinico());
create policy "atendimentos_criar" on public.atendimentos for insert to authenticated
  with check (public.pode_assinar() and profissional_id = (select auth.uid()) and status = 'rascunho');
create policy "atendimentos_editar_rascunho" on public.atendimentos for update to authenticated
  using (public.pode_assinar() and profissional_id = (select auth.uid()) and status = 'rascunho')
  with check (profissional_id = (select auth.uid()) and status = 'rascunho');
create policy "atendimentos_excluir_rascunho" on public.atendimentos for delete to authenticated
  using (public.pode_assinar() and profissional_id = (select auth.uid()) and status = 'rascunho');

-- adendos
create policy "adendos_ler" on public.adendos for select to authenticated
  using (public.eh_clinico());
create policy "adendos_criar" on public.adendos for insert to authenticated
  with check (public.eh_clinico() and autor_id = (select auth.uid()));

-- orientações
create policy "orientacoes_ler" on public.orientacoes for select to authenticated
  using (public.eh_clinico() or paciente_id = public.minha_ficha());

-- anexos
create policy "anexos_ler" on public.anexos for select to authenticated
  using (public.eh_clinico() or (visivel_paciente and paciente_id = public.minha_ficha()));
create policy "anexos_criar" on public.anexos for insert to authenticated
  with check (
    enviado_por = (select auth.uid()) and (
      public.eh_clinico()
      or (
        paciente_id = public.minha_ficha()
        and tipo = 'enviado_paciente'
        and visivel_paciente
        and atendimento_id is null
        and caminho like 'pacientes/' || paciente_id::text || '/paciente/%'
      )
    )
  );
create policy "anexos_editar" on public.anexos for update to authenticated
  using (public.eh_clinico()) with check (public.eh_clinico());

-- auditoria: só administrador lê; ninguém escreve direto
create policy "auditoria_admin" on public.auditoria for select to authenticated
  using (public.eh_admin());

-- Permissões de execução das funções
revoke execute on function public.assinar_atendimento(uuid) from public, anon;
revoke execute on function public.vincular_conta_paciente(uuid, text) from public, anon;
revoke execute on function public.cancelar_solicitacao(uuid) from public, anon;
revoke execute on function public.registrar_acesso_ficha(uuid) from public, anon;
grant execute on function public.assinar_atendimento(uuid) to authenticated;
grant execute on function public.vincular_conta_paciente(uuid, text) to authenticated;
grant execute on function public.cancelar_solicitacao(uuid) to authenticated;
grant execute on function public.registrar_acesso_ficha(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Storage: bucket privado para fotos de feridas, exames e documentos
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('prontuario', 'prontuario', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do nothing;

create policy "prontuario_ler" on storage.objects for select to authenticated
  using (
    bucket_id = 'prontuario' and (
      public.eh_clinico()
      or exists (
        select 1 from public.anexos a
        where a.caminho = name and a.visivel_paciente and a.paciente_id = public.minha_ficha()
      )
    )
  );

create policy "prontuario_enviar" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'prontuario' and (
      public.eh_clinico()
      or (
        (storage.foldername(name))[1] = 'pacientes'
        and (storage.foldername(name))[2] = public.minha_ficha()::text
        and (storage.foldername(name))[3] = 'paciente'
      )
    )
  );
