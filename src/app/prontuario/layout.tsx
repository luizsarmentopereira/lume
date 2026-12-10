import type { Metadata } from "next";
import { ShellArea } from "@/components/area/ShellArea";
import type { ItemNav } from "@/components/area/NavArea";
import { exigirPapel, NOME_PAPEL, PAPEIS_EQUIPE } from "@/lib/auth";
import { SeletorAmbiente } from "@/components/prontuario/SeletorAmbiente";
import { obterAmbiente } from "@/lib/ambiente";
import { unidades } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

// Área logada: sempre gerada no servidor, nunca em cache estático.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Prontuário", template: "%s | Prontuário Lume" },
  robots: { index: false, follow: false },
};

export default async function LayoutProntuario({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPapel(PAPEIS_EQUIPE, "/prontuario");
  const supabase = await createClient();
  const ambiente = await obterAmbiente();
  let pendentes = supabase.from("solicitacoes_agendamento").select("id", { count: "exact", head: true }).eq("status", "pendente");
  if (ambiente.slug) pendentes = pendentes.eq("unidade_slug", ambiente.slug);
  const { count } = await pendentes;

  const itens: ItemNav[] = [
    { href: "/prontuario", rotulo: "Painel", icone: "inicio", exato: true },
    { href: "/prontuario/pacientes", rotulo: "Pacientes", icone: "pacientes" },
    { href: "/prontuario/solicitacoes", rotulo: "Solicitações", icone: "solicitacoes", contador: count ?? 0 },
  ];
  if (perfil.papel === "admin") {
    itens.push(
      { href: "/prontuario/indicadores", rotulo: "Indicadores", icone: "indicadores" },
      { href: "/prontuario/equipe", rotulo: "Equipe", icone: "equipe" },
      { href: "/prontuario/auditoria", rotulo: "Auditoria", icone: "auditoria" },
    );
  }

  return (
    <ShellArea
      titulo="Prontuário"
      usuario={perfil.nome || perfil.email || "Equipe"}
      detalheUsuario={`${NOME_PAPEL[perfil.papel]}${perfil.registro_profissional ? ` · ${perfil.registro_profissional}` : ""}`}
      itens={itens}
      topoNav={
        perfil.papel === "admin" ? (
          <SeletorAmbiente atual={ambiente.slug} opcoes={unidades.map((u) => ({ slug: u.slug, nome: u.nome }))} />
        ) : undefined
      }
    >
      {children}
    </ShellArea>
  );
}
