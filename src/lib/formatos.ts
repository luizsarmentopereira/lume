const fusoClinica = "America/Sao_Paulo";

export function dataBR(valor?: string | null) {
  if (!valor) return "—";
  // Datas puras (AAAA-MM-DD) não devem sofrer conversão de fuso
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [a, m, d] = valor.split("-");
    return `${d}/${m}/${a}`;
  }
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: fusoClinica }).format(new Date(valor));
}

export function dataHoraBR(valor?: string | null) {
  if (!valor) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: fusoClinica,
  }).format(new Date(valor));
}

export function idade(nascimento?: string | null) {
  if (!nascimento) return null;
  const n = new Date(nascimento + "T12:00:00");
  const h = new Date();
  let i = h.getFullYear() - n.getFullYear();
  if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) i--;
  return i;
}

export const STATUS_SOLICITACAO: Record<string, { rotulo: string; classe: string }> = {
  pendente: { rotulo: "Aguardando contato", classe: "bg-aviso-fundo text-aviso" },
  confirmada: { rotulo: "Confirmada", classe: "bg-nevoa text-verde" },
  cancelada: { rotulo: "Cancelada", classe: "bg-linha/60 text-grafite-suave" },
  realizada: { rotulo: "Realizada", classe: "bg-verde text-branco" },
};

export const PERIODOS: Record<string, string> = {
  manha: "Manhã",
  tarde: "Tarde",
  qualquer: "Qualquer horário",
};

/** Converte timestamptz para o valor de um <input type="datetime-local"> no horário de Brasília. */
export function paraDatetimeLocal(valor?: string | null) {
  const d = valor ? new Date(valor) : new Date();
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: fusoClinica,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const p = (t: string) => partes.find((x) => x.type === t)?.value ?? "";
  return `${p("year")}-${p("month")}-${p("day")}T${p("hour")}:${p("minute")}`;
}

/** Data (AAAA-MM-DD) de hoje + n dias, no fuso da clínica. */
export function diaMais(n = 0) {
  return new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA", { timeZone: fusoClinica });
}
