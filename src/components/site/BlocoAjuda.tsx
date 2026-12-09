import { clinica, linkWhatsApp } from "@/lib/config";
import { IconeWhatsApp } from "./IconeWhatsApp";

/** Bloco "Precisa de ajuda?" exibido antes do rodapé. */
export function BlocoAjuda() {
  return (
    <section aria-labelledby="titulo-ajuda" className="bg-nevoa">
      <div className="container-lume flex flex-col items-start gap-5 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="titulo-ajuda" className="text-2xl md:text-3xl">
            Precisa de ajuda?
          </h2>
          <p className="mt-2 max-w-xl text-grafite-suave">
            Fale com a nossa equipe pelo WhatsApp. Tiramos dúvidas sobre o atendimento, convênios e a
            melhor unidade para você.
          </p>
        </div>
        <a
          href={linkWhatsApp(clinica.whatsappCentral, "Olá! Tenho uma dúvida sobre a Lume Cicatrização.")}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp w-full md:w-auto"
        >
          <IconeWhatsApp />
          Conversar no WhatsApp
          <span className="sr-only">(abre em nova aba)</span>
        </a>
      </div>
    </section>
  );
}
