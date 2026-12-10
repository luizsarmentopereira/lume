import { obterPerfil } from "@/lib/auth";
import { unidades } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Exporta os atendimentos pseudonimizados em CSV, para a análise em R. Só administrador. */
export async function GET(request: Request) {
  const perfil = await obterPerfil();
  if (!perfil || perfil.papel !== "admin" || !perfil.ativo) {
    return new Response("Acesso restrito ao administrador.", { status: 403 });
  }
  const param = new URL(request.url).searchParams.get("unidade");
  const unidade = unidades.some((u) => u.slug === param) ? param : null;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dados_analise", { p_unidade: unidade ?? undefined });
  if (error || !data) return new Response("Não foi possível exportar.", { status: 500 });

  const linhas = data as Record<string, unknown>[];
  const colunas = linhas.length ? Object.keys(linhas[0]) : ["paciente_cod"];
  const celula = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [colunas.join(","), ...linhas.map((l) => colunas.map((c) => celula(l[c])).join(","))].join("\n");
  const hoje = new Date().toISOString().slice(0, 10);

  // Registra a exportação na auditoria (dado de saúde saindo do sistema)
  await supabase.from("auditoria").insert({ usuario_id: perfil.id, acao: "EXPORTACAO", tabela: "atendimentos", detalhes: { unidade, linhas: linhas.length } });

  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lume-dados-analise-${unidade ?? "todas"}-${hoje}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
