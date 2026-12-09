import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** Card com título curto, uma linha de descrição e um link. */
export function CardLink({
  titulo,
  descricao,
  href,
  rotuloLink = "Saiba mais",
  icone,
}: {
  titulo: string;
  descricao: string;
  href: string;
  rotuloLink?: string;
  icone?: React.ReactNode;
}) {
  return (
    <article className="card group relative flex h-full flex-col transition-shadow hover:shadow-md">
      {icone && (
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-nevoa text-verde">
          {icone}
        </div>
      )}
      <h3 className="text-xl">{titulo}</h3>
      <p className="mt-2 flex-1 text-grafite-suave">{descricao}</p>
      <Link
        href={href}
        className="mt-4 inline-flex min-h-11 items-center gap-2 font-titulo font-medium text-rosa-texto after:absolute after:inset-0 after:content-['']"
      >
        {rotuloLink}
        <span className="sr-only">: {titulo}</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </article>
  );
}
