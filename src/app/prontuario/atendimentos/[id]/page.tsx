import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TituloArea } from "@/components/area/TituloArea";
import { LogoHorizontal } from "@/components/marca/Logo";
import { BotaoImprimir } from "@/components/prontuario/BotaoImprimir";
import { EditorAtendimento } from "@/components/prontuario/EditorAtendimento";
import { FormAdendo, FormAnexo } from "@/components/prontuario/Formularios";
import { VisualizacaoAtendimento } from "@/components/prontuario/VisualizacaoAtendimento";
import { exigirPapel, PAPEIS_CLINICOS } from "@/lib/auth";
import { unidades } from "@/lib/config";
import { dataBR, dataHoraBR, idade, paraDatetimeLocal } from "@/lib/formatos";
import { normalizarDados } from "@/lib/sae";
import { createClient } from "@/lib/supabase/server";
import { excluirRascunho } from "../../acoes";

export const metadata: Metadata = { title: "Atendimento" };

export default async function PaginaAtendimento({ params }: PageProps<"/prontuario/atendimentos/[id]">) {
  const perfil = await exigirPapel(PAPEIS_CLINICOS);
  const { id } = await params;
  const supabase = await createClient();
  const { data: a } = await supabase
    .from("atendimentos")
    .select("*, pacientes(id, nome, nome_social, data_nascimento, alergias), profiles!atendimentos_profissional_id_fkey(nome, registro_profissional)")
    .eq("id", id)
    .maybeSingle();
  if (!a) notFound();

  const paciente = a.pacientes as unknown as { id: string; nome: string; nome_social: string | null; data_nascimento: string | null; alergias: string | null };
  const profissional = a.profiles as unknown as { nome: string; registro_profissional: string | null } | null;
  const dados = normalizarDados(a.dados);
  const editavel = a.status === "rascunho" && a.profissional_id === perfil.id;

  const [{ data: adendos }, { data: fotos }] = await Promise.all([
    supabase.from("adendos").select("*").eq("atendimento_id", id).order("criado_em"),
    supabase.from("anexos").select("id, caminho, nome_arquivo, descricao").eq("atendimento_id", id).order("criado_em"),
  ]);
  const links = new Map<string, string>();
  if (fotos?.length) {
    const { data } = await supabase.storage.from("prontuario").createSignedUrls(fotos.map((f) => f.caminho), 600);
    data?.forEach((d) => d.path && d.signedUrl && links.set(d.path, d.signedUrl));
  }

  const nomePaciente = paciente.nome_social ? `${paciente.nome_social} (${paciente.nome})` : paciente.nome;

  return (
    <>
      <div className="hidden print:mb-6 print:flex print:items-center print:justify-between print:border-b print:pb-4">
        <LogoHorizontal className="h-12 w-auto" />
        <p className="text-right text-xs">
          Prontuário de enfermagem
          <br />
          Impresso em {dataHoraBR(new Date().toISOString())}
        </p>
      </div>

      <Link href={`/prontuario/pacientes/${paciente.id}`} className="nao-imprimir mb-3 inline-flex min-h-11 items-center gap-1 font-semibold text-verde">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Ficha do paciente
      </Link>
      <TituloArea
        titulo={nomePaciente}
        descricao={`Atendimento de ${dataHoraBR(a.data_atendimento)}${idade(paciente.data_nascimento) !== null ? ` · ${idade(paciente.data_nascimento)} anos` : ""} · ${profissional?.nome ?? ""}`}
        acoes={
          editavel ? (
            <form action={excluirRascunho}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="paciente_id" value={paciente.id} />
              <button type="submit" className="btn-perigo">
                Descartar rascunho
              </button>
            </form>
          ) : (
            <BotaoImprimir />
          )
        }
      />

      {paciente.alergias && (
        <p role="note" className="mb-4 rounded-xl bg-alerta-fundo p-3 font-semibold text-alerta">
          Alergias: {paciente.alergias}
        </p>
      )}

      {editavel ? (
        <>
          <EditorAtendimento
            id={id}
            unidades={unidades.map((u) => ({ valor: u.slug, rotulo: u.nome }))}
            dadosIniciais={dados}
            cabecalhoInicial={{
              modalidade: a.modalidade,
              unidade_slug: a.unidade_slug,
              data_atendimento: paraDatetimeLocal(a.data_atendimento),
              evolucao: a.evolucao ?? "",
              orientacoes_paciente: a.orientacoes_paciente ?? "",
              retorno_em: a.retorno_em,
            }}
          />
          <section className="card mt-6" aria-labelledby="t-fotos">
            <h2 id="t-fotos" className="mb-3 text-xl">
              Fotos deste atendimento
            </h2>
            <Galeria fotos={fotos ?? []} links={links} />
            <FormAnexo pacienteId={paciente.id} atendimentoId={id} />
          </section>
        </>
      ) : (
        <>
          {a.status === "assinado" ? (
            <p className="mb-4 flex gap-2 rounded-xl bg-nevoa p-4 text-sm text-verde">
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Assinado eletronicamente por <strong>{a.assinado_por_nome}</strong>
                {a.assinado_por_registro ? ` (${a.assinado_por_registro})` : ""} em {dataHoraBR(a.assinado_em)}.
                <br />
                <span className="break-all">Código de verificação: {a.hash_conteudo}</span>
              </span>
            </p>
          ) : (
            <p className="mb-4 rounded-xl bg-aviso-fundo p-4 text-sm text-aviso">
              Rascunho de {profissional?.nome}. Só quem iniciou o atendimento pode editar e assinar.
            </p>
          )}
          <VisualizacaoAtendimento dados={dados} evolucao={a.evolucao} orientacoes={a.orientacoes_paciente} retorno={a.retorno_em ? dataBR(a.retorno_em) : null} />

          {fotos && fotos.length > 0 && (
            <section className="card mb-4" aria-labelledby="t-fotos2">
              <h2 id="t-fotos2" className="mb-3 text-xl">
                Fotos
              </h2>
              <Galeria fotos={fotos} links={links} />
            </section>
          )}

          <section className="card mb-4" aria-labelledby="t-adendos">
            <h2 id="t-adendos" className="mb-3 text-xl">
              Adendos
            </h2>
            {adendos?.length ? (
              <ul className="mb-4 grid gap-3">
                {adendos.map((ad) => (
                  <li key={ad.id} className="rounded-xl bg-nevoa p-3 print:break-inside-avoid">
                    <p className="whitespace-pre-line">{ad.texto}</p>
                    <p className="mt-1 text-xs text-grafite-suave">
                      {ad.autor_nome}
                      {ad.autor_registro ? ` · ${ad.autor_registro}` : ""} · {dataHoraBR(ad.criado_em)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-grafite-suave">Nenhum adendo.</p>
            )}
            {a.status === "assinado" && (
              <div className="nao-imprimir">
                <FormAdendo pacienteId={paciente.id} atendimentoId={id} />
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}

function Galeria({ fotos, links }: { fotos: { id: string; caminho: string; nome_arquivo: string; descricao: string | null }[]; links: Map<string, string> }) {
  if (!fotos.length) return <p className="mb-4 text-sm text-grafite-suave">Nenhuma foto.</p>;
  return (
    <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {fotos.map((f) => (
        <li key={f.id}>
          <a href={links.get(f.caminho)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-linha">
            {/\.(jpe?g|png|webp)$/i.test(f.caminho) && links.get(f.caminho) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={links.get(f.caminho)} alt={f.descricao || f.nome_arquivo} className="aspect-square w-full object-cover" loading="lazy" />
            ) : (
              <span className="flex aspect-square items-center justify-center p-2 text-center text-xs">{f.nome_arquivo}</span>
            )}
          </a>
          {f.descricao && <p className="mt-1 truncate text-xs">{f.descricao}</p>}
        </li>
      ))}
    </ul>
  );
}
