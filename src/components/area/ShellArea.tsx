import { LogOut } from "lucide-react";
import Link from "next/link";
import { LogoCompacta } from "@/components/marca/Logo";
import { PainelAcessibilidade } from "@/components/site/PainelAcessibilidade";
import { PularParaConteudo } from "@/components/site/PularParaConteudo";
import { NavArea, type ItemNav } from "./NavArea";

/**
 * Estrutura das áreas logadas (paciente e prontuário).
 * Celular/tablet: barra superior + abas roláveis. Desktop: menu lateral.
 */
export function ShellArea({
  titulo,
  usuario,
  detalheUsuario,
  itens,
  topoNav,
  children,
}: {
  titulo: string;
  usuario: string;
  detalheUsuario?: string;
  itens: ItemNav[];
  /** Conteúdo acima do menu (ex.: seletor de unidade do administrador). */
  topoNav?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-branco lg:grid lg:grid-cols-[16rem_1fr]">
      <PularParaConteudo />
      <aside className="nao-imprimir border-b border-linha bg-white lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <div className="flex h-16 items-center justify-between gap-2 px-4 lg:h-20">
          <Link href="/" aria-label="Lume Cicatrização, ir para o site" className="rounded-lg">
            <LogoCompacta />
          </Link>
          <div className="flex items-center gap-1 lg:hidden">
            <PainelAcessibilidade compacto />
            <BotaoSair compacto />
          </div>
        </div>
        <p className="sobretitulo hidden px-5 pb-2 lg:block">{titulo}</p>
        {topoNav}
        <NavArea itens={itens} rotulo={titulo} />
        <div className="hidden px-4 pt-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block lg:border-t lg:border-linha lg:pb-4">
          <p className="truncate font-semibold">{usuario}</p>
          {detalheUsuario && <p className="truncate text-sm text-grafite-suave">{detalheUsuario}</p>}
          <div className="mt-2 flex items-center gap-1">
            <PainelAcessibilidade compacto />
            <BotaoSair />
          </div>
        </div>
      </aside>
      <main id="conteudo" tabIndex={-1} className="min-w-0 px-4 py-6 focus:outline-none sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}

function BotaoSair({ compacto = false }: { compacto?: boolean }) {
  return (
    <form action="/auth/sair" method="post">
      <button
        type="submit"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold text-verde hover:bg-nevoa"
      >
        <LogOut className="h-5 w-5" aria-hidden="true" />
        <span className={compacto ? "sr-only" : ""}>Sair</span>
      </button>
    </form>
  );
}
