import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TituloArea } from "@/components/area/TituloArea";
import { exigirPapel, PAPEIS_EQUIPE } from "@/lib/auth";
import { dataBR, idade } from "@/lib/formatos";
import { obterAmbiente } from "@/lib/ambiente";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pacientes" };

const DIABETES: Record<string, string> = { nao: "Não", tipo1: "Tipo 1", tipo2: "Tipo 2", outro: "Outro" };

export default async function ListaPacientes({ searchParams }: PageProps<"/prontuario/pacientes">) {
  await exigirPapel(PAPEIS_EQUIPE);
  const { q } = await searchParams;
  const busca = typeof q === "string" ? q.trim() : "";
  const supabase = await createClient();
  let consulta = supabase
    .from("pacientes")
    .select("id, nome, nome_social, data_nascimento, cpf, telefone, diabetes, user_id, criado_em")
    .order("nome")
    .limit(100);
  const ambiente = await obterAmbiente();
  if (ambiente.slug) consulta = consulta.eq("unidade_preferida", ambiente.slug);
  if (busca) {
    const digitos = busca.replace(/\D/g, "");
    // Remove caracteres que têm significado no filtro do PostgREST
    const termo = busca.replace(/[,()*%\\]/g, " ").trim();
    consulta = digitos.length >= 3 ? consulta.like("cpf", `${digitos}%`) : consulta.ilike("nome", `%${termo}%`);
  }
  const { data: pacientes } = await consulta;

  return (
    <>
      <TituloArea
        titulo="Pacientes"
        descricao={`${busca ? `Resultado para “${busca}”` : "Busque por nome ou CPF."} · ${ambiente.nome}`}
        acoes={
          <Link href="/prontuario/pacientes/novo" className="btn-primario">
            Novo paciente
          </Link>
        }
      />
      <form role="search" className="mb-6 flex gap-2" action="/prontuario/pacientes">
        <label htmlFor="q" className="sr-only">
          Buscar paciente por nome ou CPF
        </label>
        <input id="q" name="q" defaultValue={busca} placeholder="Nome ou CPF" className="campo" type="search" />
        <button type="submit" className="btn-primario min-w-11 px-4">
          <Search className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only md:not-sr-only">Buscar</span>
        </button>
      </form>

      {!pacientes?.length ? (
        <p className="card text-grafite-suave">Nenhum paciente encontrado.</p>
      ) : (
        <>
          {/* Celular e tablet: cards */}
          <ul className="grid gap-3 md:hidden">
            {pacientes.map((p) => (
              <li key={p.id}>
                <Link href={`/prontuario/pacientes/${p.id}`} className="card block hover:bg-nevoa">
                  <span className="block font-titulo text-lg font-medium text-verde">{p.nome_social || p.nome}</span>
                  <span className="mt-1 block text-sm text-grafite-suave">
                    {idade(p.data_nascimento) !== null ? `${idade(p.data_nascimento)} anos · ` : ""}
                    Diabetes: {DIABETES[p.diabetes ?? ""] ?? "—"}
                  </span>
                  <span className="block text-sm text-grafite-suave">{p.telefone ?? "Sem telefone"}</span>
                </Link>
              </li>
            ))}
          </ul>
          {/* Desktop: tabela */}
          <div className="hidden overflow-x-auto rounded-[var(--radius-card)] border border-linha bg-white md:block">
            <table className="w-full min-w-[42rem] text-left">
              <caption className="sr-only">Lista de pacientes</caption>
              <thead className="bg-nevoa text-sm">
                <tr>
                  <th scope="col" className="px-4 py-3">Nome</th>
                  <th scope="col" className="px-4 py-3">Idade</th>
                  <th scope="col" className="px-4 py-3">Diabetes</th>
                  <th scope="col" className="px-4 py-3">Telefone</th>
                  <th scope="col" className="px-4 py-3">Conta</th>
                  <th scope="col" className="px-4 py-3">Cadastro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linha">
                {pacientes.map((p) => (
                  <tr key={p.id} className="hover:bg-nevoa/50">
                    <td className="px-4 py-3">
                      <Link href={`/prontuario/pacientes/${p.id}`} className="inline-flex min-h-11 items-center font-semibold text-verde underline-offset-4 hover:underline">
                        {p.nome_social || p.nome}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{idade(p.data_nascimento) ?? "—"}</td>
                    <td className="px-4 py-3">{DIABETES[p.diabetes ?? ""] ?? "—"}</td>
                    <td className="px-4 py-3">{p.telefone ?? "—"}</td>
                    <td className="px-4 py-3">{p.user_id ? "Vinculada" : "—"}</td>
                    <td className="px-4 py-3">{dataBR(p.criado_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
