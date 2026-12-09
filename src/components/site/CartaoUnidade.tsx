import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { linkAgendamento, linkMapaEmbed, linkMapaRota, type Unidade } from "@/lib/config";
import { IconeWhatsApp } from "./IconeWhatsApp";

export function CartaoUnidade({ u, comMapa = true }: { u: Unidade; comMapa?: boolean }) {
  return (
    <article className="card overflow-hidden p-0" aria-labelledby={`un-${u.slug}`}>
      {comMapa && (
        <iframe
          title={`Mapa da ${u.nome}`}
          src={linkMapaEmbed(u)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/3] w-full border-0 md:aspect-[16/9]"
        />
      )}
      <div className="grid gap-5 p-5 md:p-6">
        <h2 id={`un-${u.slug}`} className="text-2xl">
          {u.nome}
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-rosa-texto" aria-hidden="true" />
            <div>
              <dt className="font-semibold">Endereço</dt>
              <dd className="text-grafite-suave">
                {u.endereco}
                <br />
                {u.bairro} · {u.cidade} · CEP {u.cep}
              </dd>
            </div>
          </div>
          <div className="flex gap-3">
            <Clock className="mt-1 h-5 w-5 shrink-0 text-rosa-texto" aria-hidden="true" />
            <div>
              <dt className="font-semibold">Horários</dt>
              {u.horarios.map((h) => (
                <dd key={h.dias} className="text-grafite-suave">
                  {h.dias}: {h.horas}
                </dd>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <Phone className="mt-1 h-5 w-5 shrink-0 text-rosa-texto" aria-hidden="true" />
            <div>
              <dt className="font-semibold">Telefone e WhatsApp</dt>
              <dd>
                <a href={`tel:+${u.whatsapp}`} className="inline-flex min-h-11 items-center text-verde underline">
                  {u.telefoneExibicao}
                </a>
              </dd>
            </div>
          </div>
          <div className="flex gap-3">
            <Mail className="mt-1 h-5 w-5 shrink-0 text-rosa-texto" aria-hidden="true" />
            <div>
              <dt className="font-semibold">E-mail</dt>
              <dd>
                <a href={`mailto:${u.email}`} className="inline-flex min-h-11 items-center break-all text-verde underline">
                  {u.email}
                </a>
              </dd>
            </div>
          </div>
        </dl>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={linkAgendamento(u)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
            <IconeWhatsApp />
            Agendar nesta unidade
            <span className="sr-only">(WhatsApp, abre em nova aba)</span>
          </a>
          <a href={linkMapaRota(u)} target="_blank" rel="noopener noreferrer" className="btn-secundario">
            <Navigation className="h-5 w-5" aria-hidden="true" />
            Como chegar
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>
      </div>
    </article>
  );
}
