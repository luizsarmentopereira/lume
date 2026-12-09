import type { Metadata } from "next";
import Link from "next/link";
import { AvisoConfiguracao } from "@/components/ui/AvisoConfiguracao";
import { FormCadastro } from "./FormCadastro";

export const metadata: Metadata = { title: "Criar conta", robots: { index: false } };

export default function PaginaCadastro() {
  return (
    <>
      <h1 className="text-2xl">Criar conta de paciente</h1>
      <p className="mt-1 mb-6 text-grafite-suave">
        Com a conta você solicita horários, vê orientações de cuidado e envia exames.
      </p>
      <AvisoConfiguracao />
      <FormCadastro />
      <p className="mt-6 border-t border-linha pt-6 text-center text-grafite-suave">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-semibold text-verde underline">
          Entrar
        </Link>
      </p>
      <p className="mt-3 text-center text-xs text-grafite-suave">
        Profissional da clínica? Crie a conta aqui e peça à administração para liberar o seu perfil.
      </p>
    </>
  );
}
