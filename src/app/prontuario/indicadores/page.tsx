import { Download, FlaskConical } from "lucide-react";
import type { Metadata } from "next";
import { TituloArea } from "@/components/area/TituloArea";
import { Barras, Colunas, Linha } from "@/components/prontuario/Graficos";
import { obterAmbiente, ambientePorSlug } from "@/lib/ambiente";
import { exigirPapel } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Indicadores" };

type Indicadores = {
  kpis: {
    pacientes: number;
    em_tratamento: number;
    cicatrizadas: number;
    taxa_cicatrizacao: number | null;
    mediana_semanas: number | null;
    reducao_4sem: number | null;
    atendimentos_12m: number;
    hba1c_acima_9: number | null;
  };
  por_mes: { mes: string; atendimentos: number; pacientes: number }[] | null;
  por_etiologia: { etiologia: string; pacientes: number; cicatrizadas: number; taxa: number | null; mediana_semanas: number | null }[] | null;
  curva_area: { semana: number; pct_area: number; n: number }[] | null;
  coberturas: { cobertura: string; usos: number }[] | null;
  unidades: { unidade: string; pacientes: number; taxa: number | null; mediana_semanas: number | null }[] | null;
};

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const num = (v: number | null | undefined, casas = 0) =>
  v === null || v === undefined ? "—" : Number(v).toLocaleString("pt-BR", { maximumFractionDigits: casas });

export default async function PaginaIndicadores() {
  await exigirPapel(["admin"], "/prontuario/indicadores");
  const ambiente = await obterAmbiente();
  const supabase = await createClient();
  const [{ data, error }, ficticios] = await Promise.all([
    supabase.rpc("indicadores", { p_unidade: ambiente.slug ?? undefined }),
    supabase.from("pacientes").select("id", { count: "exact", head: true }).eq("ficticio", true),
  ]);
  const ind = data as Indicadores | null;

  if (error || !ind) {
    return (
      <>
        <TituloArea titulo="Indicadores" />
        <p className="card text-alerta">Não foi possível carregar os indicadores agora. Tente novamente em instantes.</p>
      </>
    );
  }

  const k = ind.kpis;
  const tiles = [
    { rotulo: "Pacientes atendidos", valor: num(k.pacientes), nota: "com ao menos um atendimento assinado" },
    { rotulo: "Em tratamento", valor: num(k.em_tratamento), nota: "ferida aberta, atendido nos últimos 30 dias" },
    { rotulo: "Taxa de cicatrização", valor: `${num(k.taxa_cicatrizacao, 1)}%`, nota: "entre cicatrizadas e acompanhadas há 12+ semanas" },
    { rotulo: "Tempo até cicatrizar", valor: `${num(k.mediana_semanas, 1)} sem.`, nota: "mediana, feridas cicatrizadas" },
    { rotulo: "Redução da área em 4 semanas", valor: `${num(k.reducao_4sem, 1)}%`, nota: "média; abaixo de 40% indica revisar o plano" },
    { rotulo: "Atendimentos em 12 meses", valor: num(k.atendimentos_12m), nota: "assinados" },
    { rotulo: "HbA1c acima de 9%", valor: `${num(k.hba1c_acima_9, 1)}%`, nota: "dos diabéticos, na 1ª avaliação" },
    { rotulo: "Feridas cicatrizadas", valor: num(k.cicatrizadas), nota: "desde o início dos registros" },
  ];

  const porMes = (ind.por_mes ?? []).map((m, i, todos) => {
    const [ano, mes] = m.mes.split("-");
    const parcial = i === todos.length - 1 ? " · mês em andamento" : "";
    return { rotulo: `${MESES[Number(mes) - 1]}/${ano.slice(2)}`, valor: m.atendimentos, detalhe: `${m.pacientes} pacientes${parcial}` };
  });

  return (
    <>
      <TituloArea
        titulo="Indicadores"
        descricao={`Resultados clínicos e gestão · ${ambiente.nome}`}
        acoes={
          <a href={`/prontuario/indicadores/exportar${ambiente.slug ? `?unidade=${ambiente.slug}` : ""}`} className="btn-secundario">
            <Download className="h-5 w-5" aria-hidden="true" />
            Exportar dados (CSV)
          </a>
        }
      />

      {(ficticios.count ?? 0) > 0 && (
        <p role="note" className="mb-6 rounded-xl bg-aviso-fundo p-3 text-aviso">
          <strong>Demonstração:</strong> a base tem {ficticios.count} pacientes fictícios (marcados com “fictício” no nome). Remova-os antes do uso com
          pacientes reais.
        </p>
      )}

      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.rotulo} className="card flex flex-col gap-1">
            <span className="text-sm font-semibold text-grafite-suave">{t.rotulo}</span>
            <span className="font-titulo text-3xl font-medium text-verde tabular-nums">{t.valor}</span>
            <span className="text-xs text-grafite-suave">{t.nota}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="card" aria-labelledby="g-mes">
          <h2 id="g-mes" className="text-xl">
            Atendimentos por mês
          </h2>
          <p className="mb-3 text-sm text-grafite-suave">Últimos 12 meses, atendimentos assinados. O último mês ainda está em andamento.</p>
          <Colunas dados={porMes} unidade="atendimentos" />
        </section>

        <section className="card" aria-labelledby="g-curva">
          <h2 id="g-curva" className="text-xl">
            Área da ferida ao longo do tratamento
          </h2>
          <p className="mb-3 text-sm text-grafite-suave">Média da área em relação à primeira avaliação (100% = área inicial).</p>
          <Linha dados={(ind.curva_area ?? []).map((c) => ({ x: c.semana, y: Number(c.pct_area), n: c.n }))} rotuloX="Semana" rotuloY="da área inicial" />
        </section>

        <section className="card" aria-labelledby="g-etio">
          <h2 id="g-etio" className="text-xl">
            Taxa de cicatrização por tipo de ferida
          </h2>
          <p className="mb-3 text-sm text-grafite-suave">Toque numa barra para ver pacientes e tempo mediano.</p>
          <Barras
            sufixo="%"
            maximo={100}
            dados={[...(ind.por_etiologia ?? [])].sort((a, b) => Number(b.taxa ?? 0) - Number(a.taxa ?? 0)).map((e) => ({
              rotulo: e.etiologia ?? "Não informada",
              valor: Number(e.taxa ?? 0),
              detalhe: `${e.pacientes} pacientes · ${e.cicatrizadas} cicatrizadas · mediana ${num(e.mediana_semanas, 1)} semanas`,
              extra: [`${num(e.taxa)}%`, e.pacientes, e.cicatrizadas, num(e.mediana_semanas, 1)],
            }))}
            cabecalho={["Tipo de ferida", "Taxa", "Pacientes", "Cicatrizadas", "Mediana (sem.)"]}
          />
        </section>

        <section className="card" aria-labelledby="g-cob">
          <h2 id="g-cob" className="text-xl">
            Coberturas mais usadas
          </h2>
          <p className="mb-3 text-sm text-grafite-suave">Usos nos últimos 12 meses: base para o controle de estoque.</p>
          <Barras
            dados={(ind.coberturas ?? []).map((c) => ({ rotulo: c.cobertura, valor: c.usos, detalhe: `${c.usos} trocas registradas` }))}
            cabecalho={["Cobertura", "Usos"]}
          />
        </section>

        {!ambiente.slug && (ind.unidades?.length ?? 0) > 1 && (
          <section className="card xl:col-span-2" aria-labelledby="g-uni">
            <h2 id="g-uni" className="mb-3 text-xl">
              Comparativo entre unidades
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-sm text-grafite-suave">
                    <th className="border-b border-linha py-2 pr-4">Unidade</th>
                    <th className="border-b border-linha py-2 pr-4">Pacientes</th>
                    <th className="border-b border-linha py-2 pr-4">Taxa de cicatrização</th>
                    <th className="border-b border-linha py-2 pr-4">Tempo mediano</th>
                  </tr>
                </thead>
                <tbody>
                  {ind.unidades!.map((u) => (
                    <tr key={u.unidade}>
                      <td className="border-b border-linha py-2 pr-4 font-semibold">{ambientePorSlug(u.unidade).nome}</td>
                      <td className="border-b border-linha py-2 pr-4 tabular-nums">{num(u.pacientes)}</td>
                      <td className="border-b border-linha py-2 pr-4 tabular-nums">{num(u.taxa, 1)}%</td>
                      <td className="border-b border-linha py-2 pr-4 tabular-nums">{num(u.mediana_semanas, 1)} semanas</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-grafite-suave">Diferenças entre unidades podem refletir o perfil dos pacientes. A análise estatística em R ajusta por idade, tipo de ferida e HbA1c.</p>
          </section>
        )}

        <section className="card xl:col-span-2" aria-labelledby="g-r">
          <h2 id="g-r" className="flex items-center gap-2 text-xl">
            <FlaskConical className="h-5 w-5 text-rosa-texto" aria-hidden="true" />
            Análise estatística (R)
          </h2>
          <p className="mt-2 text-grafite-suave">
            Para análises mais profundas (curvas de Kaplan-Meier, modelo de Cox e fatores que atrasam a cicatrização), exporte os dados em CSV e rode o
            relatório em R que acompanha o sistema (pasta <code>analise/</code>). Os pacientes saem com código, sem nome, CPF ou contato.
          </p>
        </section>
      </div>
    </>
  );
}
