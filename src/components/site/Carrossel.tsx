"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

/**
 * Carrossel acessível: no celular arrasta com o dedo (scroll-snap nativo);
 * no computador tem setas. Os itens continuam numa lista comum para leitores de tela.
 */
export function Carrossel({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const rolar = (direcao: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direcao * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carrossel" aria-label={rotulo} className="relative">
      <ul
        ref={ref}
        className="carrossel -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
      >
        {children}
      </ul>
      <div className="mt-4 hidden justify-end gap-2 md:flex">
        <button type="button" onClick={() => rolar(-1)} className="btn-secundario min-w-11 px-3">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">Anterior</span>
        </button>
        <button type="button" onClick={() => rolar(1)} className="btn-secundario min-w-11 px-3">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">Próximo</span>
        </button>
      </div>
    </div>
  );
}
