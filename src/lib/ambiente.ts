import "server-only";
import { cookies } from "next/headers";
import { obterPerfil } from "./auth";
import { unidades } from "./config";

/** Cookie com a unidade (clínica) que o administrador escolheu ver. */
export const COOKIE_AMBIENTE = "lume_ambiente";

export type Ambiente = { slug: string | null; nome: string };

export const TODAS: Ambiente = { slug: null, nome: "Todas as unidades" };

export function ambientePorSlug(slug: string | null | undefined): Ambiente {
  const u = unidades.find((x) => x.slug === slug);
  return u ? { slug: u.slug, nome: u.nome } : TODAS;
}

/**
 * Unidade em uso nas telas do prontuário.
 * Só o administrador troca de ambiente; para os demais vale "todas".
 */
export async function obterAmbiente(): Promise<Ambiente> {
  const perfil = await obterPerfil();
  if (perfil?.papel !== "admin") return TODAS;
  const valor = (await cookies()).get(COOKIE_AMBIENTE)?.value;
  return ambientePorSlug(valor);
}
