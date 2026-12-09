"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem } from "@/components/ui/Formulario";
import { recuperarSenha } from "../acoes";

export default function PaginaRecuperar() {
  const [estado, acao] = useActionState(recuperarSenha, undefined);
  return (
    <>
      <h1 className="text-2xl">Recuperar senha</h1>
      <p className="mt-1 mb-6 text-grafite-suave">Enviaremos um link para você criar uma nova senha.</p>
      <form action={acao} className="grid gap-4">
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" required />
        <Mensagem estado={estado} />
        <BotaoEnviar>Enviar link</BotaoEnviar>
      </form>
      <Link href="/entrar" className="mt-4 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-verde underline">
        Voltar para o login
      </Link>
    </>
  );
}
