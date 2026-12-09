"use client";
import { Printer } from "lucide-react";

export function BotaoImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-secundario">
      <Printer className="h-5 w-5" aria-hidden="true" /> Imprimir
    </button>
  );
}
