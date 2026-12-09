/**
 * Processo de Enfermagem (COFEN 736/2024) aplicado a feridas e pé diabético.
 * Tipos, catálogos e cálculos de escalas usados no prontuário.
 *
 * IMPORTANTE: os catálogos são uma seleção inicial para agilizar o registro.
 * A equipe de enfermagem deve revisar códigos e títulos com a edição
 * NANDA-I / NOC / NIC que a clínica usa (licenciamento das taxonomias:
 * ver README).
 */

// ---------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------
export type Lado = { direito: string; esquerdo: string };

export type Ferida = {
  id: string;
  identificacao: string; // ex.: "F1 – calcâneo direito"
  localizacao: string;
  etiologia: string;
  tempoEvolucao: string;
  comprimento: string; // cm
  largura: string; // cm
  profundidade: string; // cm
  tecidoGranulacao: string; // %
  tecidoEsfacelo: string; // %
  tecidoNecrose: string; // %
  tecidoEpitelizacao: string; // %
  tipoTecidoPush: string; // 0..4
  exsudatoQuantidade: string; // 0..3
  exsudatoTipo: string;
  bordas: string;
  perilesional: string;
  odor: string;
  sinaisInfeccao: string[];
  wagner: string;
  texasGrau: string;
  texasEstagio: string;
  observacoes: string;
};

export type Diagnostico = {
  codigo: string;
  titulo: string;
  tipo: "real" | "risco" | "promocao";
  relacionadoA: string;
  evidenciadoPor: string;
};

export type Resultado = {
  codigo: string;
  titulo: string;
  atual: number;
  meta: number;
  prazo: string;
};

export type Intervencao = {
  codigo: string;
  titulo: string;
  realizada: boolean;
  observacao: string;
};

export type DadosAtendimento = {
  avaliacao: {
    queixa: string;
    historia: string;
    diabetes: string;
    glicemiaCapilar: string;
    hba1c: string;
    medicamentos: string;
    alergias: string;
    tabagismo: string;
    comorbidades: string[];
    sinais: {
      pas: string;
      pad: string;
      fc: string;
      fr: string;
      temperatura: string;
      spo2: string;
      dor: string;
      peso: string;
      altura: string;
    };
    pe: {
      avaliado: boolean;
      monofilamento: Lado;
      vibracao: Lado;
      pulsos: Lado;
      itb: Lado;
      deformidade: boolean;
      ulceraPrevia: boolean;
      amputacaoPrevia: boolean;
      drcTerminal: boolean;
      pele: string;
      calcado: string;
    };
    braden: Record<keyof typeof BRADEN, string>;
    feridas: Ferida[];
  };
  diagnosticos: Diagnostico[];
  planejamento: { resultados: Resultado[]; metas: string };
  implementacao: {
    intervencoes: Intervencao[];
    curativo: {
      limpeza: string;
      desbridamento: string;
      coberturaPrimaria: string;
      coberturaSecundaria: string;
      fixacao: string;
      frequenciaTroca: string;
      materiais: string;
    };
  };
};

// ---------------------------------------------------------------------
// Valores iniciais
// ---------------------------------------------------------------------
const lado = (): Lado => ({ direito: "", esquerdo: "" });

export function novaFerida(n: number): Ferida {
  return {
    id: crypto.randomUUID(),
    identificacao: `F${n}`,
    localizacao: "",
    etiologia: "",
    tempoEvolucao: "",
    comprimento: "",
    largura: "",
    profundidade: "",
    tecidoGranulacao: "",
    tecidoEsfacelo: "",
    tecidoNecrose: "",
    tecidoEpitelizacao: "",
    tipoTecidoPush: "",
    exsudatoQuantidade: "",
    exsudatoTipo: "",
    bordas: "",
    perilesional: "",
    odor: "",
    sinaisInfeccao: [],
    wagner: "",
    texasGrau: "",
    texasEstagio: "",
    observacoes: "",
  };
}

export function dadosVazios(): DadosAtendimento {
  return {
    avaliacao: {
      queixa: "",
      historia: "",
      diabetes: "",
      glicemiaCapilar: "",
      hba1c: "",
      medicamentos: "",
      alergias: "",
      tabagismo: "",
      comorbidades: [],
      sinais: { pas: "", pad: "", fc: "", fr: "", temperatura: "", spo2: "", dor: "", peso: "", altura: "" },
      pe: {
        avaliado: false,
        monofilamento: lado(),
        vibracao: lado(),
        pulsos: lado(),
        itb: lado(),
        deformidade: false,
        ulceraPrevia: false,
        amputacaoPrevia: false,
        drcTerminal: false,
        pele: "",
        calcado: "",
      },
      braden: { percepcao: "", umidade: "", atividade: "", mobilidade: "", nutricao: "", friccao: "" },
      feridas: [],
    },
    diagnosticos: [],
    planejamento: { resultados: [], metas: "" },
    implementacao: {
      intervencoes: [],
      curativo: {
        limpeza: "",
        desbridamento: "",
        coberturaPrimaria: "",
        coberturaSecundaria: "",
        fixacao: "",
        frequenciaTroca: "",
        materiais: "",
      },
    },
  };
}

/** Junta dados salvos com a estrutura atual (campos novos ganham valor padrão). */
export function normalizarDados(bruto: unknown): DadosAtendimento {
  const base = dadosVazios();
  const d = (bruto ?? {}) as Partial<DadosAtendimento>;
  return {
    avaliacao: {
      ...base.avaliacao,
      ...(d.avaliacao ?? {}),
      sinais: { ...base.avaliacao.sinais, ...(d.avaliacao?.sinais ?? {}) },
      pe: { ...base.avaliacao.pe, ...(d.avaliacao?.pe ?? {}) },
      braden: { ...base.avaliacao.braden, ...(d.avaliacao?.braden ?? {}) },
      feridas: (d.avaliacao?.feridas ?? []).map((f) => ({ ...novaFerida(0), ...f })),
    },
    diagnosticos: d.diagnosticos ?? [],
    planejamento: { ...base.planejamento, ...(d.planejamento ?? {}) },
    implementacao: {
      intervencoes: d.implementacao?.intervencoes ?? [],
      curativo: { ...base.implementacao.curativo, ...(d.implementacao?.curativo ?? {}) },
    },
  };
}

// ---------------------------------------------------------------------
// Cálculos
// ---------------------------------------------------------------------
const num = (v: string) => {
  const n = parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export function imc(peso: string, altura: string) {
  const p = num(peso);
  let a = num(altura);
  if (!p || !a) return null;
  if (a > 3) a = a / 100; // aceita altura em cm
  const v = p / (a * a);
  const faixa =
    v < 18.5 ? "Abaixo do peso" : v < 25 ? "Peso adequado" : v < 30 ? "Sobrepeso" : v < 35 ? "Obesidade grau I" : v < 40 ? "Obesidade grau II" : "Obesidade grau III";
  return { valor: v.toFixed(1), faixa };
}

/** Área aproximada (comprimento × largura), em cm². */
export function areaFerida(f: Ferida) {
  const c = num(f.comprimento);
  const l = num(f.largura);
  return c && l ? Math.round(c * l * 100) / 100 : null;
}

/** PUSH (Pressure Ulcer Scale for Healing): 0 a 17. Quanto menor, melhor. */
export function push(f: Ferida) {
  const area = areaFerida(f);
  if (area === null || f.exsudatoQuantidade === "" || f.tipoTecidoPush === "") return null;
  const faixas = [0, 0.3, 0.6, 1.0, 2.0, 3.0, 4.0, 8.0, 12.0, 24.0];
  let pontosArea = 0;
  if (area > 0) {
    pontosArea = faixas.findIndex((lim, i) => i > 0 && area <= lim);
    if (pontosArea === -1) pontosArea = 10;
    if (area < 0.3) pontosArea = 1;
  }
  return pontosArea + Number(f.exsudatoQuantidade) + Number(f.tipoTecidoPush);
}

export const BRADEN = {
  percepcao: {
    titulo: "Percepção sensorial",
    opcoes: ["1 – Totalmente limitada", "2 – Muito limitada", "3 – Levemente limitada", "4 – Nenhuma limitação"],
  },
  umidade: {
    titulo: "Umidade",
    opcoes: ["1 – Constantemente úmida", "2 – Muito úmida", "3 – Ocasionalmente úmida", "4 – Raramente úmida"],
  },
  atividade: {
    titulo: "Atividade",
    opcoes: ["1 – Acamado", "2 – Confinado à cadeira", "3 – Anda ocasionalmente", "4 – Anda frequentemente"],
  },
  mobilidade: {
    titulo: "Mobilidade",
    opcoes: ["1 – Totalmente imóvel", "2 – Bastante limitada", "3 – Levemente limitada", "4 – Não apresenta limitações"],
  },
  nutricao: {
    titulo: "Nutrição",
    opcoes: ["1 – Muito pobre", "2 – Provavelmente inadequada", "3 – Adequada", "4 – Excelente"],
  },
  friccao: {
    titulo: "Fricção e cisalhamento",
    opcoes: ["1 – Problema", "2 – Problema potencial", "3 – Nenhum problema"],
  },
} as const;

export function braden(b: Record<string, string>) {
  const valores = Object.keys(BRADEN).map((k) => Number(b[k] || 0));
  if (valores.some((v) => !v)) return null;
  const total = valores.reduce((a, v) => a + v, 0);
  const risco =
    total <= 9 ? "Risco muito alto" : total <= 12 ? "Risco alto" : total <= 14 ? "Risco moderado" : total <= 18 ? "Risco baixo" : "Sem risco";
  return { total, risco };
}

/**
 * Categoria de risco de úlcera no pé (IWGDF 2023).
 * PSP = perda da sensibilidade protetora; DAP = doença arterial periférica.
 */
export function riscoIWGDF(pe: DadosAtendimento["avaliacao"]["pe"]) {
  if (!pe.avaliado) return null;
  const algum = (l: Lado, valor: string) => l.direito === valor || l.esquerdo === valor;
  const itbBaixo = [pe.itb.direito, pe.itb.esquerdo].some((v) => {
    const n = num(v);
    return n !== null && n < 0.9;
  });
  const psp = algum(pe.monofilamento, "insensivel") || algum(pe.vibracao, "ausente");
  const dap = algum(pe.pulsos, "ausentes") || algum(pe.pulsos, "diminuidos") || itbBaixo;
  const historico = pe.ulceraPrevia || pe.amputacaoPrevia || pe.drcTerminal;

  if ((psp || dap) && historico)
    return { categoria: 3, risco: "Alto", retorno: "a cada 1 a 3 meses" };
  if ((psp && dap) || (psp && pe.deformidade) || (dap && pe.deformidade))
    return { categoria: 2, risco: "Moderado", retorno: "a cada 3 a 6 meses" };
  if (psp || dap) return { categoria: 1, risco: "Baixo", retorno: "a cada 6 a 12 meses" };
  return { categoria: 0, risco: "Muito baixo", retorno: "anualmente" };
}

/** Resumo numérico para listagens e gráfico de evolução. */
export function resumoFeridas(d: DadosAtendimento) {
  const areas = d.avaliacao.feridas.map(areaFerida).filter((a): a is number => a !== null);
  const pushs = d.avaliacao.feridas.map(push).filter((p): p is number => p !== null);
  return {
    area: areas.length ? Math.round(areas.reduce((a, v) => a + v, 0) * 100) / 100 : null,
    push: pushs.length ? pushs.reduce((a, v) => a + v, 0) : null,
  };
}

// ---------------------------------------------------------------------
// Opções de formulário
// ---------------------------------------------------------------------
export const ETIOLOGIAS = [
  "Pé diabético – neuropática",
  "Pé diabético – isquêmica",
  "Pé diabético – neuroisquêmica",
  "Úlcera venosa",
  "Úlcera arterial",
  "Úlcera mista",
  "Lesão por pressão",
  "Ferida cirúrgica / deiscência",
  "Ferida traumática",
  "Queimadura",
  "Outra",
];

export const TECIDO_PUSH = [
  { valor: "0", rotulo: "0 – Fechada" },
  { valor: "1", rotulo: "1 – Tecido epitelial" },
  { valor: "2", rotulo: "2 – Tecido de granulação" },
  { valor: "3", rotulo: "3 – Esfacelo" },
  { valor: "4", rotulo: "4 – Tecido necrótico" },
];

export const EXSUDATO_QTD = [
  { valor: "0", rotulo: "0 – Ausente" },
  { valor: "1", rotulo: "1 – Pequeno" },
  { valor: "2", rotulo: "2 – Moderado" },
  { valor: "3", rotulo: "3 – Grande" },
];

export const EXSUDATO_TIPO = ["Seroso", "Sanguinolento", "Serossanguinolento", "Seropurulento", "Purulento"];

export const SINAIS_INFECCAO = [
  "Hiperemia",
  "Calor local",
  "Edema",
  "Dor aumentada",
  "Exsudato purulento",
  "Odor fétido",
  "Celulite > 2 cm",
  "Febre",
];

export const WAGNER = [
  { valor: "0", rotulo: "0 – Pé de risco, sem úlcera" },
  { valor: "1", rotulo: "1 – Úlcera superficial" },
  { valor: "2", rotulo: "2 – Úlcera profunda (tendão, cápsula)" },
  { valor: "3", rotulo: "3 – Profunda com abscesso/osteomielite" },
  { valor: "4", rotulo: "4 – Gangrena localizada" },
  { valor: "5", rotulo: "5 – Gangrena extensa" },
];

export const TEXAS_GRAU = [
  { valor: "0", rotulo: "0 – Lesão pré/pós-ulcerativa epitelizada" },
  { valor: "1", rotulo: "1 – Superficial" },
  { valor: "2", rotulo: "2 – Atinge tendão ou cápsula" },
  { valor: "3", rotulo: "3 – Atinge osso ou articulação" },
];

export const TEXAS_ESTAGIO = [
  { valor: "A", rotulo: "A – Sem infecção ou isquemia" },
  { valor: "B", rotulo: "B – Com infecção" },
  { valor: "C", rotulo: "C – Com isquemia" },
  { valor: "D", rotulo: "D – Com infecção e isquemia" },
];

export const COMORBIDADES = [
  "Hipertensão",
  "Doença arterial periférica",
  "Insuficiência venosa",
  "Doença renal crônica",
  "Cardiopatia",
  "Obesidade",
  "Neuropatia",
  "Retinopatia",
];

// Seleção inicial de diagnósticos NANDA-I frequentes no cuidado de feridas
export const NANDA: Omit<Diagnostico, "relacionadoA" | "evidenciadoPor">[] = [
  { codigo: "00044", titulo: "Integridade tissular prejudicada", tipo: "real" },
  { codigo: "00046", titulo: "Integridade da pele prejudicada", tipo: "real" },
  { codigo: "00047", titulo: "Risco de integridade da pele prejudicada", tipo: "risco" },
  { codigo: "00004", titulo: "Risco de infecção", tipo: "risco" },
  { codigo: "00204", titulo: "Perfusão tissular periférica ineficaz", tipo: "real" },
  { codigo: "00179", titulo: "Risco de glicemia instável", tipo: "risco" },
  { codigo: "00132", titulo: "Dor aguda", tipo: "real" },
  { codigo: "00133", titulo: "Dor crônica", tipo: "real" },
  { codigo: "00085", titulo: "Mobilidade física prejudicada", tipo: "real" },
  { codigo: "00126", titulo: "Conhecimento deficiente", tipo: "real" },
  { codigo: "00162", titulo: "Disposição para controle da saúde melhorado", tipo: "promocao" },
];

// Seleção inicial de resultados NOC
export const NOC: Pick<Resultado, "codigo" | "titulo">[] = [
  { codigo: "1103", titulo: "Cicatrização de feridas: segunda intenção" },
  { codigo: "1101", titulo: "Integridade tissular: pele e mucosas" },
  { codigo: "1924", titulo: "Controle de riscos: processo infeccioso" },
  { codigo: "1820", titulo: "Conhecimento: controle do diabetes" },
  { codigo: "2102", titulo: "Nível de dor" },
];

// Seleção inicial de intervenções NIC
export const NIC: Pick<Intervencao, "codigo" | "titulo">[] = [
  { codigo: "3660", titulo: "Cuidados com lesões" },
  { codigo: "3520", titulo: "Cuidados com úlceras por pressão" },
  { codigo: "1660", titulo: "Cuidados com os pés" },
  { codigo: "6540", titulo: "Controle de infecção" },
  { codigo: "5603", titulo: "Ensino: cuidados com os pés" },
  { codigo: "1400", titulo: "Controle da dor" },
  { codigo: "2120", titulo: "Controle da hiperglicemia" },
];

export const ESCALA_NOC = ["1 – Nenhum", "2 – Limitado", "3 – Moderado", "4 – Substancial", "5 – Extenso"];
