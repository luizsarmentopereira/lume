"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { EstadoForm } from "@/components/ui/Formulario";
import { exigirPapel } from "@/lib/auth";
import { minhaFicha } from "./dados";

const vazioParaNulo = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const textoOpc = z.preprocess(vazioParaNulo, z.string().trim().max(2000).nullable());

const esquemaFicha = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo."),
  nome_social: textoOpc,
  data_nascimento: z.preprocess(vazioParaNulo, z.iso.date("Data de nascimento inválida.").nullable()),
  cpf: z.preprocess(
    (v) => (typeof v === "string" ? v.replace(/\D/g, "") || null : v),
    z.string().length(11, "O CPF precisa ter 11 números.").nullable(),
  ),
  sexo: textoOpc,
  telefone: z.string().trim().min(10, "Informe um telefone com DDD."),
  endereco: textoOpc,
  contato_emergencia: textoOpc,
  convenio: textoOpc,
  unidade_preferida: z.preprocess(vazioParaNulo, z.enum(["unidade-1", "unidade-2"]).nullable()),
  diabetes: textoOpc,
  diabetes_desde: textoOpc,
  comorbidades: textoOpc,
  medicamentos: textoOpc,
  alergias: textoOpc,
  consentimento: z.literal("on", { error: "É preciso autorizar o uso dos dados para o atendimento." }),
});

export async function salvarFicha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const perfil = await exigirPapel(["paciente"], "/paciente/meus-dados");
  const r = esquemaFicha.safeParse(Object.fromEntries(form));
  if (!r.success) return { erro: r.error.issues[0].message };
  const { consentimento: _c, ...dados } = r.data;
  void _c;
  const { supabase, ficha } = await minhaFicha();

  const { error } = ficha
    ? await supabase.from("pacientes").update(dados).eq("id", ficha.id)
    : await supabase.from("pacientes").insert({
        ...dados,
        user_id: perfil.id,
        email: perfil.email,
        consentimento_em: new Date().toISOString(),
        criado_por: perfil.id,
      });
  if (error) {
    if (error.code === "23505") return { erro: "Este CPF já está cadastrado. Fale com a recepção para vincular sua conta." };
    return { erro: "Não foi possível salvar. Tente novamente." };
  }
  revalidatePath("/paciente", "layout");
  return { sucesso: "Dados salvos." };
}

const esquemaSolicitacao = z.object({
  unidade_slug: z.enum(["unidade-1", "unidade-2"], { error: "Escolha a unidade." }),
  periodo_preferido: z.enum(["manha", "tarde", "qualquer"], { error: "Escolha o período." }),
  motivo: z.string().trim().min(5, "Conte em poucas palavras o motivo da consulta.").max(1000),
  primeira_consulta: z.preprocess((v) => v === "sim", z.boolean()),
});

export async function solicitarAgendamento(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  await exigirPapel(["paciente"], "/paciente/agendamentos");
  const r = esquemaSolicitacao.safeParse(Object.fromEntries(form));
  if (!r.success) return { erro: r.error.issues[0].message };
  const { supabase, ficha } = await minhaFicha();
  if (!ficha) redirect("/paciente/meus-dados?aviso=pre-cadastro");
  const { error } = await supabase.from("solicitacoes_agendamento").insert({ ...r.data, paciente_id: ficha.id });
  if (error) return { erro: "Não foi possível enviar a solicitação. Tente novamente." };
  revalidatePath("/paciente", "layout");
  return { sucesso: "Solicitação enviada! A recepção vai entrar em contato para confirmar o horário." };
}

export async function cancelarSolicitacao(form: FormData) {
  await exigirPapel(["paciente"], "/paciente/agendamentos");
  const { supabase } = await minhaFicha();
  await supabase.rpc("cancelar_solicitacao", { p_solicitacao: String(form.get("id")) });
  revalidatePath("/paciente", "layout");
}

const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];

export async function enviarDocumento(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const perfil = await exigirPapel(["paciente"], "/paciente/documentos");
  const arquivo = form.get("arquivo");
  const descricao = String(form.get("descricao") ?? "").trim().slice(0, 200);
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha um arquivo." };
  if (arquivo.size > 10 * 1024 * 1024) return { erro: "O arquivo precisa ter até 10 MB." };
  if (!TIPOS_ACEITOS.includes(arquivo.type)) return { erro: "Envie uma foto (JPG, PNG) ou um PDF." };

  const { supabase, ficha } = await minhaFicha();
  if (!ficha) return { erro: "Preencha seu pré-cadastro antes de enviar documentos." };

  const extensao = arquivo.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const caminho = `pacientes/${ficha.id}/paciente/${crypto.randomUUID()}.${extensao}`;
  const { error: erroUpload } = await supabase.storage
    .from("prontuario")
    .upload(caminho, arquivo, { contentType: arquivo.type, upsert: false });
  if (erroUpload) return { erro: "Falha no envio do arquivo. Tente novamente." };

  const { error } = await supabase.from("anexos").insert({
    paciente_id: ficha.id,
    caminho,
    nome_arquivo: arquivo.name.slice(0, 200),
    tipo: "enviado_paciente",
    descricao: descricao || null,
    visivel_paciente: true,
    enviado_por: perfil.id,
  });
  if (error) return { erro: "O arquivo foi enviado, mas não foi registrado. Avise a recepção." };
  revalidatePath("/paciente/documentos");
  return { sucesso: "Documento enviado. A equipe vai ver antes da sua consulta." };
}
