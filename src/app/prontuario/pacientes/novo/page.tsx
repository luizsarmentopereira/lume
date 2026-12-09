import { TituloArea } from "@/components/area/TituloArea";
import { exigirPapel, PAPEIS_EQUIPE } from "@/lib/auth";
import { FormPaciente } from "../FormPaciente";

export const metadata = { title: "Novo paciente" };

export default async function NovoPaciente() {
  await exigirPapel(PAPEIS_EQUIPE);
  return (
    <>
      <TituloArea titulo="Novo paciente" descricao="Campos com * são obrigatórios." />
      <FormPaciente />
    </>
  );
}
