import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";
import { IconeWhatsApp } from "@/components/site/IconeWhatsApp";
import { clinica, linkWhatsApp } from "@/lib/config";

export const metadata: Metadata = {
  title: "Profissionais de saúde",
  description: "Encaminhe pacientes com feridas ou pé diabético para avaliação na Lume Cicatrização.",
};

export default function PaginaProfissionais() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Profissionais de saúde"
        titulo="Encaminhe seu paciente"
        descricao="Médicos, enfermeiros, podólogos e outros profissionais podem encaminhar pacientes. Devolvemos um relatório da avaliação e da evolução, com autorização do paciente."
      />
      <div className="container-lume grid gap-6 py-10 md:grid-cols-2 md:py-16">
        <section className="card md:p-8" aria-labelledby="t-quando">
          <h2 id="t-quando" className="text-2xl">
            Quando encaminhar
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-grafite-suave">
            <li>Ferida sem melhora após 4 semanas de tratamento</li>
            <li>Paciente com diabetes e risco alto para úlcera nos pés</li>
            <li>Lesão por pressão em paciente acamado</li>
            <li>Deiscência ou cicatrização lenta de ferida cirúrgica</li>
          </ul>
        </section>
        <section className="card md:p-8" aria-labelledby="t-como">
          <h2 id="t-como" className="text-2xl">
            Como encaminhar
          </h2>
          <p className="mt-4 text-grafite-suave">
            Envie pelo WhatsApp o nome do paciente, o telefone de contato e um resumo do caso. A
            recepção agenda a avaliação e confirma com você.
          </p>
          <a
            href={linkWhatsApp(clinica.whatsappCentral, "Olá! Sou profissional de saúde e gostaria de encaminhar um paciente.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-6"
          >
            <IconeWhatsApp />
            Encaminhar pelo WhatsApp
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </section>
      </div>
    </>
  );
}
