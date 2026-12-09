import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";

export const metadata: Metadata = {
  title: "Tratamentos",
  description: "Tratamento de feridas crônicas, lesão por pressão, feridas cirúrgicas e pé diabético.",
};

const secoes = [
  {
    id: "pe-diabetico",
    titulo: "Pé diabético",
    texto:
      "Avaliação de sensibilidade e circulação, classificação do risco, tratamento de feridas e orientação para prevenir novas lesões.",
    link: "/pe-diabetico",
  },
  {
    id: "feridas-cronicas",
    titulo: "Feridas crônicas",
    texto:
      "Úlceras venosas, arteriais e mistas que não cicatrizam em algumas semanas. Investigamos a causa, escolhemos a cobertura adequada e acompanhamos a evolução com medidas e fotos.",
  },
  {
    id: "lesao-por-pressao",
    titulo: "Lesão por pressão",
    texto:
      "Feridas causadas por pressão prolongada na pele, comuns em quem fica muito tempo deitado ou sentado. Tratamos a lesão e orientamos a família sobre mudança de posição e proteção da pele.",
  },
  {
    id: "feridas-cirurgicas",
    titulo: "Feridas cirúrgicas e traumáticas",
    texto:
      "Pontos que abriram, feridas com cicatrização lenta e machucados que precisam de acompanhamento profissional.",
  },
  {
    id: "prevencao",
    titulo: "Prevenção e educação em saúde",
    texto:
      "Orientações práticas para o paciente e para quem cuida: higiene, hidratação da pele, calçados adequados e sinais de alerta.",
  },
];

export default function PaginaTratamentos() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Tratamentos"
        titulo="Cuidado para cada tipo de ferida"
        descricao="Todo tratamento começa com uma avaliação completa. O plano de cuidado é definido para você, e a evolução fica registrada no prontuário."
      />
      <div className="container-lume grid gap-6 py-10 md:py-16">
        {secoes.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`t-${s.id}`} className="card scroll-mt-24 md:p-8">
            <h2 id={`t-${s.id}`} className="text-2xl md:text-3xl">
              {s.titulo}
            </h2>
            <p className="mt-3 max-w-3xl text-lg text-grafite-suave">{s.texto}</p>
            {s.link && (
              <Link href={s.link} className="mt-4 inline-flex min-h-11 items-center font-titulo font-medium text-rosa-texto underline">
                Saiba mais sobre {s.titulo.toLowerCase()}
              </Link>
            )}
          </section>
        ))}
        <p className="text-sm text-grafite-suave">
          As informações desta página são educativas e não substituem a consulta. Cada caso é avaliado
          individualmente.
        </p>
      </div>
    </>
  );
}
