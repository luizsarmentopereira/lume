import { Download, FileText } from "lucide-react";
import { TituloArea } from "@/components/area/TituloArea";
import { dataBR } from "@/lib/formatos";
import { minhaFicha } from "../dados";
import { FormEnvio } from "./FormEnvio";

const TIPOS: Record<string, string> = {
  enviado_paciente: "Enviado por você",
  documento: "Documento da clínica",
  exame: "Exame",
  foto_ferida: "Foto da ferida",
};

export default async function DocumentosPaciente() {
  const { supabase, ficha } = await minhaFicha();
  const { data: anexos } = ficha
    ? await supabase.from("anexos").select("*").order("criado_em", { ascending: false })
    : { data: [] };

  // Links temporários (10 minutos): o bucket é privado
  const links = new Map<string, string>();
  if (anexos?.length) {
    const { data } = await supabase.storage.from("prontuario").createSignedUrls(anexos.map((a) => a.caminho), 600);
    data?.forEach((d) => d.path && d.signedUrl && links.set(d.path, d.signedUrl));
  }

  return (
    <>
      <TituloArea titulo="Documentos e exames" descricao="Envie exames antes da consulta e baixe os documentos da clínica." />
      <section className="card mb-6 md:p-6" aria-labelledby="t-env">
        <h2 id="t-env" className="mb-4 text-xl">
          Enviar exame ou documento
        </h2>
        {ficha ? <FormEnvio /> : <p>Complete seu pré-cadastro para enviar documentos.</p>}
      </section>
      <section aria-labelledby="t-lista">
        <h2 id="t-lista" className="mb-3 text-xl">
          Arquivos
        </h2>
        {!anexos?.length ? (
          <p className="text-grafite-suave">Nenhum arquivo ainda.</p>
        ) : (
          <ul className="grid gap-3">
            {anexos.map((a) => (
              <li key={a.id} className="card flex items-center gap-4">
                <FileText className="h-6 w-6 shrink-0 text-rosa-texto" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{a.descricao || a.nome_arquivo}</p>
                  <p className="text-sm text-grafite-suave">
                    {TIPOS[a.tipo]} · {dataBR(a.criado_em)}
                  </p>
                </div>
                {links.get(a.caminho) && (
                  <a href={links.get(a.caminho)} target="_blank" rel="noopener noreferrer" className="btn-secundario min-w-11 px-3">
                    <Download className="h-5 w-5" aria-hidden="true" />
                    <span className="sr-only md:not-sr-only">Abrir</span>
                    <span className="sr-only"> {a.nome_arquivo}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
