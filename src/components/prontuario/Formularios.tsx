"use client";

import { useActionState, useRef, useEffect } from "react";
import { AreaTexto, BotaoEnviar, Campo, Mensagem, Selecao } from "@/components/ui/Formulario";
import { enviarAnexo, registrarAdendo, vincularConta } from "@/app/prontuario/acoes";

export function FormAdendo({ pacienteId, atendimentoId }: { pacienteId: string; atendimentoId?: string }) {
  const [estado, acao] = useActionState(registrarAdendo, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.sucesso) ref.current?.reset();
  }, [estado]);
  return (
    <form ref={ref} action={acao} className="grid gap-3">
      <input type="hidden" name="paciente_id" value={pacienteId} />
      {atendimentoId && <input type="hidden" name="atendimento_id" value={atendimentoId} />}
      <AreaTexto
        rotulo={atendimentoId ? "Adendo ao atendimento" : "Anotação de enfermagem"}
        name="texto"
        required
        maxLength={5000}
        ajuda="Fica registrada com seu nome, registro profissional, data e hora. Não pode ser editada."
      />
      <Mensagem estado={estado} />
      <BotaoEnviar className="btn-secundario md:w-fit">Registrar</BotaoEnviar>
    </form>
  );
}

export function FormAnexo({ pacienteId, atendimentoId }: { pacienteId: string; atendimentoId?: string }) {
  const [estado, acao] = useActionState(enviarAnexo, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.sucesso) ref.current?.reset();
  }, [estado]);
  return (
    <form ref={ref} action={acao} className="grid gap-3 md:grid-cols-2">
      <input type="hidden" name="paciente_id" value={pacienteId} />
      {atendimentoId && <input type="hidden" name="atendimento_id" value={atendimentoId} />}
      <div className="md:col-span-2">
        <label htmlFor={`arq-${atendimentoId ?? pacienteId}`} className="rotulo">
          Arquivos (fotos ou PDF, até 10 MB cada)
        </label>
        <input
          id={`arq-${atendimentoId ?? pacienteId}`}
          name="arquivo"
          type="file"
          multiple
          required
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          className="campo file:mr-3 file:min-h-9 file:rounded-full file:border-0 file:bg-nevoa file:px-4 file:font-semibold file:text-verde"
        />
      </div>
      <Selecao
        rotulo="Tipo"
        name="tipo"
        vazio={null}
        defaultValue="foto_ferida"
        opcoes={[
          { valor: "foto_ferida", rotulo: "Foto da ferida" },
          { valor: "exame", rotulo: "Exame" },
          { valor: "documento", rotulo: "Documento" },
        ]}
      />
      <Campo rotulo="Descrição" name="descricao" maxLength={200} placeholder="Ex.: F1 após desbridamento" />
      <label className="flex min-h-11 items-center gap-3 md:col-span-2">
        <input type="checkbox" name="visivel_paciente" className="h-5 w-5 accent-verde" />
        Mostrar na área do paciente
      </label>
      <div className="grid gap-3 md:col-span-2">
        <Mensagem estado={estado} />
        <BotaoEnviar className="btn-secundario md:w-fit" textoEnviando="Enviando…">
          Enviar arquivos
        </BotaoEnviar>
      </div>
    </form>
  );
}

export function FormVincular({ pacienteId }: { pacienteId: string }) {
  const [estado, acao] = useActionState(vincularConta, undefined);
  return (
    <form action={acao} className="grid gap-3">
      <input type="hidden" name="paciente_id" value={pacienteId} />
      <Campo
        rotulo="E-mail da conta do paciente"
        name="email"
        type="email"
        required
        ajuda="O paciente cria a conta em “Criar conta” no site. Depois, informe aqui o e-mail usado."
      />
      <Mensagem estado={estado} />
      <BotaoEnviar className="btn-secundario md:w-fit">Vincular conta</BotaoEnviar>
    </form>
  );
}
