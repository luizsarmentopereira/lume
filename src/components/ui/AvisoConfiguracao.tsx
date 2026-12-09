import { supabaseConfigurado } from "@/lib/supabase/env";

/** Mostra um aviso enquanto o projeto Supabase não estiver conectado. */
export function AvisoConfiguracao() {
  if (supabaseConfigurado) return null;
  return (
    <p role="status" className="rounded-xl bg-aviso-fundo p-4 text-sm text-aviso">
      O banco de dados ainda não foi conectado. Configure NEXT_PUBLIC_SUPABASE_URL e
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (veja o README).
    </p>
  );
}
