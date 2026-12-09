import "server-only";
import { createClient } from "@/lib/supabase/server";

export type Ficha = {
  id: string;
  nome: string;
  nome_social: string | null;
  data_nascimento: string | null;
  cpf: string | null;
  sexo: string | null;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
  contato_emergencia: string | null;
  convenio: string | null;
  unidade_preferida: string | null;
  diabetes: string | null;
  diabetes_desde: string | null;
  comorbidades: string | null;
  medicamentos: string | null;
  alergias: string | null;
  consentimento_em: string | null;
};

/** Ficha do paciente logado. O RLS garante que só a própria ficha volta. */
export async function minhaFicha() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data } = await supabase
    .from("pacientes")
    .select("*")
    .eq("user_id", claims?.claims?.sub ?? "")
    .maybeSingle();
  return { supabase, ficha: data as Ficha | null };
}
