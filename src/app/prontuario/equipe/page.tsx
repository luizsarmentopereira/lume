import type { Metadata } from "next";
import { TituloArea } from "@/components/area/TituloArea";
import { FormMembro } from "@/components/prontuario/FormMembro";
import { exigirPapel, NOME_PAPEL, type Papel } from "@/lib/auth";
import { unidades } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Equipe" };

export default async function Equipe({ searchParams }: PageProps<"/prontuario/equipe">) {
  await exigirPapel(["admin"]);
  const { email } = await searchParams;
  const busca = typeof email === "string" ? email.trim().toLowerCase() : "";
  const supabase = await createClient();
  const { data: equipe } = await supabase.from("profiles").select("*").neq("papel", "paciente").order("nome");
  const { data: encontrado } = busca
    ? await supabase.from("profiles").select("*").eq("email", busca).maybeSingle() // o Supabase Auth guarda e-mails em minúsculas
    : { data: null };
  const opUnidades = unidades.map((u) => ({ valor: u.slug, rotulo: u.nome }));

  return (
    <>
      <TituloArea titulo="Equipe" descricao="Libere o acesso de novos membros e ajuste perfis. Toda alteração fica na auditoria." />

      <section className="card mb-6" aria-labelledby="t-add">
        <h2 id="t-add" className="text-xl">
          Liberar acesso para um novo membro
        </h2>
        <p className="mt-1 mb-4 text-sm text-grafite-suave">
          1. A pessoa cria uma conta em “Criar conta” no site. 2. Busque pelo e-mail dela aqui. 3. Escolha o papel e salve.
        </p>
        <form className="flex gap-2" action="/prontuario/equipe">
          <label htmlFor="email" className="sr-only">
            E-mail
          </label>
          <input id="email" name="email" type="email" required defaultValue={busca} placeholder="email@exemplo.com" className="campo" />
          <button type="submit" className="btn-secundario">
            Buscar
          </button>
        </form>
        {busca && (
          <div className="mt-4">
            {encontrado ? (
              <div className="rounded-xl border border-linha p-4">
                <p className="mb-3 font-semibold">
                  {encontrado.nome} · {encontrado.email} · {NOME_PAPEL[encontrado.papel as Papel]}
                </p>
                <FormMembro m={encontrado} unidades={opUnidades} />
              </div>
            ) : (
              <p className="text-sm text-aviso">Nenhuma conta com esse e-mail. Peça para a pessoa criar a conta no site primeiro.</p>
            )}
          </div>
        )}
      </section>

      <ul className="grid gap-4">
        {equipe?.map((m) => (
          <li key={m.id} className="card">
            <p className="font-titulo text-lg font-medium text-verde">{m.nome || "(sem nome)"}</p>
            <p className="mb-3 text-sm text-grafite-suave">
              {m.email} · {NOME_PAPEL[m.papel as Papel]}
              {!m.ativo && " · desativado"}
            </p>
            <FormMembro m={m} unidades={opUnidades} />
          </li>
        ))}
      </ul>
    </>
  );
}
