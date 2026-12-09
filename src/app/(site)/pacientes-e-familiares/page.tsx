import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";

export const metadata: Metadata = {
  title: "Pacientes e familiares",
  description: "Como funciona o atendimento na Lume Cicatrização e respostas para as dúvidas mais comuns.",
};

const perguntas = [
  ["Preciso de encaminhamento médico?", "Não. Você pode agendar diretamente. Se tiver encaminhamento ou exames, traga na consulta."],
  ["Quanto tempo dura a consulta?", "A primeira avaliação dura cerca de uma hora. Os retornos costumam ser mais curtos."],
  ["Vocês atendem convênio?", "Os convênios aceitos serão informados na inauguração. Fale com a recepção pelo WhatsApp."],
  ["Um familiar pode acompanhar?", "Sim, e é muito bem-vindo. Quem cuida em casa também recebe as orientações."],
  ["Como vejo as orientações depois da consulta?", "Na área do paciente, com login e senha. Lá ficam as orientações de cuidado e a data do retorno."],
  ["Meus dados ficam seguros?", "Sim. O prontuário é eletrônico, com acesso restrito à equipe e registro de quem acessou, conforme a LGPD."],
];

export default function PaginaPacientes() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Pacientes e familiares"
        titulo="Você e sua família no centro do cuidado"
        descricao="Explicamos cada etapa do tratamento e deixamos as orientações por escrito para você seguir em casa."
      />
      <section className="container-lume py-10 md:py-16" aria-labelledby="t-area">
        <div className="card grid gap-4 md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div>
            <h2 id="t-area" className="text-2xl">
              Área do paciente
            </h2>
            <p className="mt-2 text-grafite-suave">
              Faça seu pré-cadastro, solicite horários, veja as orientações de cuidado e envie exames
              antes da consulta.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/cadastro" className="btn-primario">
              Criar conta
            </Link>
            <Link href="/entrar" className="btn-secundario">
              Entrar
            </Link>
          </div>
        </div>
      </section>
      <section id="perguntas" className="container-lume scroll-mt-24 pb-14" aria-labelledby="t-faq">
        <h2 id="t-faq" className="mb-6 text-3xl">
          Perguntas frequentes
        </h2>
        <div className="grid gap-3">
          {perguntas.map(([p, r]) => (
            <details key={p} className="card group p-0">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-titulo text-lg font-medium text-verde">
                {p}
                <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-grafite-suave">{r}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
