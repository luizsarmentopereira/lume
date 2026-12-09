import { notFound } from "next/navigation";
import { TituloArea } from "@/components/area/TituloArea";
import { exigirPapel, PAPEIS_EQUIPE } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { FormPaciente } from "../../FormPaciente";

export const metadata = { title: "Editar cadastro" };

export default async function EditarPaciente({ params }: PageProps<"/prontuario/pacientes/[id]/editar">) {
  await exigirPapel(PAPEIS_EQUIPE);
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("pacientes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <TituloArea titulo="Editar cadastro" descricao={data.nome} />
      <FormPaciente id={id} valores={data} />
    </>
  );
}
