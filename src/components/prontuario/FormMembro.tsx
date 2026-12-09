"use client";

import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem, Selecao } from "@/components/ui/Formulario";
import { atualizarMembro } from "@/app/prontuario/acoes";

export function FormMembro({
  m,
  unidades,
}: {
  m: { id: string; papel: string; registro_profissional: string | null; unidade_slug: string | null; ativo: boolean };
  unidades: { valor: string; rotulo: string }[];
}) {
  const [estado, acao] = useActionState(atualizarMembro, undefined);
  return (
    <form action={acao} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end">
      <input type="hidden" name="id" value={m.id} />
      <Selecao
        id={`p-${m.id}`}
        rotulo="Papel"
        name="papel"
        vazio={null}
        defaultValue={m.papel}
        opcoes={[
          { valor: "paciente", rotulo: "Paciente (sem acesso à equipe)" },
          { valor: "recepcao", rotulo: "Recepção" },
          { valor: "tecnico", rotulo: "Técnico(a) de enfermagem" },
          { valor: "enfermeiro", rotulo: "Enfermeiro(a)" },
          { valor: "admin", rotulo: "Administração / RT" },
        ]}
      />
      <Campo id={`r-${m.id}`} rotulo="COREN" name="registro_profissional" placeholder="COREN-SP 000000" defaultValue={m.registro_profissional ?? ""} />
      <Selecao id={`u-${m.id}`} rotulo="Unidade" name="unidade_slug" vazio="Ambas" defaultValue={m.unidade_slug ?? ""} opcoes={unidades} />
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="ativo" defaultChecked={m.ativo} className="h-5 w-5 accent-verde" />
        Ativo
      </label>
      <BotaoEnviar className="btn-primario">Salvar</BotaoEnviar>
      <div className="sm:col-span-2 lg:col-span-5">
        <Mensagem estado={estado} />
      </div>
    </form>
  );
}
