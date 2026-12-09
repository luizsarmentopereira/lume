import Link from "next/link";
import { LogoCompacta } from "@/components/marca/Logo";
import { PainelAcessibilidade } from "@/components/site/PainelAcessibilidade";
import { PularParaConteudo } from "@/components/site/PularParaConteudo";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-nevoa">
      <PularParaConteudo />
      <header className="container-lume flex h-16 items-center justify-between">
        <Link href="/" aria-label="Lume Cicatrização, voltar ao site" className="rounded-lg">
          <LogoCompacta />
        </Link>
        <PainelAcessibilidade compacto />
      </header>
      <main id="conteudo" tabIndex={-1} className="flex flex-1 items-start justify-center px-4 py-8 focus:outline-none md:items-center">
        <div className="w-full max-w-md rounded-[1.5rem] border border-linha bg-white p-6 shadow-sm md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
