import type { Metadata } from "next";
import { LogoHorizontal } from "@/components/marca/Logo";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";

export const metadata: Metadata = { title: "Sobre a Lume" };

export default function PaginaSobre() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Sobre a Lume"
        titulo="Luz para o processo de cicatrização"
        descricao="A Lume nasceu para oferecer um cuidado especializado, acolhedor e bem documentado a quem convive com feridas que demoram a fechar."
      />
      <div className="container-lume grid gap-8 py-10 md:grid-cols-[2fr_1fr] md:py-16">
        <div className="space-y-4 text-lg text-grafite-suave">
          <p>
            Nossa equipe de enfermagem é especializada no tratamento de feridas e no cuidado do pé
            diabético. Cada atendimento segue o Processo de Enfermagem: avaliação, diagnóstico,
            planejamento, implementação e evolução.
          </p>
          <p>
            Registramos medidas e fotos da ferida em cada consulta. Assim, você e a equipe acompanham
            a evolução de perto e ajustam o tratamento quando for preciso.
          </p>
          <p className="text-base">Conteúdo provisório: a equipe e a história da clínica serão apresentadas na inauguração.</p>
        </div>
        <div className="card flex items-center justify-center">
          <LogoHorizontal className="h-auto w-full max-w-xs" />
        </div>
      </div>
    </>
  );
}
