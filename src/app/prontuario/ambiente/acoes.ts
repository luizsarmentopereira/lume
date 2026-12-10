"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { exigirPapel } from "@/lib/auth";
import { COOKIE_AMBIENTE } from "@/lib/ambiente";
import { unidades } from "@/lib/config";

/** Troca a unidade (clínica 1, clínica 2 ou todas) que o administrador está vendo. */
export async function trocarAmbiente(form: FormData) {
  await exigirPapel(["admin"], "/prontuario");
  const slug = String(form.get("ambiente") ?? "");
  const jar = await cookies();
  if (unidades.some((u) => u.slug === slug)) {
    jar.set(COOKIE_AMBIENTE, slug, { path: "/prontuario", httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365 });
  } else {
    jar.delete({ name: COOKIE_AMBIENTE, path: "/prontuario" });
  }
  revalidatePath("/prontuario", "layout");
}
