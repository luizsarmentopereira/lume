import Link from "next/link";
import { TituloArea } from "@/components/area/TituloArea";
import { IconeWhatsApp } from "@/components/site/IconeWhatsApp";
import { linkAgendamento, unidades } from "@/lib/config";
import { dataBR, dataHoraBR, PERIODOS, STATUS_SOLICITACAO } from "@/lib/formatos";
import { cancelarSolicitacao } from "../acoes";
import { minhaFicha } from "../dados";
import { FormSolicitacao } from "./FormSolicitacao";

export default async function AgendamentosPaciente() {
  const { supabase, ficha } = await minhaFicha();
  const { data: lista } = ficha
    ? await supabase.from("solicitacoes_agendamento").select("*").order("criado_em", { ascending: false })
    : { data: [] };

  return (
    <>
      <TituloArea titulo="Agendamentos" descricao="Peça um horário e acompanhe a confirmação." />

      <section className="card mb-6 md:p-6" aria-labelledby="t-nova">
        <h2 id="t-nova" className="mb-4 text-xl">
          Nova solicitação
        </h2>
        {ficha ? (
          <FormSolicitacao
            unidades={unidades.map((u) => ({ valor: u.slug, rotulo: `${u.nome} – ${u.bairro}` }))}
            unidadePadrao={ficha.unidade_preferida}
          />
        ) : (
          <p>
            Antes de pedir um horário,{" "}
            <Link href="/paciente/meus-dados" className="font-semibold text-verde underline">
              complete seu pré-cadastro
            </Link>
            .
          </p>
        )}
        <div className="mt-6 border-t border-linha pt-4">
          <p className="mb-2 text-sm text-grafite-suave">Prefere falar direto com a recepção?</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {unidades.map((u) => (
              <a key={u.slug} href={linkAgendamento(u)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                <IconeWhatsApp /> WhatsApp {u.nome}
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="t-hist">
        <h2 id="t-hist" className="mb-3 text-xl">
          Histórico
        </h2>
        {!lista?.length ? (
          <p className="text-grafite-suave">Você ainda não fez nenhuma solicitação.</p>
        ) : (
          <ul className="grid gap-3">
            {lista.map((s) => (
              <li key={s.id} className="card flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold">{unidades.find((u) => u.slug === s.unidade_slug)?.nome}</p>
                  <p className="text-sm text-grafite-suave">
                    Pedido em {dataBR(s.criado_em)} · {PERIODOS[s.periodo_preferido]}
                    {s.data_confirmada && <> · Horário: {dataHoraBR(s.data_confirmada)}</>}
                  </p>
                  <p className="mt-1 text-sm">{s.motivo}</p>
                  {s.observacao_equipe && <p className="mt-1 text-sm text-verde">Recado da equipe: {s.observacao_equipe}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`selo ${STATUS_SOLICITACAO[s.status].classe}`}>{STATUS_SOLICITACAO[s.status].rotulo}</span>
                  {s.status === "pendente" && (
                    <form action={cancelarSolicitacao}>
                      <input type="hidden" name="id" value={s.id} />
                      <button type="submit" className="btn-perigo min-h-11 px-4 text-sm">
                        Cancelar
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
