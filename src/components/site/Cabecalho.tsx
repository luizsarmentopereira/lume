"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogoCompacta } from "@/components/marca/Logo";
import { menuPrincipal, type ItemMenu } from "@/lib/navegacao";
import { PainelAcessibilidade } from "./PainelAcessibilidade";

export function Cabecalho() {
  const [menuAberto, setMenuAberto] = useState(false);
  const pathname = usePathname();

  // Fecha o menu ao trocar de página
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com a navegação
    setMenuAberto(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuAberto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuAberto]);

  return (
    <header className="sticky top-0 z-50 border-b border-linha bg-branco/95 backdrop-blur">
      <div className="container-lume flex h-16 items-center justify-between gap-3 lg:h-20">
        <Link href="/" className="rounded-lg py-1" aria-label="Lume Cicatrização, página inicial">
          <LogoCompacta />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {menuPrincipal.map((item) => (
              <li key={item.rotulo}>
                {item.filhos ? <MenuSuspenso item={item} /> : <LinkTopo item={item} />}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <PainelAcessibilidade compacto />
          <Link
            href="/entrar"
            className="hidden min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold whitespace-nowrap text-verde hover:bg-nevoa sm:inline-flex"
          >
            <UserRound className="h-5 w-5" aria-hidden="true" />
            <span className="lg:sr-only xl:not-sr-only xl:whitespace-nowrap">Área do paciente</span>
          </Link>
          <Link href="/agendar" className="btn-primario hidden lg:inline-flex">
            Agendar consulta
          </Link>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-verde hover:bg-nevoa lg:hidden"
            aria-expanded={menuAberto}
            aria-controls="menu-celular"
            onClick={() => setMenuAberto(true)}
          >
            <Menu className="h-7 w-7" aria-hidden="true" />
            <span className="sr-only">Abrir menu</span>
          </button>
        </div>
      </div>

      {/* Portal: o backdrop-blur do cabeçalho prenderia um "fixed" dentro dele */}
      {menuAberto && createPortal(<MenuCelular onFechar={() => setMenuAberto(false)} />, document.body)}
    </header>
  );
}

function LinkTopo({ item }: { item: ItemMenu }) {
  const pathname = usePathname();
  const ativo = pathname === item.href;
  return (
    <Link
      href={item.href!}
      aria-current={ativo ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-full px-3 font-titulo text-[0.95rem] font-medium whitespace-nowrap hover:bg-nevoa xl:px-4 ${
        ativo ? "text-verde" : "text-grafite"
      }`}
    >
      {item.rotulo}
    </Link>
  );
}

function MenuSuspenso({ item }: { item: ItemMenu }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fecha ao navegar
    setAberto(false);
  }, [pathname]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
        className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 font-titulo text-[0.95rem] font-medium whitespace-nowrap text-grafite hover:bg-nevoa xl:px-4"
      >
        {item.rotulo}
        <ChevronDown
          className={`h-4 w-4 transition-transform ${aberto ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {aberto && (
        <ul className="absolute left-0 top-full mt-2 w-80 rounded-2xl border border-linha bg-white p-2 shadow-xl">
          {item.filhos!.map((f) => (
            <li key={f.rotulo}>
              <Link href={f.href!} className="block rounded-xl px-4 py-3 hover:bg-nevoa">
                <span className="block font-titulo font-medium text-verde">{f.rotulo}</span>
                {f.descricao && (
                  <span className="block text-sm text-grafite-suave">{f.descricao}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Menu do celular em painéis: cada submenu abre um painel com botão "Voltar". */
function MenuCelular({ onFechar }: { onFechar: () => void }) {
  const [painel, setPainel] = useState<ItemMenu | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[data-foco-inicial]")?.focus();
  }, [painel]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (painel) setPainel(null);
      else onFechar();
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [painel, onFechar]);

  return (
    <div
      ref={ref}
      id="menu-celular"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-[60] flex flex-col bg-branco lg:hidden"
    >
      <div className="container-lume flex h-16 items-center justify-between border-b border-linha">
        {painel ? (
          <button
            type="button"
            data-foco-inicial
            onClick={() => setPainel(null)}
            className="inline-flex min-h-11 items-center gap-1 rounded-full pr-3 font-titulo font-medium text-verde"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            Voltar
          </button>
        ) : (
          <LogoCompacta />
        )}
        <button
          type="button"
          onClick={onFechar}
          data-foco-inicial={painel ? undefined : true}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-verde hover:bg-nevoa"
        >
          <X className="h-7 w-7" aria-hidden="true" />
          <span className="sr-only">Fechar menu</span>
        </button>
      </div>

      <nav aria-label={painel ? painel.rotulo : "Principal"} className="flex-1 overflow-y-auto">
        <div className="container-lume py-4">
          {painel && <p className="sobretitulo mb-2 px-1">{painel.rotulo}</p>}
          <ul className="divide-y divide-linha">
            {(painel?.filhos ?? menuPrincipal).map((item) => (
              <li key={item.rotulo}>
                {item.filhos ? (
                  <button
                    type="button"
                    onClick={() => setPainel(item)}
                    className="flex min-h-14 w-full items-center justify-between px-1 text-left font-titulo text-lg font-medium text-grafite"
                  >
                    {item.rotulo}
                    <ChevronRight className="h-5 w-5 text-verde" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    href={item.href!}
                    onClick={onFechar}
                    className="flex min-h-14 flex-col justify-center px-1 py-2"
                  >
                    <span className="font-titulo text-lg font-medium text-grafite">{item.rotulo}</span>
                    {item.descricao && (
                      <span className="text-sm text-grafite-suave">{item.descricao}</span>
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="container-lume grid gap-3 border-t border-linha py-4">
        <Link href="/agendar" onClick={onFechar} className="btn-primario w-full">
          Agendar consulta
        </Link>
        <Link href="/entrar" onClick={onFechar} className="btn-secundario w-full">
          <UserRound className="h-5 w-5" aria-hidden="true" />
          Área do paciente
        </Link>
      </div>
    </div>
  );
}
