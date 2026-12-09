"use client";

import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem } from "@/components/ui/Formulario";
import { enviarDocumento } from "../acoes";

export function FormEnvio() {
  const [estado, acao] = useActionState(enviarDocumento, undefined);
  return (
    <form action={acao} className="grid gap-4 md:grid-cols-2">
      <div>
        <label htmlFor="arquivo" className="rotulo">
          Arquivo (foto ou PDF, até 10 MB) <span className="text-rosa-texto" aria-hidden="true">*</span>
        </label>
        <input
          id="arquivo"
          name="arquivo"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          className="campo file:mr-3 file:min-h-9 file:rounded-full file:border-0 file:bg-nevoa file:px-4 file:font-semibold file:text-verde"
        />
      </div>
      <Campo rotulo="Descrição" name="descricao" maxLength={200} placeholder="Ex.: hemoglobina glicada de novembro" />
      <div className="grid gap-3 md:col-span-2">
        <Mensagem estado={estado} />
        <BotaoEnviar className="btn-primario md:w-fit" textoEnviando="Enviando arquivo…">
          Enviar documento
        </BotaoEnviar>
      </div>
    </form>
  );
}
