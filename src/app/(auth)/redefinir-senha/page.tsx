"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem } from "@/components/ui/Formulario";
import { redefinirSenha } from "../acoes";

export default function PaginaRedefinir() {
  const [estado, acao] = useActionState(redefinirSenha, undefined);
  return (
    <>
      <h1 className="text-2xl">Criar nova senha</h1>
      <form action={acao} className="mt-6 grid gap-4">
        <Campo rotulo="Nova senha" name="senha" type="password" autoComplete="new-password" minLength={8} required />
        <Campo rotulo="Repita a nova senha" name="confirmar" type="password" autoComplete="new-password" required />
        <Mensagem estado={estado} />
        <BotaoEnviar>Salvar nova senha</BotaoEnviar>
      </form>
      {estado?.sucesso && (
        <Link href="/entrar" className="btn-secundario mt-4 w-full">
          Ir para o login
        </Link>
      )}
    </>
  );
}
