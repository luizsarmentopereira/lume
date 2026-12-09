/** As chaves ficam em variáveis de ambiente (.env.local / painel da hospedagem). */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Sem as variáveis, o site público funciona e as áreas logadas mostram um aviso. */
export const supabaseConfigurado = Boolean(SUPABASE_URL && SUPABASE_KEY);
