import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AvisoConfiguracao } from "@/components/ui/AvisoConfiguracao";
import { destinoInicial, obterPerfil } from "@/lib/auth";
import { FormEntrar } from "./FormEntrar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function PaginaEntrar({ searchParams }: PageProps<"/entrar">) {
  const perfil = await obterPerfil();
  if (perfil) redirect(destinoInicial(perfil.papel));
  const { proximo } = await searchParams;
  return (
    <>
      <h1 className="text-2xl">Entrar</h1>
      <p className="mt-1 mb-6 text-grafite-suave">Área do paciente e acesso da equipe.</p>
      <AvisoConfiguracao />
      <FormEntrar proximo={typeof proximo === "string" ? proximo : undefined} />
      <p className="mt-6 border-t border-linha pt-6 text-center text-grafite-suave">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-semibold text-verde underline">
          Criar conta de paciente
        </Link>
      </p>
    </>
  );
}
