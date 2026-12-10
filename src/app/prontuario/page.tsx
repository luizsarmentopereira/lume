import { CalendarClock, FilePen, ListChecks, UsersRound } from "lucide-react";
import Link from "next/link";
import { TituloArea } from "@/components/area/TituloArea";
import { exigirPapel, PAPEIS_CLINICOS, PAPEIS_EQUIPE } from "@/lib/auth";
import { unidades } from "@/lib/config";
import { dataBR, dataHoraBR, diaMais } from "@/lib/formatos";
import { obterAmbiente } from "@/lib/ambiente";
import { createClient } from "@/lib/supabase/server";

export default async function Painel() {
  const perfil = await exigirPapel(PAPEIS_EQUIPE);
  const clinico = PAPEIS_CLINICOS.includes(perfil.papel);
  const supabase = await createClient();
  const hoje = diaMais(0);
  const em7dias = diaMais(7);

  const ambiente = await obterAmbiente();
  const u = ambiente.slug; // unidade escolhida pelo administrador (null = todas)

  let qPendentes = supabase.from("solicitacoes_agendamento").select("id", { count: "exact", head: true }).eq("status", "pendente");
  let qConfirmadas = supabase
    .from("solicitacoes_agendamento")
    .select("id, data_confirmada, unidade_slug, pacientes(id, nome)")
    .eq("status", "confirmada")
    .gte("data_confirmada", `${hoje}T00:00:00-03:00`)
    .lte("data_confirmada", `${em7dias}T23:59:59-03:00`);
  let qPacientes = supabase.from("pacientes").select("id", { count: "exact", head: true });
  let qRetornos = supabase
    .from("atendimentos")
    .select("id, retorno_em, pacientes(id, nome)")
    .eq("status", "assinado")
    .gte("retorno_em", hoje)
    .lte("retorno_em", em7dias);
  if (u) {
    qPendentes = qPendentes.eq("unidade_slug", u);
    qConfirmadas = qConfirmadas.eq("unidade_slug", u);
    qPacientes = qPacientes.eq("unidade_preferida", u);
    qRetornos = qRetornos.eq("unidade_slug", u);
  }

  const [pendentes, confirmadas, totalPacientes, rascunhos, retornos] = await Promise.all([
    qPendentes,
    qConfirmadas.order("data_confirmada").limit(20),
    qPacientes,
    clinico
      ? supabase
          .from("atendimentos")
          .select("id, criado_em, pacientes(nome)")
          .eq("status", "rascunho")
          .eq("profissional_id", perfil.id)
          .order("criado_em", { ascending: false })
      : Promise.resolve({ data: [] as never[] }),
    clinico ? qRetornos.order("retorno_em").limit(20) : Promise.resolve({ data: [] as never[] }),
  ]);

  const nomeUnidade = (s: string) => unidades.find((u) => u.slug === s)?.nome ?? s;

  return (
    <>
      <TituloArea
        titulo={`Bom trabalho, ${perfil.nome.split(" ")[0] || "equipe"}`}
        descricao={`Resumo dos próximos dias · ${ambiente.nome}`}
        acoes={
          <Link href="/prontuario/pacientes/novo" className="btn-primario">
            Novo paciente
          </Link>
        }
      />

      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { rotulo: "Solicitações pendentes", valor: pendentes.count ?? 0, href: "/prontuario/solicitacoes", Icone: ListChecks },
          { rotulo: "Consultas nos próximos 7 dias", valor: confirmadas.data?.length ?? 0, href: "/prontuario/solicitacoes?status=confirmada", Icone: CalendarClock },
          { rotulo: "Pacientes cadastrados", valor: totalPacientes.count ?? 0, href: "/prontuario/pacientes", Icone: UsersRound },
          ...(clinico
            ? [{ rotulo: "Meus rascunhos", valor: rascunhos.data?.length ?? 0, href: "#rascunhos", Icone: FilePen }]
            : []),
        ].map(({ rotulo, valor, href, Icone }) => (
          <li key={rotulo}>
            <Link href={href} className="card flex h-full flex-col gap-2 hover:bg-nevoa">
              <Icone className="h-5 w-5 text-rosa-texto" aria-hidden="true" />
              <span className="font-titulo text-3xl font-medium text-verde">{valor}</span>
              <span className="text-sm text-grafite-suave">{rotulo}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card" aria-labelledby="t-agenda">
          <h2 id="t-agenda" className="mb-3 text-xl">
            Agenda confirmada
          </h2>
          {!confirmadas.data?.length ? (
            <p className="text-grafite-suave">Nenhuma consulta confirmada para os próximos 7 dias.</p>
          ) : (
            <ul className="divide-y divide-linha">
              {confirmadas.data.map((c) => {
                const p = c.pacientes as unknown as { id: string; nome: string } | null;
                return (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <Link href={`/prontuario/pacientes/${p?.id}`} className="inline-flex min-h-11 items-center font-semibold text-verde underline">
                      {p?.nome}
                    </Link>
                    <span className="text-sm text-grafite-suave">
                      {dataHoraBR(c.data_confirmada)} · {nomeUnidade(c.unidade_slug)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {clinico && (
          <section className="card" aria-labelledby="t-retornos">
            <h2 id="t-retornos" className="mb-3 text-xl">
              Retornos previstos (7 dias)
            </h2>
            {!retornos.data?.length ? (
              <p className="text-grafite-suave">Nenhum retorno previsto.</p>
            ) : (
              <ul className="divide-y divide-linha">
                {retornos.data.map((r) => {
                  const p = r.pacientes as unknown as { id: string; nome: string } | null;
                  return (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <Link href={`/prontuario/pacientes/${p?.id}`} className="inline-flex min-h-11 items-center font-semibold text-verde underline">
                        {p?.nome}
                      </Link>
                      <span className="text-sm text-grafite-suave">{dataBR(r.retorno_em)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {clinico && (rascunhos.data?.length ?? 0) > 0 && (
          <section id="rascunhos" className="card lg:col-span-2" aria-labelledby="t-rasc">
            <h2 id="t-rasc" className="mb-3 text-xl">
              Atendimentos não assinados
            </h2>
            <ul className="divide-y divide-linha">
              {rascunhos.data!.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span>
                    <span className="font-semibold">{(r.pacientes as unknown as { nome: string } | null)?.nome}</span>
                    <span className="text-sm text-grafite-suave"> · iniciado em {dataHoraBR(r.criado_em)}</span>
                  </span>
                  <Link href={`/prontuario/atendimentos/${r.id}`} className="btn-secundario">
                    Continuar
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
