import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./supabase/server";
import { supabaseConfigurado } from "./supabase/env";

export type Papel = "paciente" | "recepcao" | "tecnico" | "enfermeiro" | "admin";

export type Perfil = {
  id: string;
  nome: string;
  email: string | null;
  telefone: string | null;
  papel: Papel;
  registro_profissional: string | null;
  unidade_slug: string | null;
  ativo: boolean;
};

export const PAPEIS_EQUIPE: Papel[] = ["recepcao", "tecnico", "enfermeiro", "admin"];
export const PAPEIS_CLINICOS: Papel[] = ["tecnico", "enfermeiro", "admin"];
export const PAPEIS_ASSINAM: Papel[] = ["enfermeiro", "admin"];

export const NOME_PAPEL: Record<Papel, string> = {
  paciente: "Paciente",
  recepcao: "Recepção",
  tecnico: "Técnico(a) de enfermagem",
  enfermeiro: "Enfermeiro(a)",
  admin: "Administração / RT",
};

/** Perfil do usuário logado (uma consulta por requisição). */
export const obterPerfil = cache(async (): Promise<Perfil | null> => {
  if (!supabaseConfigurado) return null;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", uid).single();
  return (data as Perfil) ?? null;
});

/** Exige login e um dos papéis informados. Use no topo de páginas e Server Actions. */
export async function exigirPapel(papeis: Papel[], proximo = "/") {
  const perfil = await obterPerfil();
  if (!perfil) redirect(`/entrar?proximo=${encodeURIComponent(proximo)}`);
  if (!perfil.ativo || !papeis.includes(perfil.papel)) {
    redirect(perfil.papel === "paciente" ? "/paciente" : "/prontuario");
  }
  return perfil;
}

export function destinoInicial(papel: Papel) {
  return papel === "paciente" ? "/paciente" : "/prontuario";
}
