import type { Metadata } from "next";
import Link from "next/link";
import { TituloArea } from "@/components/area/TituloArea";
import { exigirPapel } from "@/lib/auth";
import { dataHoraBR } from "@/lib/formatos";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Auditoria" };

const ACOES: Record<string, string> = {
  INSERT: "Criou",
  UPDATE: "Alterou",
  DELETE: "Excluiu",
  EXPORTACAO: "Exportou dados anonimizados de",
  ACESSO: "Abriu a ficha",
  ASSINATURA: "Assinou",
};
const TABELAS: Record<string, string> = {
  pacientes: "ficha",
  atendimentos: "atendimento",
  adendos: "adendo",
  anexos: "anexo",
  profiles: "perfil de acesso",
};

export default async function Auditoria({ searchParams }: PageProps<"/prontuario/auditoria">) {
  await exigirPapel(["admin"]);
  const { paciente } = await searchParams;
  const supabase = await createClient();
  let consulta = supabase.from("auditoria").select("*").order("em", { ascending: false }).limit(200);
  if (typeof paciente === "string" && /^[0-9a-f-]{36}$/.test(paciente)) consulta = consulta.eq("paciente_id", paciente);
  const { data: linhas } = await consulta;

  const ids = [...new Set((linhas ?? []).flatMap((l) => [l.usuario_id, l.paciente_id]).filter(Boolean))] as string[];
  const [{ data: perfis }, { data: pacientes }] = await Promise.all([
    supabase.from("profiles").select("id, nome").in("id", ids),
    supabase.from("pacientes").select("id, nome").in("id", ids),
  ]);
  const nomeUsuario = new Map(perfis?.map((p) => [p.id, p.nome]));
  const nomePaciente = new Map(pacientes?.map((p) => [p.id, p.nome]));

  return (
    <>
      <TituloArea titulo="Auditoria" descricao="Últimos 200 registros de acesso e alteração no prontuário (LGPD)." />
      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-linha bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">Registros de auditoria</caption>
          <thead className="bg-nevoa">
            <tr>
              <th scope="col" className="px-4 py-3">Quando</th>
              <th scope="col" className="px-4 py-3">Quem</th>
              <th scope="col" className="px-4 py-3">O quê</th>
              <th scope="col" className="px-4 py-3">Paciente</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linha">
            {linhas?.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2 whitespace-nowrap">{dataHoraBR(l.em)}</td>
                <td className="px-4 py-2">{l.usuario_id ? nomeUsuario.get(l.usuario_id) ?? "—" : "Sistema"}</td>
                <td className="px-4 py-2">
                  {ACOES[l.acao] ?? l.acao} {l.acao !== "ACESSO" ? TABELAS[l.tabela] ?? l.tabela : ""}
                  {l.detalhes?.papel ? ` (papel: ${l.detalhes.papel})` : ""}
                </td>
                <td className="px-4 py-2">
                  {l.paciente_id ? (
                    <Link href={`/prontuario/auditoria?paciente=${l.paciente_id}`} className="inline-flex min-h-11 items-center text-verde underline">
                      {nomePaciente.get(l.paciente_id) ?? "—"}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
