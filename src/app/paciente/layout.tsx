import type { Metadata } from "next";
import { ShellArea } from "@/components/area/ShellArea";
import { exigirPapel } from "@/lib/auth";

// Área logada: sempre gerada no servidor, nunca em cache estático.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Área do paciente", robots: { index: false, follow: false } };

export default async function LayoutPaciente({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPapel(["paciente"], "/paciente");
  return (
    <ShellArea
      titulo="Área do paciente"
      usuario={perfil.nome || "Paciente"}
      detalheUsuario={perfil.email ?? undefined}
      itens={[
        { href: "/paciente", rotulo: "Início", icone: "inicio", exato: true },
        { href: "/paciente/agendamentos", rotulo: "Agendamentos", icone: "agenda" },
        { href: "/paciente/orientacoes", rotulo: "Orientações", icone: "orientacoes" },
        { href: "/paciente/documentos", rotulo: "Documentos", icone: "documentos" },
        { href: "/paciente/meus-dados", rotulo: "Meus dados", icone: "dados" },
      ]}
    >
      {children}
    </ShellArea>
  );
}
