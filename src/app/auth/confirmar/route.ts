import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Recebe os links enviados por e-mail (confirmação de conta e recuperação de senha). */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const proximoBruto = searchParams.get("proximo") ?? "/paciente";
  const proximo = proximoBruto.startsWith("/") && !proximoBruto.startsWith("//") ? proximoBruto : "/paciente";

  const supabase = await createClient();
  let ok = false;
  if (tokenHash && tipo) {
    ok = !(await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash })).error;
  } else if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  }
  const destino = request.nextUrl.clone();
  destino.search = "";
  destino.pathname = ok ? proximo : "/entrar";
  if (!ok) destino.searchParams.set("erro", "link-invalido");
  return NextResponse.redirect(destino);
}
