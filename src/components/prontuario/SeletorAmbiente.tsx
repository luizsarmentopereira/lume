"use client";

import { Building2 } from "lucide-react";
import { useTransition } from "react";
import { trocarAmbiente } from "@/app/prontuario/ambiente/acoes";

/** Escolha da unidade (ambiente de dados) para o administrador. */
export function SeletorAmbiente({ atual, opcoes }: { atual: string | null; opcoes: { slug: string; nome: string }[] }) {
  const [pendente, iniciar] = useTransition();
  return (
    <form action={trocarAmbiente} className="px-4 pb-3">
      <label htmlFor="ambiente" className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-verde">
        <Building2 className="h-4 w-4" aria-hidden="true" />
        Ambiente de dados
      </label>
      <select
        id="ambiente"
        name="ambiente"
        defaultValue={atual ?? ""}
        disabled={pendente}
        onChange={(e) => {
          const form = e.currentTarget.form;
          if (form) iniciar(() => trocarAmbiente(new FormData(form)));
        }}
        className="campo min-h-11 w-full"
      >
        <option value="">Todas as unidades</option>
        {opcoes.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.nome}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="btn-secundario mt-2 w-full">
          Aplicar
        </button>
      </noscript>
    </form>
  );
}
