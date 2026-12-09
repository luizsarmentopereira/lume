import { CalendarClock, ClipboardList, FileText, UserRound } from "lucide-react";
import Link from "next/link";
import { TituloArea } from "@/components/area/TituloArea";
import { obterPerfil } from "@/lib/auth";
import { unidades } from "@/lib/config";
import { dataBR, PERIODOS, STATUS_SOLICITACAO } from "@/lib/formatos";
import { minhaFicha } from "./dados";

export default async function InicioPaciente() {
  const perfil = await obterPerfil();
  const { supabase, ficha } = await minhaFicha();
  const primeiroNome = (ficha?.nome_social || ficha?.nome || perfil?.nome || "").split(" ")[0];

  const [{ data: solicitacoes }, { data: orientacoes }] = ficha
    ? await Promise.all([
        supabase
          .from("solicitacoes_agendamento")
          .select("id, unidade_slug, periodo_preferido, status, data_confirmada, criado_em")
          .in("status", ["pendente", "confirmada"])
          .order("criado_em", { ascending: false })
          .limit(3),
        supabase.from("orientacoes").select("id, texto, retorno_em, publicado_em").order("publicado_em", { ascending: false }).limit(1),
      ])
    : [{ data: [] }, { data: [] }];

  const ultima = orientacoes?.[0];

  return (
    <>
      <TituloArea titulo={`Olá${primeiroNome ? `, ${primeiroNome}` : ""}!`} descricao="Aqui você acompanha seu cuidado na Lume." />

      {!ficha && (
        <section className="card mb-6 border-rosa bg-rosa-claro/15" aria-labelledby="t-pre">
          <h2 id="t-pre" className="text-xl">
            Complete seu pré-cadastro
          </h2>
          <p className="mt-1 text-grafite-suave">
            Leva cerca de 3 minutos e agiliza sua primeira consulta. Depois disso você já pode solicitar
            um horário.
          </p>
          <Link href="/paciente/meus-dados" className="btn-primario mt-4">
            Fazer pré-cadastro
          </Link>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card" aria-labelledby="t-proximas">
          <h2 id="t-proximas" className="flex items-center gap-2 text-xl">
            <CalendarClock className="h-5 w-5" aria-hidden="true" /> Seus agendamentos
          </h2>
          {solicitacoes && solicitacoes.length > 0 ? (
            <ul className="mt-3 divide-y divide-linha">
              {solicitacoes.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{unidades.find((u) => u.slug === s.unidade_slug)?.nome}</p>
                    <p className="text-sm text-grafite-suave">
                      {s.status === "confirmada" && s.data_confirmada
                        ? `Confirmado para ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(s.data_confirmada))}`
                        : `Preferência: ${PERIODOS[s.periodo_preferido]}`}
                    </p>
                  </div>
                  <span className={`selo ${STATUS_SOLICITACAO[s.status].classe}`}>{STATUS_SOLICITACAO[s.status].rotulo}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-grafite-suave">Nenhum agendamento em aberto.</p>
          )}
          <Link href="/paciente/agendamentos" className="btn-secundario mt-4">
            Solicitar horário
          </Link>
        </section>

        <section className="card" aria-labelledby="t-orient">
          <h2 id="t-orient" className="flex items-center gap-2 text-xl">
            <ClipboardList className="h-5 w-5" aria-hidden="true" /> Últimas orientações
          </h2>
          {ultima ? (
            <>
              <p className="mt-1 text-sm text-grafite-suave">Publicadas em {dataBR(ultima.publicado_em)}</p>
              <p className="mt-3 line-clamp-4 whitespace-pre-line">{ultima.texto}</p>
              {ultima.retorno_em && (
                <p className="mt-3 rounded-xl bg-nevoa p-3 font-semibold text-verde">Retorno previsto: {dataBR(ultima.retorno_em)}</p>
              )}
            </>
          ) : (
            <p className="mt-3 text-grafite-suave">As orientações aparecem aqui depois da sua consulta.</p>
          )}
          <Link href="/paciente/orientacoes" className="btn-secundario mt-4">
            Ver todas
          </Link>
        </section>
      </div>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        <li>
          <Link href="/paciente/documentos" className="card flex min-h-20 items-center gap-4 hover:bg-nevoa">
            <FileText className="h-6 w-6 text-rosa-texto" aria-hidden="true" />
            <span>
              <span className="block font-titulo font-medium text-verde">Documentos e exames</span>
              <span className="text-sm text-grafite-suave">Envie exames antes da consulta</span>
            </span>
          </Link>
        </li>
        <li>
          <Link href="/paciente/meus-dados" className="card flex min-h-20 items-center gap-4 hover:bg-nevoa">
            <UserRound className="h-6 w-6 text-rosa-texto" aria-hidden="true" />
            <span>
              <span className="block font-titulo font-medium text-verde">Meus dados</span>
              <span className="text-sm text-grafite-suave">Contato, endereço e histórico de saúde</span>
            </span>
          </Link>
        </li>
      </ul>
    </>
  );
}
