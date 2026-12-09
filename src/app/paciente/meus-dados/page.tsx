import { TituloArea } from "@/components/area/TituloArea";
import { obterPerfil } from "@/lib/auth";
import { minhaFicha } from "../dados";
import { FormFicha } from "./FormFicha";

export default async function MeusDados({ searchParams }: PageProps<"/paciente/meus-dados">) {
  const { aviso } = await searchParams;
  const perfil = await obterPerfil();
  const { ficha } = await minhaFicha();
  const valores = ficha ?? { nome: perfil?.nome ?? "", telefone: perfil?.telefone ?? "" };

  return (
    <>
      <TituloArea
        titulo={ficha ? "Meus dados" : "Pré-cadastro"}
        descricao="Estas informações ajudam a equipe a preparar a sua consulta. Campos com * são obrigatórios."
      />
      {aviso === "pre-cadastro" && (
        <p role="status" className="mb-4 rounded-xl bg-aviso-fundo p-4 text-aviso">
          Complete o pré-cadastro para solicitar um horário.
        </p>
      )}
      <FormFicha valores={valores} jaConsentiu={Boolean(ficha?.consentimento_em)} />
    </>
  );
}
