import { AlertTriangle, Eye, EyeOff, FileText, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TituloArea } from "@/components/area/TituloArea";
import { FormAdendo, FormAnexo, FormVincular } from "@/components/prontuario/Formularios";
import { GraficoEvolucao } from "@/components/prontuario/GraficoEvolucao";
import { exigirPapel, PAPEIS_ASSINAM, PAPEIS_CLINICOS, PAPEIS_EQUIPE } from "@/lib/auth";
import { unidades } from "@/lib/config";
import { dataBR, dataHoraBR, idade, PERIODOS, STATUS_SOLICITACAO } from "@/lib/formatos";
import { createClient } from "@/lib/supabase/server";
import { alternarVisibilidadeAnexo, novoAtendimento } from "../../acoes";

export const metadata: Metadata = { title: "Ficha do paciente" };

const DIABETES: Record<string, string> = { nao: "Não", tipo1: "Tipo 1", tipo2: "Tipo 2", outro: "Outro / não sabe" };
const MODALIDADE: Record<string, string> = { presencial: "Presencial", domiciliar: "Domiciliar", teleenfermagem: "Teleenfermagem" };

export default async function FichaPaciente({ params }: PageProps<"/prontuario/pacientes/[id]">) {
  const perfil = await exigirPapel(PAPEIS_EQUIPE);
  const clinico = PAPEIS_CLINICOS.includes(perfil.papel);
  const assina = PAPEIS_ASSINAM.includes(perfil.papel);
  const { id } = await params;
  const supabase = await createClient();

  const { data: p } = await supabase.from("pacientes").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  // LGPD: registra quem abriu a ficha
  await supabase.rpc("registrar_acesso_ficha", { p_paciente: id });

  const [solic, atend, adendos, anexos] = await Promise.all([
    supabase.from("solicitacoes_agendamento").select("*").eq("paciente_id", id).order("criado_em", { ascending: false }).limit(10),
    clinico
      ? supabase
          .from("atendimentos")
          .select("id, data_atendimento, status, modalidade, area_ferida_cm2, push_total, assinado_por_nome, profissional_id, retorno_em")
          .eq("paciente_id", id)
          .order("data_atendimento", { ascending: false })
      : Promise.resolve({ data: null }),
    clinico
      ? supabase.from("adendos").select("*").eq("paciente_id", id).is("atendimento_id", null).order("criado_em", { ascending: false })
      : Promise.resolve({ data: null }),
    clinico
      ? supabase.from("anexos").select("*").eq("paciente_id", id).order("criado_em", { ascending: false })
      : Promise.resolve({ data: null }),
  ]);

  const links = new Map<string, string>();
  if (anexos.data?.length) {
    const { data } = await supabase.storage.from("prontuario").createSignedUrls(
      anexos.data.map((a) => a.caminho),
      600,
    );
    data?.forEach((d) => d.path && d.signedUrl && links.set(d.path, d.signedUrl));
  }

  const assinados = (atend.data ?? []).filter((a) => a.status === "assinado" && a.area_ferida_cm2 !== null);
  const pontos = [...assinados].reverse().map((a) => ({ data: dataBR(a.data_atendimento), area: Number(a.area_ferida_cm2) }));

  return (
    <>
      <TituloArea
        titulo={p.nome_social ? `${p.nome_social} (${p.nome})` : p.nome}
        descricao={[
          idade(p.data_nascimento) !== null ? `${idade(p.data_nascimento)} anos` : null,
          p.data_nascimento ? `nascido(a) em ${dataBR(p.data_nascimento)}` : null,
          p.cpf ? `CPF ${p.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        acoes={
          <>
            <Link href={`/prontuario/pacientes/${id}/editar`} className="btn-secundario">
              <Pencil className="h-4 w-4" aria-hidden="true" /> Editar cadastro
            </Link>
            {assina && (
              <form action={novoAtendimento}>
                <input type="hidden" name="paciente_id" value={id} />
                <button type="submit" className="btn-primario">
                  <Plus className="h-5 w-5" aria-hidden="true" /> Novo atendimento
                </button>
              </form>
            )}
          </>
        }
      />

      {p.alergias && (
        <p role="note" className="mb-4 flex gap-2 rounded-xl bg-alerta-fundo p-4 font-semibold text-alerta">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          Alergias: {p.alergias}
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="card min-w-0 xl:col-span-1" aria-labelledby="t-cad">
          <h2 id="t-cad" className="mb-3 text-xl">
            Cadastro
          </h2>
          <dl className="grid gap-2 text-sm">
            {[
              ["Telefone", p.telefone],
              ["E-mail", p.email],
              ["Endereço", p.endereco],
              ["Contato de emergência", p.contato_emergencia],
              ["Convênio", p.convenio],
              ["Unidade", unidades.find((u) => u.slug === p.unidade_preferida)?.nome],
              ["Diabetes", p.diabetes ? `${DIABETES[p.diabetes] ?? p.diabetes}${p.diabetes_desde ? ` (${p.diabetes_desde})` : ""}` : null],
              ["Outras doenças", p.comorbidades],
              ["Remédios", p.medicamentos],
              ["Consentimento LGPD", p.consentimento_em ? dataHoraBR(p.consentimento_em) : "Não registrado"],
            ].map(([r, v]) => (
              <div key={r as string} className="grid gap-0.5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-2">
                <dt className="font-semibold">{r}</dt>
                <dd className="text-grafite-suave [overflow-wrap:anywhere]">{v || "—"}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 border-t border-linha pt-4">
            <h3 className="mb-2 text-base">Conta na área do paciente</h3>
            {p.user_id ? (
              <p className="text-sm text-verde">Vinculada. O paciente vê orientações e documentos liberados.</p>
            ) : (
              <FormVincular pacienteId={id} />
            )}
          </div>
        </section>

        <div className="grid min-w-0 gap-4 xl:col-span-2">
          {clinico && (
            <section className="card" aria-labelledby="t-atend">
              <h2 id="t-atend" className="mb-3 text-xl">
                Atendimentos
              </h2>
              {!atend.data?.length ? (
                <p className="text-grafite-suave">Nenhum atendimento registrado.</p>
              ) : (
                <ul className="divide-y divide-linha">
                  {atend.data.map((a) => (
                    <li key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <Link href={`/prontuario/atendimentos/${a.id}`} className="inline-flex min-h-11 items-center font-semibold text-verde underline-offset-4 hover:underline">
                          {dataHoraBR(a.data_atendimento)} · {MODALIDADE[a.modalidade]}
                        </Link>
                        <p className="text-sm text-grafite-suave">
                          {a.area_ferida_cm2 !== null ? `Área ${a.area_ferida_cm2} cm²` : "Sem medida"}
                          {a.push_total !== null ? ` · PUSH ${a.push_total}` : ""}
                          {a.assinado_por_nome ? ` · ${a.assinado_por_nome}` : ""}
                        </p>
                      </div>
                      <span className={`selo w-fit ${a.status === "assinado" ? "bg-nevoa text-verde" : "bg-aviso-fundo text-aviso"}`}>
                        {a.status === "assinado" ? "Assinado" : "Rascunho"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {clinico && assinados.length > 0 && (
            <section className="card" aria-labelledby="t-evo">
              <h2 id="t-evo" className="mb-3 text-xl">
                Evolução da área das feridas
              </h2>
              <GraficoEvolucao pontos={pontos} />
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[20rem] text-left text-sm">
                  <caption className="sr-only">Área total e PUSH por atendimento</caption>
                  <thead>
                    <tr className="border-b border-linha">
                      <th scope="col" className="py-2 pr-4">Data</th>
                      <th scope="col" className="py-2 pr-4">Área total (cm²)</th>
                      <th scope="col" className="py-2">PUSH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assinados.map((a) => (
                      <tr key={a.id} className="border-b border-linha/60">
                        <td className="py-2 pr-4">{dataBR(a.data_atendimento)}</td>
                        <td className="py-2 pr-4">{a.area_ferida_cm2}</td>
                        <td className="py-2">{a.push_total ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {clinico && (
            <section className="card" aria-labelledby="t-anexos">
              <h2 id="t-anexos" className="mb-3 text-xl">
                Fotos, exames e documentos
              </h2>
              {anexos.data?.length ? (
                <ul className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {anexos.data.map((a) => {
                    const url = links.get(a.caminho);
                    const imagem = /\.(jpe?g|png|webp)$/i.test(a.caminho);
                    return (
                      <li key={a.id} className="overflow-hidden rounded-xl border border-linha">
                        <a href={url} target="_blank" rel="noopener noreferrer" className="block aspect-square bg-nevoa">
                          {imagem && url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={url} alt={a.descricao || a.nome_arquivo} className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <span className="flex h-full flex-col items-center justify-center gap-2 p-2 text-center text-xs">
                              <FileText className="h-8 w-8 text-rosa-texto" aria-hidden="true" />
                              {a.nome_arquivo}
                            </span>
                          )}
                        </a>
                        <div className="p-2 text-xs">
                          <p className="truncate font-semibold">{a.descricao || a.nome_arquivo}</p>
                          <p className="text-grafite-suave">{dataBR(a.criado_em)}</p>
                          <form action={alternarVisibilidadeAnexo}>
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="paciente_id" value={id} />
                            <input type="hidden" name="visivel" value={String(!a.visivel_paciente)} />
                            <button type="submit" className="mt-1 inline-flex min-h-11 items-center gap-1 font-semibold text-verde">
                              {a.visivel_paciente ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
                              {a.visivel_paciente ? "Visível ao paciente" : "Só equipe"}
                              <span className="sr-only">. Alterar visibilidade de {a.nome_arquivo}</span>
                            </button>
                          </form>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mb-4 text-grafite-suave">Nenhum arquivo.</p>
              )}
              <FormAnexo pacienteId={id} />
            </section>
          )}

          {clinico && (
            <section className="card" aria-labelledby="t-anot">
              <h2 id="t-anot" className="mb-3 text-xl">
                Anotações de enfermagem
              </h2>
              {adendos.data?.length ? (
                <ul className="mb-5 grid gap-3">
                  {adendos.data.map((a) => (
                    <li key={a.id} className="rounded-xl bg-nevoa p-3">
                      <p className="whitespace-pre-line">{a.texto}</p>
                      <p className="mt-1 text-xs text-grafite-suave">
                        {a.autor_nome}
                        {a.autor_registro ? ` · ${a.autor_registro}` : ""} · {dataHoraBR(a.criado_em)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
              <FormAdendo pacienteId={id} />
            </section>
          )}

          <section className="card" aria-labelledby="t-solic">
            <h2 id="t-solic" className="mb-3 text-xl">
              Solicitações de agendamento
            </h2>
            {!solic.data?.length ? (
              <p className="text-grafite-suave">Nenhuma solicitação.</p>
            ) : (
              <ul className="divide-y divide-linha">
                {solic.data.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <span>
                      {dataBR(s.criado_em)} · {unidades.find((u) => u.slug === s.unidade_slug)?.nome} · {PERIODOS[s.periodo_preferido]}
                      {s.data_confirmada ? ` · ${dataHoraBR(s.data_confirmada)}` : ""}
                    </span>
                    <span className={`selo ${STATUS_SOLICITACAO[s.status].classe}`}>{STATUS_SOLICITACAO[s.status].rotulo}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
