"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotaoEnviar, Campo, Mensagem } from "@/components/ui/Formulario";
import { cadastrar } from "../acoes";

export function FormCadastro() {
  const [estado, acao] = useActionState(cadastrar, undefined);
  if (estado?.sucesso) return <Mensagem estado={estado} />;
  return (
    <form action={acao} className="grid gap-4">
      <Campo rotulo="Nome completo" name="nome" autoComplete="name" required defaultValue={estado?.campos?.nome} />
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" required defaultValue={estado?.campos?.email} />
      <Campo rotulo="Celular com DDD" name="telefone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" required defaultValue={estado?.campos?.telefone} />
      <Campo rotulo="Senha" name="senha" type="password" autoComplete="new-password" minLength={8} required ajuda="Pelo menos 8 caracteres." />
      <Campo rotulo="Repita a senha" name="confirmar" type="password" autoComplete="new-password" required />
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="termos" required className="mt-1 h-5 w-5 shrink-0 accent-verde" />
        <span>
          Li e aceito a{" "}
          <Link href="/privacidade" target="_blank" className="font-semibold text-verde underline">
            política de privacidade
          </Link>{" "}
          e os{" "}
          <Link href="/termos" target="_blank" className="font-semibold text-verde underline">
            termos de uso
          </Link>
          , e autorizo o uso dos meus dados de saúde para o meu atendimento.
        </span>
      </label>
      <Mensagem estado={estado} />
      <BotaoEnviar textoEnviando="Criando conta…">Criar conta</BotaoEnviar>
    </form>
  );
}
