"use client";

import { Accessibility, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Preferencias = { tamanho: number; contraste: boolean; menosAnimacao: boolean };
const PADRAO: Preferencias = { tamanho: 100, contraste: false, menosAnimacao: false };
const TAMANHOS = [
  { valor: 100, rotulo: "Normal" },
  { valor: 112.5, rotulo: "Grande" },
  { valor: 125, rotulo: "Maior" },
];

function aplicar(p: Preferencias) {
  const h = document.documentElement;
  h.style.setProperty("--tamanho-base", `${p.tamanho}%`);
  if (p.contraste) h.dataset.altoContraste = "true";
  else delete h.dataset.altoContraste;
  if (p.menosAnimacao) h.dataset.menosAnimacao = "true";
  else delete h.dataset.menosAnimacao;
  localStorage.setItem("lume-a11y", JSON.stringify(p));
}

export function PainelAcessibilidade({ compacto = false }: { compacto?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const [pref, setPref] = useState<Preferencias>(PADRAO);
  const id = useId();
  const painelRef = useRef<HTMLDivElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem("lume-a11y") || "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lê preferências salvas no navegador
      setPref({ ...PADRAO, ...salvo });
    } catch {}
  }, []);

  useEffect(() => {
    if (!aberto) return;
    painelRef.current?.querySelector<HTMLElement>("button")?.focus();
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener("keydown", fechar);
    return () => document.removeEventListener("keydown", fechar);
  }, [aberto]);

  const atualizar = (mudanca: Partial<Preferencias>) => {
    const nova = { ...pref, ...mudanca };
    setPref(nova);
    aplicar(nova);
  };

  return (
    <div className="relative">
      <button
        ref={botaoRef}
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls={id}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-verde hover:bg-nevoa"
      >
        <Accessibility className="h-6 w-6" aria-hidden="true" />
        <span className={compacto ? "sr-only" : "text-sm font-semibold"}>Acessibilidade</span>
      </button>

      {aberto && (
        <div
          ref={painelRef}
          id={id}
          role="dialog"
          aria-label="Opções de acessibilidade"
          className="fixed inset-x-3 top-20 z-[70] rounded-2xl border border-linha bg-white p-5 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg">Acessibilidade</h2>
            <button
              type="button"
              onClick={() => {
                setAberto(false);
                botaoRef.current?.focus();
              }}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-nevoa"
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>

          <fieldset className="mb-4">
            <legend className="rotulo">Tamanho do texto</legend>
            <div className="grid grid-cols-3 gap-2">
              {TAMANHOS.map((t) => (
                <button
                  key={t.valor}
                  type="button"
                  aria-pressed={pref.tamanho === t.valor}
                  onClick={() => atualizar({ tamanho: t.valor })}
                  className={`min-h-11 rounded-xl border text-sm font-semibold ${
                    pref.tamanho === t.valor
                      ? "border-verde bg-verde text-branco"
                      : "border-linha bg-white text-grafite hover:bg-nevoa"
                  }`}
                >
                  {t.rotulo}
                </button>
              ))}
            </div>
          </fieldset>

          <Alternador
            rotulo="Alto contraste"
            ativo={pref.contraste}
            onChange={(v) => atualizar({ contraste: v })}
          />
          <Alternador
            rotulo="Menos animação"
            ativo={pref.menosAnimacao}
            onChange={(v) => atualizar({ menosAnimacao: v })}
          />

          <button
            type="button"
            onClick={() => atualizar(PADRAO)}
            className="mt-3 min-h-11 text-sm font-semibold text-verde underline"
          >
            Restaurar padrão
          </button>
        </div>
      )}
    </div>
  );
}

function Alternador({
  rotulo,
  ativo,
  onChange,
}: {
  rotulo: string;
  ativo: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ativo}
      onClick={() => onChange(!ativo)}
      className="flex min-h-11 w-full items-center justify-between rounded-xl px-1 text-left text-base hover:bg-nevoa"
    >
      <span>{rotulo}</span>
      <span
        aria-hidden="true"
        className={`relative h-6 w-11 rounded-full transition-colors ${ativo ? "bg-verde" : "bg-linha"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            ativo ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}
