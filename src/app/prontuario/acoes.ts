"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { EstadoForm } from "@/components/ui/Formulario";
import { exigirPapel, PAPEIS_ASSINAM, PAPEIS_CLINICOS, PAPEIS_EQUIPE, type Papel } from "@/lib/auth";
import { normalizarDados, resumoFeridas, type DadosAtendimento } from "@/lib/sae";
import { createClient } from "@/lib/supabase/server";

const vazioParaNulo = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const textoOpc = z.preprocess(vazioParaNulo, z.string().trim().max(2000).nullable());

// ---------------------------------------------------------------------
// Pacientes (recepção, técnicos, enfermeiros e administração)
// ---------------------------------------------------------------------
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
  email: z.preprocess(vazioParaNulo, z.email("E-mail inválido.").nullable().optional()),
  endereco: textoOpc,
  contato_emergencia: textoOpc,
  convenio: textoOpc,
  unidade_preferida: z.preprocess(vazioParaNulo, z.enum(["unidade-1", "unidade-2"]).nullable()),
  diabetes: textoOpc,
  diabetes_desde: textoOpc,
  comorbidades: textoOpc,
  medicamentos: textoOpc,
  alergias: textoOpc,
});

export async function salvarPaciente(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const perfil = await exigirPapel(PAPEIS_EQUIPE);
  const id = String(form.get("id") ?? "");
  const r = esquemaFicha.safeParse(Object.fromEntries(form));
  if (!r.success) return { erro: r.error.issues[0].message };
  const supabase = await createClient();

  if (id) {
    const { error } = await supabase.from("pacientes").update(r.data).eq("id", id);
    if (error) return { erro: error.code === "23505" ? "Já existe uma ficha com este CPF." : "Não foi possível salvar." };
    revalidatePath(`/prontuario/pacientes/${id}`);
    redirect(`/prontuario/pacientes/${id}`);
  }
  const consentiu = form.get("consentimento") === "on";
  if (!consentiu) return { erro: "Registre o consentimento do paciente (LGPD) para criar a ficha." };
  const { data, error } = await supabase
    .from("pacientes")
    .insert({ ...r.data, criado_por: perfil.id, consentimento_em: new Date().toISOString() })
    .select("id")
    .single();
  if (error || !data) return { erro: error?.code === "23505" ? "Já existe uma ficha com este CPF." : "Não foi possível criar a ficha." };
  redirect(`/prontuario/pacientes/${data.id}`);
}

export async function vincularConta(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  await exigirPapel(PAPEIS_EQUIPE);
  const paciente = String(form.get("paciente_id"));
  const supabase = await createClient();
  const { error } = await supabase.rpc("vincular_conta_paciente", {
    p_paciente: paciente,
    p_email: String(form.get("email") ?? ""),
  });
  if (error) return { erro: error.message };
  revalidatePath(`/prontuario/pacientes/${paciente}`);
  return { sucesso: "Conta vinculada. O paciente já vê as orientações e documentos." };
}

// ---------------------------------------------------------------------
// Atendimentos (Processo de Enfermagem) – só enfermeiros criam e assinam
// ---------------------------------------------------------------------
export async function novoAtendimento(form: FormData) {
  const perfil = await exigirPapel(PAPEIS_ASSINAM);
  const paciente = String(form.get("paciente_id"));
  const supabase = await createClient();

  // Traz o histórico informado na ficha para a avaliação
  const { data: ficha } = await supabase
    .from("pacientes")
    .select("diabetes, medicamentos, alergias, unidade_preferida")
    .eq("id", paciente)
    .single();
  const dados = normalizarDados({});
  if (ficha) {
    dados.avaliacao.diabetes = ficha.diabetes ?? "";
    dados.avaliacao.medicamentos = ficha.medicamentos ?? "";
    dados.avaliacao.alergias = ficha.alergias ?? "";
  }

  // Continua as feridas do último atendimento assinado (mesma identificação)
  const { data: anterior } = await supabase
    .from("atendimentos")
    .select("dados")
    .eq("paciente_id", paciente)
    .eq("status", "assinado")
    .order("data_atendimento", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (anterior) {
    const ant = normalizarDados(anterior.dados);
    dados.avaliacao.feridas = ant.avaliacao.feridas.map((f) => ({
      ...f,
      comprimento: "",
      largura: "",
      profundidade: "",
      observacoes: "",
    }));
    dados.diagnosticos = ant.diagnosticos;
    dados.planejamento = ant.planejamento;
    dados.avaliacao.comorbidades = ant.avaliacao.comorbidades;
  }

  const { data, error } = await supabase
    .from("atendimentos")
    .insert({
      paciente_id: paciente,
      profissional_id: perfil.id,
      unidade_slug: perfil.unidade_slug ?? ficha?.unidade_preferida ?? null,
      dados,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("Não foi possível iniciar o atendimento.");
  redirect(`/prontuario/atendimentos/${data.id}`);
}

const esquemaAtendimento = z.object({
  id: z.uuid(),
  modalidade: z.enum(["presencial", "domiciliar", "teleenfermagem"]),
  unidade_slug: z.enum(["unidade-1", "unidade-2"]).nullable(),
  data_atendimento: z.string().min(10),
  evolucao: z.string().max(20000),
  orientacoes_paciente: z.string().max(10000),
  retorno_em: z.string().nullable(),
  dados: z.unknown(),
});

/** datetime-local vem sem fuso: interpreta no horário de Brasília (sem horário de verão desde 2019). */
function horaBrasilia(valor: string) {
  const comFuso = /([zZ]|[+-]\d\d:\d\d)$/.test(valor);
  const base = valor.length === 16 ? `${valor}:00` : valor;
  return new Date(comFuso ? valor : `${base}-03:00`).toISOString();
}

export type CabecalhoAtendimento = z.infer<typeof esquemaAtendimento>;

export async function salvarAtendimento(
  entrada: CabecalhoAtendimento,
): Promise<{ ok: true; salvoEm: string } | { ok: false; erro: string }> {
  await exigirPapel(PAPEIS_ASSINAM);
  const r = esquemaAtendimento.safeParse(entrada);
  if (!r.success) return { ok: false, erro: "Dados inválidos: " + r.error.issues[0].message };
  if (JSON.stringify(r.data.dados).length > 500_000) return { ok: false, erro: "Registro grande demais." };

  const dados: DadosAtendimento = normalizarDados(r.data.dados);
  const resumo = resumoFeridas(dados);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("atendimentos")
    .update({
      modalidade: r.data.modalidade,
      unidade_slug: r.data.unidade_slug,
      data_atendimento: horaBrasilia(r.data.data_atendimento),
      evolucao: r.data.evolucao,
      orientacoes_paciente: r.data.orientacoes_paciente,
      retorno_em: r.data.retorno_em || null,
      dados,
      area_ferida_cm2: resumo.area,
      push_total: resumo.push,
    })
    .eq("id", r.data.id)
    .select("atualizado_em")
    .single();
  if (error || !data) return { ok: false, erro: "Não foi possível salvar. O atendimento pode já estar assinado." };
  return { ok: true, salvoEm: data.atualizado_em };
}

export async function assinarAtendimento(
  entrada: CabecalhoAtendimento,
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const salvo = await salvarAtendimento(entrada);
  if (!salvo.ok) return salvo;
  const supabase = await createClient();
  const { error } = await supabase.rpc("assinar_atendimento", { p_atendimento: entrada.id });
  if (error) return { ok: false, erro: error.message };
  revalidatePath(`/prontuario/atendimentos/${entrada.id}`);
  return { ok: true };
}

export async function excluirRascunho(form: FormData) {
  await exigirPapel(PAPEIS_ASSINAM);
  const id = String(form.get("id"));
  const paciente = String(form.get("paciente_id"));
  const supabase = await createClient();
  await supabase.from("atendimentos").delete().eq("id", id).eq("status", "rascunho");
  redirect(`/prontuario/pacientes/${paciente}`);
}

// ---------------------------------------------------------------------
// Adendos (técnicos também registram)
// ---------------------------------------------------------------------
export async function registrarAdendo(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const perfil = await exigirPapel(PAPEIS_CLINICOS);
  const texto = String(form.get("texto") ?? "").trim();
  if (texto.length < 3) return { erro: "Escreva a anotação." };
  const paciente = String(form.get("paciente_id"));
  const atendimento = String(form.get("atendimento_id") ?? "") || null;
  const supabase = await createClient();
  const { error } = await supabase.from("adendos").insert({
    paciente_id: paciente,
    atendimento_id: atendimento,
    autor_id: perfil.id,
    autor_nome: perfil.nome,
    autor_registro: perfil.registro_profissional,
    texto: texto.slice(0, 5000),
  });
  if (error) return { erro: "Não foi possível registrar." };
  revalidatePath(`/prontuario/pacientes/${paciente}`);
  if (atendimento) revalidatePath(`/prontuario/atendimentos/${atendimento}`);
  return { sucesso: "Anotação registrada." };
}

// ---------------------------------------------------------------------
// Anexos (fotos de feridas, exames, documentos)
// ---------------------------------------------------------------------
const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];

export async function enviarAnexo(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const perfil = await exigirPapel(PAPEIS_CLINICOS);
  const paciente = String(form.get("paciente_id"));
  const atendimento = String(form.get("atendimento_id") ?? "") || null;
  const tipo = z.enum(["foto_ferida", "exame", "documento"]).safeParse(form.get("tipo"));
  if (!tipo.success) return { erro: "Escolha o tipo do arquivo." };
  const arquivos = form.getAll("arquivo").filter((a): a is File => a instanceof File && a.size > 0);
  if (!arquivos.length) return { erro: "Escolha ao menos um arquivo." };

  const supabase = await createClient();
  for (const arquivo of arquivos) {
    if (arquivo.size > 10 * 1024 * 1024) return { erro: `${arquivo.name}: o limite é 10 MB.` };
    if (!TIPOS_ACEITOS.includes(arquivo.type)) return { erro: `${arquivo.name}: envie JPG, PNG, WEBP, HEIC ou PDF.` };
    const ext = arquivo.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const pasta = tipo.data === "foto_ferida" ? "fotos" : "documentos";
    const caminho = `pacientes/${paciente}/${pasta}/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from("prontuario").upload(caminho, arquivo, { contentType: arquivo.type });
    if (up.error) return { erro: `Falha ao enviar ${arquivo.name}.` };
    const { error } = await supabase.from("anexos").insert({
      paciente_id: paciente,
      atendimento_id: atendimento,
      caminho,
      nome_arquivo: arquivo.name.slice(0, 200),
      tipo: tipo.data,
      descricao: String(form.get("descricao") ?? "").trim().slice(0, 200) || null,
      visivel_paciente: form.get("visivel_paciente") === "on",
      enviado_por: perfil.id,
    });
    if (error) return { erro: `Falha ao registrar ${arquivo.name}.` };
  }
  revalidatePath(`/prontuario/pacientes/${paciente}`);
  if (atendimento) revalidatePath(`/prontuario/atendimentos/${atendimento}`);
  return { sucesso: arquivos.length > 1 ? `${arquivos.length} arquivos enviados.` : "Arquivo enviado." };
}

export async function alternarVisibilidadeAnexo(form: FormData) {
  await exigirPapel(PAPEIS_CLINICOS);
  const supabase = await createClient();
  await supabase
    .from("anexos")
    .update({ visivel_paciente: form.get("visivel") === "true" })
    .eq("id", String(form.get("id")));
  revalidatePath(`/prontuario/pacientes/${String(form.get("paciente_id"))}`);
}

// ---------------------------------------------------------------------
// Solicitações de agendamento
// ---------------------------------------------------------------------
export async function atualizarSolicitacao(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  await exigirPapel(PAPEIS_EQUIPE);
  const status = z.enum(["pendente", "confirmada", "cancelada", "realizada"]).safeParse(form.get("status"));
  if (!status.success) return { erro: "Situação inválida." };
  const data = String(form.get("data_confirmada") ?? "");
  if (status.data === "confirmada" && !data) return { erro: "Informe a data e o horário confirmados." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("solicitacoes_agendamento")
    .update({
      status: status.data,
      // datetime-local vem sem fuso: interpreta no horário de Brasília
      data_confirmada: data ? horaBrasilia(data) : null,
      observacao_equipe: String(form.get("observacao_equipe") ?? "").trim().slice(0, 500) || null,
      atualizado_em: new Date().toISOString(),
    })
    .eq("id", String(form.get("id")));
  if (error) return { erro: "Não foi possível atualizar." };
  revalidatePath("/prontuario", "layout");
  // Volta para a mesma lista com aviso no topo (o item pode ter saído do filtro atual)
  const filtro = z.enum(["pendente", "confirmada", "cancelada", "realizada"]).catch("pendente").parse(form.get("filtro"));
  redirect(`/prontuario/solicitacoes?status=${filtro}&atualizada=${status.data}`);
}

// ---------------------------------------------------------------------
// Equipe (somente administração)
// ---------------------------------------------------------------------
export async function atualizarMembro(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const admin = await exigirPapel(["admin"]);
  const id = String(form.get("id"));
  const papel = z.enum(["paciente", "recepcao", "tecnico", "enfermeiro", "admin"]).safeParse(form.get("papel"));
  if (!papel.success) return { erro: "Papel inválido." };
  if (id === admin.id && papel.data !== "admin") return { erro: "Você não pode remover o seu próprio acesso de administração." };
  const registro = String(form.get("registro_profissional") ?? "").trim() || null;
  if ((["enfermeiro", "tecnico", "admin"] as Papel[]).includes(papel.data) && !registro) {
    return { erro: "Informe o registro profissional (COREN) para perfis clínicos." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      papel: papel.data,
      registro_profissional: registro,
      unidade_slug: String(form.get("unidade_slug") ?? "") || null,
      ativo: form.get("ativo") === "on",
    })
    .eq("id", id);
  if (error) return { erro: "Não foi possível salvar." };
  revalidatePath("/prontuario/equipe");
  return { sucesso: "Acesso atualizado." };
}
