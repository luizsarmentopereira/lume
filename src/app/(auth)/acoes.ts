"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { EstadoForm } from "@/components/ui/Formulario";
import { destinoInicial, type Papel } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/env";

const SEM_BANCO = { erro: "O banco de dados ainda não foi configurado." };

/** Só aceita caminhos internos como destino após o login. */
function destinoSeguro(proximo: FormDataEntryValue | null) {
  const p = typeof proximo === "string" ? proximo : "";
  return p.startsWith("/") && !p.startsWith("//") ? p : null;
}

async function origem() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function entrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  if (!supabaseConfigurado) return SEM_BANCO;
  const email = String(form.get("email") ?? "").trim();
  const senha = String(form.get("senha") ?? "");
  // Contas internas podem entrar só com o nome de usuário (ex.: luiz.pereira)
  const login = email.includes("@") ? email : `${email.toLowerCase()}@usuarios.lume`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: login, password: senha });
  if (error || !data.user) {
    if (error?.code === "email_not_confirmed") {
      return { erro: "Confirme seu e-mail antes de entrar. Procure a mensagem na sua caixa de entrada.", campos: { email } };
    }
    return { erro: "E-mail ou senha incorretos.", campos: { email } };
  }
  const { data: perfil } = await supabase.from("profiles").select("papel, ativo").eq("id", data.user.id).single();
  if (perfil && !perfil.ativo) {
    await supabase.auth.signOut();
    return { erro: "Este acesso está desativado. Fale com a administração da clínica." };
  }
  redirect(destinoSeguro(form.get("proximo")) ?? destinoInicial((perfil?.papel as Papel) ?? "paciente"));
}

const esquemaCadastro = z
  .object({
    nome: z.string().trim().min(3, "Informe seu nome completo."),
    email: z.email("Informe um e-mail válido."),
    telefone: z.string().trim().min(10, "Informe um telefone com DDD."),
    senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
    confirmar: z.string(),
    termos: z.literal("on", { error: "É preciso aceitar a política de privacidade e os termos de uso." }),
  })
  .refine((d) => d.senha === d.confirmar, { message: "As senhas não são iguais.", path: ["confirmar"] });

export async function cadastrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  if (!supabaseConfigurado) return SEM_BANCO;
  const dados = Object.fromEntries(form);
  const r = esquemaCadastro.safeParse(dados);
  const campos = { nome: String(dados.nome ?? ""), email: String(dados.email ?? ""), telefone: String(dados.telefone ?? "") };
  if (!r.success) return { erro: r.error.issues[0].message, campos };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: r.data.email,
    password: r.data.senha,
    options: {
      emailRedirectTo: `${await origem()}/auth/confirmar?proximo=/paciente`,
      data: { nome: r.data.nome, telefone: r.data.telefone, aceitou_termos: "true" },
    },
  });
  if (error) {
    if (error.code === "weak_password") return { erro: "Escolha uma senha mais forte.", campos };
    return { erro: "Não foi possível criar a conta. Tente novamente.", campos };
  }
  return {
    sucesso: "Conta criada! Enviamos um link para o seu e-mail. Clique nele para ativar o acesso.",
  };
}

export async function recuperarSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  if (!supabaseConfigurado) return SEM_BANCO;
  const email = String(form.get("email") ?? "").trim();
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origem()}/auth/confirmar?proximo=/redefinir-senha`,
  });
  // Resposta igual exista ou não a conta (não revela quem é cadastrado).
  return { sucesso: "Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha." };
}

export async function redefinirSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  if (!supabaseConfigurado) return SEM_BANCO;
  const senha = String(form.get("senha") ?? "");
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (senha !== form.get("confirmar")) return { erro: "As senhas não são iguais." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) return { erro: "O link expirou. Peça um novo link de recuperação." };
  return { sucesso: "Senha alterada. Você já pode usar a nova senha." };
}
