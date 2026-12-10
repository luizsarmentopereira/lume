"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem } from "@/components/ui/Formulario";
import { entrar } from "../acoes";

export function FormEntrar({ proximo }: { proximo?: string }) {
  const [estado, acao] = useActionState(entrar, undefined);
  return (
    <form action={acao} className="grid gap-4" noValidate={false}>
      <input type="hidden" name="proximo" value={proximo ?? ""} />
      <Campo rotulo="E-mail ou usuário" name="email" type="text" autoComplete="username" autoCapitalize="none" required defaultValue={estado?.campos?.email} />
      <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" required />
      <Mensagem estado={estado} />
      <BotaoEnviar textoEnviando="Entrando…">Entrar</BotaoEnviar>
      <Link href="/recuperar-senha" className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-verde underline">
        Esqueci minha senha
      </Link>
    </form>
  );
}
