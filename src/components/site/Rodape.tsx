import Link from "next/link";
import { LogoHorizontal } from "@/components/marca/Logo";
import { clinica, unidades } from "@/lib/config";

export function Rodape() {
  const ano = new Date().getFullYear();
  return (
    <footer className="bg-verde-profundo pb-28 text-branco lg:pb-0">
      <div className="container-lume grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <LogoHorizontal variante="negativa" className="h-auto w-60" />
          <p className="mt-4 text-sm text-branco/80">{clinica.descricao}</p>
        </div>

        {unidades.map((u) => (
          <address key={u.slug} className="not-italic">
            <h2 className="mb-3 text-base font-semibold text-rosa-claro">{u.nome}</h2>
            <p className="text-sm text-branco/90">
              {u.endereco}
              <br />
              {u.bairro} · {u.cidade}
              <br />
              CEP {u.cep}
            </p>
            <p className="mt-2 text-sm">
              <a href={`tel:+${u.whatsapp}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {u.telefoneExibicao}
              </a>
            </p>
            <ul className="text-sm text-branco/80">
              {u.horarios.map((h) => (
                <li key={h.dias}>
                  {h.dias}: {h.horas}
                </li>
              ))}
            </ul>
          </address>
        ))}

        <div>
          <h2 className="mb-3 text-base font-semibold text-rosa-claro">Links úteis</h2>
          <ul className="text-sm">
            {[
              ["/agendar", "Agendar consulta"],
              ["/entrar", "Área do paciente"],
              ["/profissionais", "Para profissionais de saúde"],
              ["/privacidade", "Política de privacidade"],
              ["/termos", "Termos de uso"],
            ].map(([href, rotulo]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                  {rotulo}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${clinica.emailContato}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {clinica.emailContato}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-branco/15">
        <div className="container-lume flex flex-col gap-1 py-5 text-xs text-branco/70 md:flex-row md:justify-between">
          <p>
            © {ano} {clinica.nome}. {clinica.cnpj}.
          </p>
          <p>{clinica.responsavelTecnica}</p>
        </div>
      </div>
    </footer>
  );
}
