-- =====================================================================
-- Indicadores gerenciais e exportação anonimizada para análise (R)
-- Só o administrador pode chamar. p_unidade = null significa todas.
-- =====================================================================

-- Uma linha por atendimento assinado, com o paciente pseudonimizado.
create or replace function public.dados_analise(p_unidade text default null)
returns table (
  paciente_cod text, unidade text, sexo text, idade int, diabetes text, tabagismo text,
  hba1c_inicial numeric, etiologia text, wagner_inicial text, area_inicial numeric,
  data_inicio date, data_atendimento date, semana numeric, area_cm2 numeric, push int,
  cobertura text, modalidade text, infeccao boolean, ultimo boolean
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.eh_admin() then
    raise exception 'Apenas o administrador acessa os indicadores.';
  end if;
  return query
  with a as (
    select at.*, p.sexo as p_sexo, p.data_nascimento, p.diabetes as p_diabetes,
      first_value(at.data_atendimento) over w as inicio,
      first_value(at.area_ferida_cm2) over w as area0,
      first_value(at.dados) over w as dados0,
      row_number() over (partition by at.paciente_id order by at.data_atendimento desc) = 1 as eh_ultimo
    from public.atendimentos at
    join public.pacientes p on p.id = at.paciente_id
    where at.status = 'assinado' and (p_unidade is null or at.unidade_slug = p_unidade)
    window w as (partition by at.paciente_id order by at.data_atendimento)
  )
  select
    'P' || upper(substr(md5(a.paciente_id::text), 1, 8)),
    a.unidade_slug, a.p_sexo,
    extract(year from age(a.inicio, a.data_nascimento))::int,
    a.p_diabetes,
    a.dados0 -> 'avaliacao' ->> 'tabagismo',
    nullif(replace(a.dados0 -> 'avaliacao' ->> 'hba1c', ',', '.'), '')::numeric,
    a.dados0 -> 'avaliacao' -> 'feridas' -> 0 ->> 'etiologia',
    nullif(a.dados0 -> 'avaliacao' -> 'feridas' -> 0 ->> 'wagner', ''),
    a.area0,
    (a.inicio at time zone 'America/Sao_Paulo')::date,
    (a.data_atendimento at time zone 'America/Sao_Paulo')::date,
    round((extract(epoch from a.data_atendimento - a.inicio) / 604800)::numeric, 1),
    a.area_ferida_cm2, a.push_total::int,
    a.dados -> 'implementacao' -> 'curativo' ->> 'coberturaPrimaria',
    a.modalidade::text,
    jsonb_array_length(coalesce(a.dados -> 'avaliacao' -> 'feridas' -> 0 -> 'sinaisInfeccao', '[]'::jsonb)) > 0,
    a.eh_ultimo
  from a
  order by 1, 12;
end;
$$;

-- Painel de indicadores (JSON pronto para a tela)
create or replace function public.indicadores(p_unidade text default null)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  resultado jsonb;
begin
  if not public.eh_admin() then
    raise exception 'Apenas o administrador acessa os indicadores.';
  end if;

  with d as (select * from public.dados_analise(p_unidade)),
  ep as (  -- um episódio por paciente: situação no último atendimento
    select paciente_cod, unidade, etiologia, area_inicial, data_inicio, diabetes, hba1c_inicial,
      bool_or(ultimo and area_cm2 = 0) as cicatrizou,
      max(semana) filter (where ultimo) as semanas,
      max(data_atendimento) as ultimo_atendimento
    from d group by 1, 2, 3, 4, 5, 6, 7
  ),
  red4 as (  -- redução da área perto da 4ª semana (preditor clássico de cicatrização)
    select distinct on (paciente_cod) paciente_cod, 1 - area_cm2 / nullif(area_inicial, 0) as reducao
    from d where semana between 3.5 and 5 and area_inicial > 0
    order by paciente_cod, abs(semana - 4)
  ),
  meses as (
    select to_char(m, 'YYYY-MM') as mes from generate_series(date_trunc('month', current_date) - interval '11 months', date_trunc('month', current_date), interval '1 month') m
  )
  select jsonb_build_object(
    'kpis', (select jsonb_build_object(
        'pacientes', count(*),
        'em_tratamento', count(*) filter (where not cicatrizou and ultimo_atendimento >= current_date - 30),
        'cicatrizadas', count(*) filter (where cicatrizou),
        'taxa_cicatrizacao', round(100.0 * count(*) filter (where cicatrizou) / nullif(count(*) filter (where cicatrizou or semanas >= 12), 0), 1),
        'mediana_semanas', percentile_cont(0.5) within group (order by semanas) filter (where cicatrizou),
        'reducao_4sem', (select round(100 * avg(reducao)::numeric, 1) from red4),
        'atendimentos_12m', (select count(*) from d where data_atendimento >= current_date - 365),
        'hba1c_acima_9', round(100.0 * count(*) filter (where hba1c_inicial > 9) / nullif(count(*) filter (where hba1c_inicial is not null), 0), 1)
      ) from ep),
    'por_mes', (select jsonb_agg(jsonb_build_object('mes', meses.mes,
        'atendimentos', (select count(*) from d where to_char(d.data_atendimento, 'YYYY-MM') = meses.mes),
        'pacientes', (select count(distinct paciente_cod) from d where to_char(d.data_atendimento, 'YYYY-MM') = meses.mes)) order by meses.mes) from meses),
    'por_etiologia', (select jsonb_agg(x order by x.pacientes desc) from (
        select etiologia, count(*) as pacientes, count(*) filter (where cicatrizou) as cicatrizadas,
          round(100.0 * count(*) filter (where cicatrizou) / nullif(count(*) filter (where cicatrizou or semanas >= 12), 0), 0) as taxa,
          percentile_cont(0.5) within group (order by semanas) filter (where cicatrizou) as mediana_semanas
        from ep group by etiologia) x),
    'curva_area', (select jsonb_agg(x order by x.semana) from (
        select round(semana)::int as semana, round(100 * avg(area_cm2 / nullif(area_inicial, 0))::numeric, 1) as pct_area, count(*) as n
        from d where area_inicial > 0 and semana <= 16 group by 1 having count(*) >= 5) x),
    'coberturas', (select jsonb_agg(x order by x.usos desc) from (
        select cobertura, count(*) as usos from d
        where data_atendimento >= current_date - 365 and coalesce(cobertura, '') <> ''
        group by 1 order by 2 desc limit 10) x),
    'unidades', (select jsonb_agg(x order by x.unidade) from (
        select unidade, count(*) as pacientes,
          round(100.0 * count(*) filter (where cicatrizou) / nullif(count(*) filter (where cicatrizou or semanas >= 12), 0), 1) as taxa,
          percentile_cont(0.5) within group (order by semanas) filter (where cicatrizou) as mediana_semanas
        from ep group by unidade) x)
  ) into resultado;
  return resultado;
end;
$$;

revoke execute on function public.dados_analise(text) from public, anon;
revoke execute on function public.indicadores(text) from public, anon;
grant execute on function public.dados_analise(text) to authenticated;
grant execute on function public.indicadores(text) to authenticated;

-- O administrador registra as próprias exportações na auditoria
create policy "auditoria_exportacao" on public.auditoria for insert to authenticated
  with check (public.eh_admin() and acao = 'EXPORTACAO' and usuario_id = (select auth.uid()));
