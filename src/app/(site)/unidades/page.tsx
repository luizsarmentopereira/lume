import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";
import { CartaoUnidade } from "@/components/site/CartaoUnidade";
import { unidades } from "@/lib/config";

export const metadata: Metadata = {
  title: "Unidades",
  description: "Endereços, horários, mapas e contatos das unidades da Lume Cicatrização.",
};

export default function PaginaUnidades() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Unidades"
        titulo="Escolha a unidade mais perto de você"
        descricao="As duas unidades oferecem os mesmos cuidados, com a mesma equipe e o mesmo prontuário."
      />
      <div className="container-lume grid gap-8 py-10 md:py-16 lg:grid-cols-2">
        {unidades.map((u) => (
          <CartaoUnidade key={u.slug} u={u} />
        ))}
      </div>
    </>
  );
}
