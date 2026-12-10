import { Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TituloArea } from "@/components/area/TituloArea";
import { FormSolicitacaoEquipe } from "@/components/prontuario/FormSolicitacaoEquipe";
import { IconeWhatsApp } from "@/components/site/IconeWhatsApp";
import { exigirPapel, PAPEIS_EQUIPE } from "@/lib/auth";
import { linkWhatsApp, unidades } from "@/lib/config";
import { dataHoraBR, paraDatetimeLocal, PERIODOS, STATUS_SOLICITACAO } from "@/lib/formatos";
import { obterAmbiente } from "@/lib/ambiente";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Solicitações de agendamento" };

const FILTROS = ["pendente", "confirmada", "realizada", "cancelada"] as const;

export default async function Solicitacoes({ searchParams }: PageProps<"/prontuario/solicitacoes">) {
  await exigirPapel(PAPEIS_EQUIPE);
  const { status: s, atualizada } = await searchParams;
  const status = FILTROS.includes(s as (typeof FILTROS)[number]) ? (s as string) : "pendente";
  const supabase = await createClient();
  const ambiente = await obterAmbiente();
  let consulta = supabase
    .from("solicitacoes_agendamento")
    .select("*, pacientes(id, nome, telefone)")
    .eq("status", status);
  if (ambiente.slug) consulta = consulta.eq("unidade_slug", ambiente.slug);
  const { data } = await consulta
    .order(status === "confirmada" ? "data_confirmada" : "criado_em", { ascending: status !== "realizada" && status !== "cancelada" })
    .limit(100);

  return (
    <>
      <TituloArea titulo="Solicitações de agendamento" descricao={`Pedidos feitos pela área do paciente. Confirme o horário com o paciente e registre aqui. · ${ambiente.nome}`} />
      {typeof atualizada === "string" && STATUS_SOLICITACAO[atualizada] && (
        <p role="status" className="mb-4 rounded-xl bg-nevoa p-3 font-semibold text-verde">
          Solicitação atualizada para “{STATUS_SOLICITACAO[atualizada].rotulo}”.
        </p>
      )}
      <nav aria-label="Filtrar por situação" className="mb-4">
        <ul className="carrossel flex gap-2 overflow-x-auto">
          {FILTROS.map((f) => (
            <li key={f} className="shrink-0">
              <Link
                href={`/prontuario/solicitacoes?status=${f}`}
                aria-current={f === status ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                  f === status ? "bg-verde text-branco" : "border border-linha bg-white hover:bg-nevoa"
                }`}
              >
                {STATUS_SOLICITACAO[f].rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {!data?.length ? (
        <p className="card text-grafite-suave">Nenhuma solicitação nesta situação.</p>
      ) : (
        <ul className="grid gap-4">
          {data.map((x) => {
            const p = x.pacientes as unknown as { id: string; nome: string; telefone: string | null } | null;
            const tel = p?.telefone?.replace(/\D/g, "");
            return (
              <li key={x.id} className="card">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link href={`/prontuario/pacientes/${p?.id}`} className="inline-flex min-h-11 items-center font-titulo text-lg font-medium text-verde underline-offset-4 hover:underline">
                      {p?.nome}
                    </Link>
                    <p className="text-sm text-grafite-suave">
                      {unidades.find((u) => u.slug === x.unidade_slug)?.nome} · {PERIODOS[x.periodo_preferido]} ·{" "}
                      {x.primeira_consulta ? "Primeira consulta" : "Retorno"} · pedido em {dataHoraBR(x.criado_em)}
                    </p>
                    <p className="mt-1">{x.motivo}</p>
                  </div>
                  {tel && (
                    <div className="flex gap-2">
                      <a href={`tel:+55${tel}`} className="btn-secundario min-w-11 px-3">
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">Ligar para {p?.nome}</span>
                      </a>
                      <a
                        href={linkWhatsApp(`55${tel}`, `Olá, ${p?.nome.split(" ")[0]}! Aqui é da Lume Cicatrização, sobre o seu pedido de agendamento.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp min-w-11 px-3"
                      >
                        <IconeWhatsApp />
                        <span className="sr-only">WhatsApp de {p?.nome} (abre em nova aba)</span>
                      </a>
                    </div>
                  )}
                </div>
                <FormSolicitacaoEquipe
                  filtro={status}
                  id={x.id}
                  status={x.status}
                  dataConfirmada={x.data_confirmada ? paraDatetimeLocal(x.data_confirmada) : ""}
                  observacao={x.observacao_equipe ?? ""}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
