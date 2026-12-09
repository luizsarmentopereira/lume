import { CalendarClock, ClipboardList, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";
import { IconeWhatsApp } from "@/components/site/IconeWhatsApp";
import { linkAgendamento, unidades } from "@/lib/config";

export const metadata: Metadata = {
  title: "Agendar consulta",
  description: "Agende sua avaliação na Lume Cicatrização pelo WhatsApp ou pela área do paciente.",
};

export default function PaginaAgendar() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Agendamento"
        titulo="Agende sua avaliação"
        descricao="Escolha a unidade e fale com a recepção pelo WhatsApp. Se preferir, peça o horário pela área do paciente e nós entramos em contato."
      />
      <div className="container-lume grid gap-6 py-10 md:py-16 lg:grid-cols-3">
        {unidades.map((u) => (
          <article key={u.slug} className="card flex flex-col">
            <h2 className="text-2xl">{u.nome}</h2>
            <p className="mt-2 flex gap-2 text-grafite-suave">
              <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              {u.endereco}, {u.bairro}
            </p>
            <ul className="mt-2 text-sm text-grafite-suave">
              {u.horarios.map((h) => (
                <li key={h.dias}>
                  {h.dias}: {h.horas}
                </li>
              ))}
            </ul>
            <div className="mt-auto grid gap-2 pt-6">
              <a href={linkAgendamento(u)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                <IconeWhatsApp />
                Agendar pelo WhatsApp
                <span className="sr-only"> na {u.nome} (abre em nova aba)</span>
              </a>
              <Link href={`/unidades/${u.slug}`} className="btn-secundario">
                Ver mapa e contatos
                <span className="sr-only"> da {u.nome}</span>
              </Link>
            </div>
          </article>
        ))}
        <article className="card flex flex-col bg-nevoa">
          <h2 className="text-2xl">Pela área do paciente</h2>
          <p className="mt-2 text-grafite-suave">
            Crie sua conta, preencha o pré-cadastro e envie a solicitação. A recepção confirma a data
            e o horário com você.
          </p>
          <div className="mt-auto pt-6">
            <Link href="/paciente/agendamentos" className="btn-primario w-full">
              Solicitar horário
            </Link>
          </div>
        </article>
      </div>

      <section className="container-lume pb-14" aria-labelledby="titulo-levar">
        <h2 id="titulo-levar" className="mb-4 text-2xl">
          O que levar na primeira consulta
        </h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {[
            { i: ClipboardList, t: "Documento com foto, CPF e carteirinha do convênio, se tiver." },
            { i: ClipboardList, t: "Exames recentes (glicemia, hemoglobina glicada, doppler, se tiver)." },
            { i: CalendarClock, t: "Lista dos remédios que você usa e dos curativos já feitos." },
          ].map(({ i: Icone, t }) => (
            <li key={t} className="card flex gap-3">
              <Icone className="mt-0.5 h-5 w-5 shrink-0 text-rosa-texto" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
