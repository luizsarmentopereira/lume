import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";

export const metadata: Metadata = { title: "Termos de uso" };

export default function PaginaTermos() {
  return (
    <>
      <CabecalhoPagina titulo="Termos de uso" descricao="Regras para usar o site e a área do paciente." />
      <article className="container-lume max-w-3xl space-y-6 py-10 md:py-16">
        <p className="rounded-xl bg-aviso-fundo p-4 text-sm text-aviso">
          Modelo inicial. Deve ser revisado por um profissional jurídico antes da publicação.
        </p>
        {[
          ["Conteúdo educativo", "As informações do site são educativas e não substituem a consulta com um profissional de saúde."],
          ["Conta pessoal", "A conta da área do paciente é pessoal. Não compartilhe sua senha. Familiares que cuidam do paciente devem combinar o acesso com a equipe."],
          ["Urgências", "O site e o WhatsApp não são canais de urgência. Em caso de urgência, procure um pronto-socorro ou ligue 192 (SAMU)."],
          ["Agendamentos", "A solicitação de horário só vale depois de confirmada pela recepção."],
        ].map(([t, d]) => (
          <section key={t}>
            <h2 className="text-2xl">{t}</h2>
            <p className="mt-2 text-grafite-suave">{d}</p>
          </section>
        ))}
      </article>
    </>
  );
}
