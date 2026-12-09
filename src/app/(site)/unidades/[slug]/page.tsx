import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";
import { CartaoUnidade } from "@/components/site/CartaoUnidade";
import { unidades } from "@/lib/config";

export function generateStaticParams() {
  return unidades.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps<"/unidades/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const u = unidades.find((x) => x.slug === slug);
  return { title: u ? u.nome : "Unidade" };
}

export default async function PaginaUnidade({ params }: PageProps<"/unidades/[slug]">) {
  const { slug } = await params;
  const u = unidades.find((x) => x.slug === slug);
  if (!u) notFound();
  return (
    <>
      <CabecalhoPagina sobretitulo="Unidade" titulo={u.nome} descricao={`${u.bairro} · ${u.cidade}`} />
      <div className="container-lume py-10 md:py-16">
        <CartaoUnidade u={u} />
      </div>
    </>
  );
}
