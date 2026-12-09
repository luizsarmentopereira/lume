"use client";

import { useActionState } from "react";
import { CamposFicha, type ValoresFicha } from "@/components/ficha/CamposFicha";
import { BotaoEnviar, Campo, Mensagem } from "@/components/ui/Formulario";
import { salvarPaciente } from "../acoes";

export function FormPaciente({ id, valores = {} }: { id?: string; valores?: ValoresFicha }) {
  const [estado, acao] = useActionState(salvarPaciente, undefined);
  return (
    <form action={acao} className="card md:p-8">
      {id && <input type="hidden" name="id" value={id} />}
      <CamposFicha v={valores} />
      <Campo className="mt-4 md:w-1/2" rotulo="E-mail do paciente" name="email" type="email" defaultValue={valores.email ?? undefined} />
      {!id && (
        <label className="mt-8 flex min-h-11 items-start gap-3 rounded-xl bg-nevoa p-4 text-sm">
          <input type="checkbox" name="consentimento" required className="mt-0.5 h-5 w-5 shrink-0 accent-verde" />
          <span>O paciente (ou responsável) autorizou o uso dos dados de saúde para o atendimento (LGPD).</span>
        </label>
      )}
      <div className="mt-6 grid gap-3">
        <Mensagem estado={estado} />
        <BotaoEnviar className="btn-primario md:w-fit">{id ? "Salvar alterações" : "Criar ficha"}</BotaoEnviar>
      </div>
    </form>
  );
}
