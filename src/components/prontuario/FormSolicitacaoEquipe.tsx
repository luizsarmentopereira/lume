"use client";

import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem, Selecao } from "@/components/ui/Formulario";
import { atualizarSolicitacao } from "@/app/prontuario/acoes";

export function FormSolicitacaoEquipe({
  id,
  status,
  dataConfirmada,
  observacao,
  filtro,
}: {
  filtro: string;
  id: string;
  status: string;
  dataConfirmada: string;
  observacao: string;
}) {
  const [estado, acao] = useActionState(atualizarSolicitacao, undefined);
  return (
    <form action={acao} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[10rem_14rem_1fr_auto] lg:items-end">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="filtro" value={filtro} />
      <Selecao
        id={`st-${id}`}
        rotulo="Situação"
        name="status"
        vazio={null}
        defaultValue={status}
        opcoes={[
          { valor: "pendente", rotulo: "Pendente" },
          { valor: "confirmada", rotulo: "Confirmada" },
          { valor: "realizada", rotulo: "Realizada" },
          { valor: "cancelada", rotulo: "Cancelada" },
        ]}
      />
      <Campo id={`dt-${id}`} rotulo="Data e horário" name="data_confirmada" type="datetime-local" defaultValue={dataConfirmada} />
      <Campo id={`ob-${id}`} rotulo="Recado ao paciente" name="observacao_equipe" maxLength={500} defaultValue={observacao} />
      <BotaoEnviar className="btn-primario">Salvar</BotaoEnviar>
      <div className="sm:col-span-2 lg:col-span-4">
        <Mensagem estado={estado} />
      </div>
    </form>
  );
}
