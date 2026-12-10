-- =====================================================================
-- DADOS FICTÍCIOS PARA DEMONSTRAÇÃO (não são pessoas reais)
-- Gera enfermeiras fictícias, ~260 pacientes nas 2 unidades e os
-- atendimentos semanais com a evolução das feridas (jan/2025 em diante).
-- Tudo fica marcado: pacientes.ficticio = true e e-mails @ficticio.lume.
-- Para apagar: supabase/seed/remover_dados_ficticios.sql
-- Rodar no SQL Editor do Supabase (ou execute_sql) em uma única execução.
-- =====================================================================

-- Funções auxiliares temporárias (somem ao fim da sessão)
create or replace function pg_temp.rnorm(m float8, s float8) returns float8
language sql volatile as $$ select m + s * sqrt(-2 * ln(greatest(random(), 1e-12))) * cos(2 * pi() * random()) $$;
create or replace function pg_temp.escolher(opcoes text[]) returns text
language sql volatile as $$ select opcoes[1 + floor(random() * array_length(opcoes, 1))::int] $$;
create or replace function pg_temp.limitar(v float8, lo float8, hi float8) returns float8
language sql immutable as $$ select least(hi, greatest(lo, v)) $$;

do $$
declare
  hoje date := current_date;
  enf_ids uuid[] := array[]::uuid[];
  enf_nomes text[] := array['Enf. Carla Mendes (fictícia)', 'Enf. Rafael Souza (fictício)', 'Enf. Juliana Prado (fictícia)', 'Enf. Marcos Lima (fictício)'];
  enf_reg text[] := array['COREN-RJ 900001', 'COREN-RJ 900002', 'COREN-RJ 900003', 'COREN-RJ 900004'];
  enf_uni text[] := array['unidade-1', 'unidade-1', 'unidade-2', 'unidade-2'];
  nomes_f text[] := array['Maria','Ana','Francisca','Antônia','Adriana','Juliana','Márcia','Fernanda','Patrícia','Aline','Sandra','Cláudia','Rosângela','Vera','Lúcia','Helena','Teresa','Sônia','Marlene','Neusa','Irene','Cecília','Eliane','Regina','Silvana'];
  nomes_m text[] := array['José','João','Antônio','Francisco','Carlos','Paulo','Pedro','Lucas','Luiz','Marcos','Luís','Gabriel','Rafael','Daniel','Marcelo','Sebastião','Raimundo','Geraldo','Jorge','Roberto','Edson','Wilson','Valter','Osvaldo','Benedito'];
  sobrenomes text[] := array['Silva','Santos','Oliveira','Souza','Rodrigues','Ferreira','Alves','Pereira','Lima','Gomes','Costa','Ribeiro','Martins','Carvalho','Almeida','Lopes','Soares','Fernandes','Vieira','Barbosa','Rocha','Dias','Nascimento','Andrade','Moreira','Nunes','Marques','Machado','Mendes','Freitas'];
  convenios text[] := array['Particular','Particular','Unimed','Unimed','Bradesco Saúde','Amil','SulAmérica','Cassi'];
  localizacoes text[] := array['hálux direito','hálux esquerdo','cabeça do 1º metatarso direito','cabeça do 1º metatarso esquerdo','calcâneo direito','calcâneo esquerdo','dorso do pé direito','região plantar esquerda','5º pododáctilo direito'];
  loc_perna text[] := array['maléolo medial direito','maléolo medial esquerdo','terço distal da perna direita','terço distal da perna esquerda','maléolo lateral esquerdo'];
  loc_lp text[] := array['região sacral','trocânter direito','trocânter esquerdo','calcâneo direito','região isquiática'];
  i int; v int;
  pid uuid; aid uuid; enf int;
  unidade text; sexo text; idade int; nasc date; nome text;
  etiologia text; diabetes text; tabagista boolean; hba1c float8; wagner int;
  inicio date; dt date; semanas float8;
  area0 float8; area float8; area_ant float8; taxa float8; razao float8; comp float8; larg float8; prof float8;
  perda_seguimento int; amputacao boolean; nao_responde boolean;
  tecido int; exs int; pts_area int; push_v int; dor int;
  cobertura text; cob2 text; desbr text; localiz text; infec text[];
  dados jsonb; evol text; orient text; modal public.modalidade_atendimento;
  peso float8; altura float8; comorb text[];
  psp boolean; dap boolean; deform boolean; ulc_prev boolean;
  cicatrizou boolean; total int := 0;
begin
  perform setseed(0.2026);

  -- Equipe fictícia (sem senha utilizável: só assina os atendimentos de demonstração)
  for i in 1..4 loop
    pid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', pid, 'authenticated', 'authenticated',
      'enfermeira' || i || '@ficticio.lume', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', jsonb_build_object('nome', enf_nomes[i]), now(), now(), '', '', '', '');
    update public.profiles set papel = 'enfermeiro', registro_profissional = enf_reg[i], unidade_slug = enf_uni[i], nome = enf_nomes[i]
      where id = pid;
    enf_ids := array_append(enf_ids, pid);
  end loop;

  alter table public.pacientes disable trigger auditar_pacientes;
  alter table public.atendimentos disable trigger auditar_atendimentos;

  for i in 1..260 loop
    unidade := case when random() < 0.55 then 'unidade-1' else 'unidade-2' end;
    enf := case when unidade = 'unidade-1' then 1 + (random() < 0.5)::int else 3 + (random() < 0.5)::int end;

    -- Etiologia (perfil de clínica de feridas com foco em pé diabético)
    etiologia := (array[
      'Pé diabético – neuropática','Pé diabético – neuropática','Pé diabético – neuropática','Pé diabético – neuropática','Pé diabético – neuropática','Pé diabético – neuropática',
      'Pé diabético – neuroisquêmica','Pé diabético – neuroisquêmica','Pé diabético – neuroisquêmica',
      'Pé diabético – isquêmica',
      'Úlcera venosa','Úlcera venosa','Úlcera venosa','Úlcera venosa',
      'Úlcera arterial',
      'Lesão por pressão','Lesão por pressão',
      'Ferida cirúrgica / deiscência','Ferida cirúrgica / deiscência',
      'Ferida traumática'])[1 + floor(random() * 20)::int];

    sexo := case when random() < (case when etiologia like 'Pé diabético%' then 0.62 else 0.42 end) then 'masculino' else 'feminino' end;
    nome := case when sexo = 'masculino' then pg_temp.escolher(nomes_m) else pg_temp.escolher(nomes_f) end
            || ' ' || pg_temp.escolher(sobrenomes) || ' ' || pg_temp.escolher(sobrenomes);
    idade := pg_temp.limitar(pg_temp.rnorm(case when etiologia = 'Lesão por pressão' then 78 else 64 end, 10), 32, 94)::int;
    nasc := hoje - (idade * 365 + floor(random() * 365)::int);

    diabetes := case
      when etiologia like 'Pé diabético%' then case when random() < 0.9 then 'tipo2' else 'tipo1' end
      when random() < 0.32 then 'tipo2' else 'nao' end;
    tabagista := random() < 0.18;
    hba1c := case when diabetes = 'nao' then null else round(pg_temp.limitar(pg_temp.rnorm(8.4, 1.5), 5.6, 13.5)::numeric, 1) end;
    wagner := case when etiologia like 'Pé diabético%' then (array[1,1,1,2,2,2,2,3,3,4])[1 + floor(random() * 10)::int] else null end;
    comorb := array[]::text[];
    if random() < 0.68 then comorb := array_append(comorb, 'Hipertensão'::text); end if;
    if etiologia ~ 'isquêmica|arterial' or random() < 0.12 then comorb := array_append(comorb, 'Doença arterial periférica'::text); end if;
    if etiologia = 'Úlcera venosa' or random() < 0.08 then comorb := array_append(comorb, 'Insuficiência venosa'::text); end if;
    if random() < 0.16 then comorb := array_append(comorb, 'Doença renal crônica'::text); end if;
    if random() < 0.22 then comorb := array_append(comorb, 'Obesidade'::text); end if;
    if diabetes <> 'nao' and random() < 0.7 then comorb := array_append(comorb, 'Neuropatia'::text); end if;
    if diabetes <> 'nao' and random() < 0.3 then comorb := array_append(comorb, 'Retinopatia'::text); end if;
    peso := round(pg_temp.limitar(pg_temp.rnorm(case when sexo = 'masculino' then 82 else 70 end, 14), 42, 140)::numeric, 1);
    altura := round(pg_temp.limitar(pg_temp.rnorm(case when sexo = 'masculino' then 1.71 else 1.59 end, 0.07), 1.45, 1.95)::numeric, 2);

    -- Pé: sensibilidade e perfusão
    psp := diabetes <> 'nao' and (etiologia like 'Pé diabético%' or random() < 0.5);
    dap := etiologia ~ 'isquêmica|arterial' or 'Doença arterial periférica' = any(comorb);
    deform := diabetes <> 'nao' and random() < 0.4;
    ulc_prev := etiologia like 'Pé diabético%' and random() < 0.45;

    -- Início do tratamento entre jan/2025 e a semana passada
    inicio := date '2025-01-06' + floor(random() * (hoje - date '2025-01-06' - 7))::int;

    -- Área inicial (cm²) e velocidade de cicatrização semanal
    area0 := exp(pg_temp.rnorm(case
      when etiologia like 'Pé diabético%' then ln(3.5)
      when etiologia = 'Úlcera venosa' then ln(11)
      when etiologia = 'Úlcera arterial' then ln(4)
      when etiologia = 'Lesão por pressão' then ln(9)
      when etiologia like 'Ferida cirúrgica%' then ln(6)
      else ln(3) end, 0.6));
    taxa := case
      when etiologia = 'Pé diabético – neuropática' then 0.17
      when etiologia = 'Pé diabético – neuroisquêmica' then 0.11
      when etiologia = 'Pé diabético – isquêmica' then 0.065
      when etiologia = 'Úlcera venosa' then 0.12
      when etiologia = 'Úlcera arterial' then 0.065
      when etiologia = 'Lesão por pressão' then 0.10
      when etiologia like 'Ferida cirúrgica%' then 0.18
      else 0.22 end;
    if hba1c is not null and hba1c > 9 then taxa := taxa * 0.7; end if;
    if tabagista then taxa := taxa * 0.8; end if;
    if idade > 75 then taxa := taxa * 0.85; end if;
    if coalesce(wagner, 0) >= 3 then taxa := taxa * 0.6; end if;
    if unidade = 'unidade-2' then taxa := taxa * 1.06; end if;
    taxa := taxa * exp(pg_temp.rnorm(0, 0.35));
    nao_responde := random() < 0.08;
    if nao_responde then taxa := 0.012; end if;
    perda_seguimento := case when random() < 0.07 then 3 + floor(random() * 8)::int else 999 end;
    amputacao := etiologia ~ 'isquêmica' and random() < 0.12;
    razao := 1.2 + random() * 0.8;

    pid := gen_random_uuid();
    insert into public.pacientes (id, nome, data_nascimento, sexo, telefone, convenio, unidade_preferida,
      diabetes, diabetes_desde, comorbidades, medicamentos, alergias, consentimento_em, criado_por, criado_em, ficticio)
    values (pid, nome || ' (fictício)', nasc, sexo, '(00) 90000-' || lpad(i::text, 4, '0'), pg_temp.escolher(convenios), unidade,
      diabetes, case when diabetes = 'nao' then null else (2026 - floor(random() * 25)::int)::text end,
      array_to_string(comorb, ', '),
      case when diabetes = 'tipo1' then 'Insulina NPH e regular'
           when diabetes = 'tipo2' then pg_temp.escolher(array['Metformina 850 mg','Metformina e gliclazida','Metformina e insulina NPH','Metformina e dapagliflozina'])
           else pg_temp.escolher(array['Losartana 50 mg','Hidroclorotiazida','Sinvastatina','—']) end,
      case when random() < 0.12 then pg_temp.escolher(array['Dipirona','Penicilina','Esparadrapo','Sulfa']) else 'Nega' end,
      inicio::timestamptz, enf_ids[enf], inicio::timestamptz, true);

    -- Atendimentos semanais até cicatrizar, sair do seguimento, amputar ou chegar a hoje
    dt := inicio; v := 0; area_ant := area0; cicatrizou := false;
    loop
      exit when dt > hoje or v >= 52;
      v := v + 1;
      semanas := (dt - inicio) / 7.0;
      area := area0 * power(1 - taxa, semanas) * exp(pg_temp.rnorm(0, 0.08));
      if v > 1 and area < 0.35 then area := 0; cicatrizou := true; end if;
      if area > 0 then
        comp := sqrt(area * razao); larg := area / comp;
        area := round((comp * larg)::numeric, 2); comp := round(comp::numeric, 1); larg := round(larg::numeric, 1);
        area := round((comp * larg)::numeric, 2);
      else comp := 0; larg := 0; end if;
      prof := case when area = 0 then 0 else round(pg_temp.limitar(pg_temp.rnorm(case when coalesce(wagner,1) >= 2 then 0.8 else 0.3 end, 0.2) * (area / area0 + 0.3), 0.1, 3)::numeric, 1) end;

      -- Tecido e exsudato acompanham a melhora (escala PUSH)
      tecido := case when area = 0 then 0
        when area / area0 > 0.85 then case when random() < 0.35 then 4 else 3 end
        when area / area0 > 0.5 then case when random() < 0.3 then 3 else 2 end
        when area / area0 > 0.15 then 2
        else 1 end;
      if nao_responde and area > 0 then tecido := greatest(tecido, 3); end if;
      exs := case when area = 0 then 0 when etiologia = 'Úlcera venosa' then least(3, 1 + (area / area0 > 0.4)::int + (random() < 0.3)::int)
        else least(3, (area / area0 > 0.2)::int + (area / area0 > 0.6)::int + (random() < 0.2)::int) end;
      pts_area := case when area = 0 then 0 when area < 0.3 then 1 when area <= 0.6 then 2 when area <= 1 then 3 when area <= 2 then 4
        when area <= 3 then 5 when area <= 4 then 6 when area <= 8 then 7 when area <= 12 then 8 when area <= 24 then 9 else 10 end;
      push_v := pts_area + exs + tecido;
      infec := case when area > 0 and (tecido >= 3 and random() < 0.18) then array['Hiperemia','Edema','Exsudato purulento'] else array[]::text[] end;
      dor := case when area = 0 then 0 else pg_temp.limitar(round(pg_temp.rnorm(case when psp then 2 else 5 end, 1.5) * (0.4 + area / area0))::float8, 0, 10)::int end;

      cobertura := case when area = 0 then 'Hidratante (AGE)'
        when array_length(infec, 1) > 0 then pg_temp.escolher(array['Alginato de cálcio com prata','Espuma com prata','PHMB gel'])
        when tecido = 4 then pg_temp.escolher(array['Colagenase','Hidrogel'])
        when tecido = 3 then pg_temp.escolher(array['Hidrogel','PHMB gel','Colagenase'])
        when tecido = 2 and exs >= 2 then pg_temp.escolher(array['Alginato de cálcio','Espuma de poliuretano','Hidrofibra'])
        when tecido = 2 then pg_temp.escolher(array['Espuma de poliuretano','Hidrocoloide','Ácidos graxos essenciais'])
        else pg_temp.escolher(array['Hidrocoloide','Ácidos graxos essenciais','Filme transparente']) end;
      cob2 := case when etiologia = 'Úlcera venosa' and area > 0 then 'Bota de Unna' when area = 0 then '' else 'Gaze estéril e atadura' end;
      desbr := case when tecido >= 3 then pg_temp.escolher(array['Instrumental conservador','Autolítico','Enzimático']) else '' end;
      localiz := case when etiologia like 'Pé diabético%' then localizacoes[1 + (i % array_length(localizacoes, 1))]
        when etiologia in ('Úlcera venosa','Úlcera arterial') then loc_perna[1 + (i % array_length(loc_perna, 1))]
        when etiologia = 'Lesão por pressão' then loc_lp[1 + (i % array_length(loc_lp, 1))]
        else 'membro inferior' end;

      modal := case when random() < 0.9 then 'presencial' when random() < 0.7 then 'domiciliar' else 'teleenfermagem' end;
      if modal = 'teleenfermagem' and area > 0 then modal := 'presencial'; end if;

      evol := case
        when v = 1 then format('Primeira avaliação. %s em %s, %s × %s cm (%s cm²), PUSH %s. Iniciado plano de cuidado.', etiologia, localiz, comp, larg, area, push_v)
        when area = 0 then 'Ferida cicatrizada, epitelização completa. Alta do tratamento da ferida com orientação de prevenção e retorno de acompanhamento.'
        else format('Área %s cm² (%s%% em relação ao atendimento anterior). PUSH %s. %s', area,
          case when area_ant > 0 then to_char(round(((area - area_ant) / area_ant * 100)::numeric, 0), 'SG990') else '0' end, push_v,
          case when array_length(infec, 1) > 0 then 'Sinais de infecção local: iniciada cobertura antimicrobiana e comunicado ao médico assistente.'
               when area < area_ant then 'Evolução favorável, mantido plano.' else 'Sem melhora: revisado plano e reforçadas orientações.' end) end;
      orient := case when area = 0 then 'Hidrate a pele diariamente, use o calçado indicado e examine os pés todos os dias. Retorne para revisão.'
        else format('Troque o curativo conforme orientado (%s). Mantenha o curativo limpo e seco%s. Em caso de febre, vermelhidão ou secreção, procure a clínica.',
          cobertura, case when etiologia like 'Pé diabético%' then ', evite apoiar o pé e controle a glicemia' when etiologia = 'Úlcera venosa' then ', eleve as pernas e não retire a bota de Unna' else '' end) end;

      dados := jsonb_build_object(
        'avaliacao', jsonb_build_object(
          'queixa', case when v = 1 then format('Ferida em %s há %s semanas', localiz, 2 + floor(random() * 20)::int) else 'Retorno para troca de curativo' end,
          'historia', '', 'diabetes', diabetes,
          'glicemiaCapilar', case when diabetes = 'nao' then '' else round(pg_temp.limitar(pg_temp.rnorm(70 + coalesce(hba1c, 6) * 12, 30), 70, 420))::text end,
          'hba1c', case when hba1c is not null and (v = 1 or v % 12 = 0) then replace(round((hba1c - least(1.2, semanas * 0.02))::numeric, 1)::text, '.', ',') else '' end,
          'medicamentos', '', 'alergias', '', 'tabagismo', case when tabagista then 'sim' else 'nao' end,
          'comorbidades', to_jsonb(comorb),
          'sinais', jsonb_build_object(
            'pas', round(pg_temp.rnorm(135, 15))::text, 'pad', round(pg_temp.rnorm(82, 9))::text, 'fc', round(pg_temp.rnorm(78, 9))::text,
            'fr', round(pg_temp.rnorm(17, 2))::text, 'temperatura', replace(round(pg_temp.rnorm(36.4, 0.3)::numeric, 1)::text, '.', ','),
            'spo2', round(pg_temp.limitar(pg_temp.rnorm(96, 1.5), 88, 100))::text, 'dor', dor::text,
            'peso', replace(peso::text, '.', ','), 'altura', replace(altura::text, '.', ',')),
          'pe', case when diabetes <> 'nao' and (v = 1 or v % 12 = 0) then jsonb_build_object(
            'avaliado', true,
            'monofilamento', jsonb_build_object('direito', case when psp then 'insensivel' else 'sensivel' end, 'esquerdo', case when psp and random() < 0.8 then 'insensivel' else 'sensivel' end),
            'vibracao', jsonb_build_object('direito', case when psp then 'ausente' else 'presente' end, 'esquerdo', case when psp then 'ausente' else 'presente' end),
            'pulsos', jsonb_build_object('direito', case when dap then 'diminuidos' else 'presentes' end, 'esquerdo', case when dap then pg_temp.escolher(array['diminuidos','ausentes']) else 'presentes' end),
            'itb', jsonb_build_object('direito', case when dap then replace(round(pg_temp.limitar(pg_temp.rnorm(0.7, 0.1), 0.35, 0.89)::numeric, 2)::text, '.', ',') else replace(round(pg_temp.limitar(pg_temp.rnorm(1.05, 0.08), 0.9, 1.3)::numeric, 2)::text, '.', ',') end, 'esquerdo', ''),
            'deformidade', deform, 'ulceraPrevia', ulc_prev, 'amputacaoPrevia', false, 'drcTerminal', false,
            'pele', 'Ressecada, com calosidades', 'calcado', pg_temp.escolher(array['Inadequado','Adequado','Terapêutico'])
          ) else jsonb_build_object('avaliado', false) end,
          'braden', case when etiologia = 'Lesão por pressão' then jsonb_build_object(
            'percepcao', (2 + floor(random() * 2))::text, 'umidade', (2 + floor(random() * 2))::text, 'atividade', (1 + floor(random() * 2))::text,
            'mobilidade', (1 + floor(random() * 2))::text, 'nutricao', (2 + floor(random() * 2))::text, 'friccao', (1 + floor(random() * 2))::text)
            else '{}'::jsonb end,
          'feridas', jsonb_build_array(jsonb_build_object(
            'id', md5(pid::text), 'identificacao', 'F1 – ' || localiz, 'localizacao', localiz, 'etiologia', etiologia,
            'tempoEvolucao', '', 'comprimento', replace(comp::text, '.', ','), 'largura', replace(larg::text, '.', ','), 'profundidade', replace(prof::text, '.', ','),
            'tecidoGranulacao', (case tecido when 4 then 10 when 3 then 40 when 2 then 80 when 1 then 30 else 0 end)::text,
            'tecidoEsfacelo', (case tecido when 4 then 30 when 3 then 50 when 2 then 15 else 0 end)::text,
            'tecidoNecrose', (case tecido when 4 then 60 when 3 then 10 else 0 end)::text,
            'tecidoEpitelizacao', (case tecido when 1 then 70 when 0 then 100 when 2 then 5 else 0 end)::text,
            'tipoTecidoPush', tecido::text, 'exsudatoQuantidade', exs::text,
            'exsudatoTipo', case when exs = 0 then '' when array_length(infec, 1) > 0 then 'Seropurulento' else 'Seroso' end,
            'bordas', case when area = 0 then '' else pg_temp.escolher(array['Regulares','Irregulares','Maceradas','Hiperqueratóticas']) end,
            'perilesional', case when area = 0 then 'Íntegra' else pg_temp.escolher(array['Íntegra','Hiperemiada','Ressecada','Macerada']) end,
            'odor', case when array_length(infec, 1) > 0 then 'Presente' else 'Ausente' end,
            'sinaisInfeccao', to_jsonb(infec),
            'wagner', coalesce(case when area = 0 then '0' else wagner::text end, ''),
            'texasGrau', case when wagner is null then '' when area = 0 then '0' else least(3, wagner)::text end,
            'texasEstagio', case when wagner is null then '' else (case when dap and array_length(infec, 1) > 0 then 'D' when dap then 'C' when array_length(infec, 1) > 0 then 'B' else 'A' end) end,
            'observacoes', ''))),
        'diagnosticos', case when area = 0 then jsonb_build_array(
            jsonb_build_object('codigo', '00047', 'titulo', 'Risco de integridade da pele prejudicada', 'tipo', 'risco', 'relacionadoA', 'Neuropatia e pressão plantar', 'evidenciadoPor', ''))
          else jsonb_build_array(
            jsonb_build_object('codigo', '00044', 'titulo', 'Integridade tissular prejudicada', 'tipo', 'real', 'relacionadoA', etiologia, 'evidenciadoPor', format('Ferida de %s cm²', area)),
            jsonb_build_object('codigo', '00004', 'titulo', 'Risco de infecção', 'tipo', 'risco', 'relacionadoA', 'Solução de continuidade da pele', 'evidenciadoPor', ''))
          || case when dap then jsonb_build_array(jsonb_build_object('codigo', '00204', 'titulo', 'Perfusão tissular periférica ineficaz', 'tipo', 'real', 'relacionadoA', 'Doença arterial periférica', 'evidenciadoPor', 'Pulsos diminuídos')) else '[]'::jsonb end
          || case when hba1c is not null and hba1c > 8 then jsonb_build_array(jsonb_build_object('codigo', '00179', 'titulo', 'Risco de glicemia instável', 'tipo', 'risco', 'relacionadoA', 'Controle glicêmico inadequado', 'evidenciadoPor', '')) else '[]'::jsonb end
          end,
        'planejamento', jsonb_build_object('metas', 'Reduzir a área da ferida e prevenir infecção', 'resultados', jsonb_build_array(
          jsonb_build_object('codigo', '1103', 'titulo', 'Cicatrização de feridas: segunda intenção',
            'atual', case when area = 0 then 5 else least(4, 1 + floor((1 - area / area0) * 4))::int end, 'meta', 5, 'prazo', '12 semanas'))),
        'implementacao', jsonb_build_object(
          'intervencoes', jsonb_build_array(
            jsonb_build_object('codigo', '3660', 'titulo', 'Cuidados com lesões', 'realizada', area > 0, 'observacao', ''),
            jsonb_build_object('codigo', case when diabetes <> 'nao' then '5603' else '1400' end,
              'titulo', case when diabetes <> 'nao' then 'Ensino: cuidados com os pés' else 'Controle da dor' end, 'realizada', true, 'observacao', '')),
          'curativo', jsonb_build_object('limpeza', 'Soro fisiológico 0,9% em jato', 'desbridamento', desbr,
            'coberturaPrimaria', cobertura, 'coberturaSecundaria', cob2, 'fixacao', case when area = 0 then '' else 'Atadura de crepom' end,
            'frequenciaTroca', case when area = 0 then '' when exs >= 2 then 'A cada 48 horas' else 'A cada 72 horas' end, 'materiais', ''))
      );

      if amputacao and v >= 6 and area > 0 then
        evol := evol || ' Encaminhado à cirurgia vascular: indicada amputação parcial do pé.';
      end if;

      aid := gen_random_uuid();
      insert into public.atendimentos (id, paciente_id, unidade_slug, profissional_id, modalidade, data_atendimento, status, dados,
        area_ferida_cm2, push_total, evolucao, orientacoes_paciente, retorno_em, assinado_em, assinado_por_nome, assinado_por_registro, hash_conteudo, criado_em, atualizado_em)
      values (aid, pid, unidade, enf_ids[enf], modal, dt + time '08:00' + (floor(random() * 9) * interval '1 hour'), 'assinado', dados,
        area, push_v, evol, orient, case when area = 0 then dt + 90 else dt + 7 end,
        dt + time '18:00', enf_nomes[enf], enf_reg[enf], encode(extensions.digest(dados::text, 'sha256'), 'hex'), dt + time '08:00', dt + time '18:00');
      total := total + 1;

      exit when area = 0 or v >= perda_seguimento;
      exit when amputacao and v >= 6;
      area_ant := area;
      dt := dt + case when random() < 0.85 then 7 else 14 end;
    end loop;

    -- Orientações publicadas para o paciente (do último atendimento)
    insert into public.orientacoes (paciente_id, atendimento_id, texto, retorno_em, autor_nome, publicado_em)
    values (pid, aid, orient, case when area = 0 then dt + 90 else dt + 7 end, enf_nomes[enf], dt + time '18:00');
  end loop;

  -- Pedidos de agendamento recentes (últimos 30 dias)
  insert into public.solicitacoes_agendamento (paciente_id, unidade_slug, periodo_preferido, motivo, primeira_consulta, status, data_confirmada, criado_em)
  select p.id, p.unidade_preferida, pg_temp.escolher(array['manha','tarde','qualquer']),
    pg_temp.escolher(array['Ferida no pé que não cicatriza','Avaliação do pé diabético','Troca de curativo','Retorno após alta','Ferida na perna']),
    random() < 0.4, s.status::public.status_solicitacao,
    case when s.status in ('confirmada','realizada') then (hoje + (floor(random() * 14) - 4)::int) + time '09:00' else null end,
    now() - (floor(random() * 30) * interval '1 day')
  from (select id, unidade_preferida from public.pacientes where ficticio order by random() limit 34) p
  cross join lateral (select (array['pendente','pendente','pendente','confirmada','confirmada','realizada','cancelada'])[1 + floor(random() * 7)::int] as status where p.id is not null) s;

  alter table public.pacientes enable trigger auditar_pacientes;
  alter table public.atendimentos enable trigger auditar_atendimentos;
  raise notice 'Atendimentos fictícios gerados: %', total;
end $$;
