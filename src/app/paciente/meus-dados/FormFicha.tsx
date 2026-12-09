"use client";

import { useActionState } from "react";
import { CamposFicha, type ValoresFicha } from "@/components/ficha/CamposFicha";
import { BotaoEnviar, Mensagem } from "@/components/ui/Formulario";
import { salvarFicha } from "../acoes";

export function FormFicha({ valores, jaConsentiu }: { valores: ValoresFicha; jaConsentiu: boolean }) {
  const [estado, acao] = useActionState(salvarFicha, undefined);
  return (
    <form action={acao} className="card md:p-8">
      <CamposFicha v={valores} />
      <label className="mt-8 flex min-h-11 items-start gap-3 rounded-xl bg-nevoa p-4 text-sm">
        <input type="checkbox" name="consentimento" required defaultChecked={jaConsentiu} className="mt-0.5 h-5 w-5 shrink-0 accent-verde" />
        <span>
          Autorizo a Lume Cicatrização a usar estes dados de saúde para o meu atendimento, conforme a
          política de privacidade (LGPD).
        </span>
      </label>
      <div className="mt-6 grid gap-3">
        <Mensagem estado={estado} />
        <BotaoEnviar className="btn-primario md:w-fit">Salvar dados</BotaoEnviar>
      </div>
    </form>
  );
}
