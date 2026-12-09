"use client";

import { useActionState } from "react";
import { AreaTexto, BotaoEnviar, Mensagem, Selecao } from "@/components/ui/Formulario";
import { solicitarAgendamento } from "../acoes";

export function FormSolicitacao({ unidades, unidadePadrao }: { unidades: { valor: string; rotulo: string }[]; unidadePadrao?: string | null }) {
  const [estado, acao] = useActionState(solicitarAgendamento, undefined);
  return (
    <form action={acao} className="grid gap-4 md:grid-cols-2">
      <Selecao rotulo="Unidade" name="unidade_slug" opcoes={unidades} defaultValue={unidadePadrao ?? ""} required />
      <Selecao
        rotulo="Melhor período"
        name="periodo_preferido"
        required
        opcoes={[
          { valor: "manha", rotulo: "Manhã" },
          { valor: "tarde", rotulo: "Tarde" },
          { valor: "qualquer", rotulo: "Qualquer horário" },
        ]}
      />
      <fieldset className="md:col-span-2">
        <legend className="rotulo">É a sua primeira consulta na Lume?</legend>
        <div className="flex gap-3">
          {[
            ["sim", "Sim"],
            ["nao", "Não, é retorno"],
          ].map(([v, r]) => (
            <label key={v} className="flex min-h-11 items-center gap-2 rounded-xl border border-linha px-4">
              <input type="radio" name="primeira_consulta" value={v} defaultChecked={v === "sim"} className="h-5 w-5 accent-verde" />
              {r}
            </label>
          ))}
        </div>
      </fieldset>
      <AreaTexto
        className="md:col-span-2"
        rotulo="Motivo da consulta"
        name="motivo"
        required
        maxLength={1000}
        ajuda="Ex.: ferida no pé direito há 2 meses; avaliação de rotina dos pés."
      />
      <div className="grid gap-3 md:col-span-2">
        <Mensagem estado={estado} />
        <BotaoEnviar className="btn-primario md:w-fit">Enviar solicitação</BotaoEnviar>
      </div>
    </form>
  );
}
