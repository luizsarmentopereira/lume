import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";
import { ImagemDirecionada } from "@/components/site/ImagemDirecionada";

export const metadata: Metadata = {
  title: "Pé diabético",
  description:
    "Prevenção, avaliação e tratamento do pé diabético: teste de sensibilidade, avaliação da circulação e cuidado de feridas.",
};

const cuidadosDiarios = [
  "Olhe os pés todos os dias, inclusive entre os dedos. Use um espelho ou peça ajuda.",
  "Lave e seque bem, principalmente entre os dedos.",
  "Hidrate a pele, mas não passe creme entre os dedos.",
  "Use calçados fechados, confortáveis e sem costuras por dentro.",
  "Nunca ande descalço, nem dentro de casa.",
  "Corte as unhas retas e não tire cutículas ou calos sozinho.",
];

const sinaisAlerta = [
  "Ferida, bolha ou corte que não melhora",
  "Vermelhidão, inchaço ou pele quente",
  "Secreção ou mau cheiro",
  "Mudança de cor do pé ou dos dedos",
  "Dor, formigamento ou perda de sensibilidade",
];

export default function PaginaPeDiabetico() {
  return (
    <>
      <CabecalhoPagina
        sobretitulo="Pé diabético"
        titulo="Prevenir é o melhor cuidado para os pés de quem tem diabetes"
        descricao="Com o tempo, o diabetes pode reduzir a sensibilidade e a circulação nos pés. Avaliações periódicas ajudam a identificar o risco antes de surgir uma ferida."
      />

      <section className="container-lume grid items-center gap-8 py-10 md:grid-cols-2 md:py-16" aria-labelledby="t-avaliacao">
        <div>
          <h2 id="t-avaliacao" className="text-3xl">
            Como é a avaliação
          </h2>
          <ol className="mt-5 grid gap-4">
            {[
              ["Conversa", "Histórico do diabetes, remédios, exames e hábitos."],
              ["Exame dos pés", "Pele, unhas, calos, deformidades e calçados."],
              ["Sensibilidade", "Teste com monofilamento e diapasão."],
              ["Circulação", "Pulsos e, quando indicado, índice tornozelo-braço."],
              ["Classificação do risco", "Define a frequência de retorno e os cuidados."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span aria-hidden="true" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-nevoa font-titulo font-semibold text-verde">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg">{t}</h3>
                  <p className="text-grafite-suave">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/agendar" className="btn-primario mt-8">
            Agendar avaliação dos pés
          </Link>
        </div>
        <div className="overflow-hidden rounded-[2rem]">
          <ImagemDirecionada
            alt=""
            sizes="(min-width: 768px) 50vw, 100vw"
            celular={{ src: "/imagens/pe-diabetico-celular.jpg", width: 900, height: 900 }}
            desktop={{ src: "/imagens/pe-diabetico-desktop.jpg", width: 1600, height: 900 }}
            className="h-auto w-full"
          />
        </div>
      </section>

      <section className="bg-nevoa" aria-labelledby="t-diario">
        <div className="container-lume grid gap-6 py-12 md:grid-cols-2 md:py-16">
          <div className="card">
            <h2 id="t-diario" className="text-2xl">
              Cuidados de todos os dias
            </h2>
            <ul className="mt-4 grid gap-3">
              {cuidadosDiarios.map((c) => (
                <li key={c} className="flex gap-3">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-verde" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="card border-rosa">
            <h2 className="text-2xl">Procure atendimento se notar</h2>
            <ul className="mt-4 grid gap-3">
              {sinaisAlerta.map((c) => (
                <li key={c} className="flex gap-3">
                  <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-rosa-texto" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-alerta-fundo p-4 text-sm text-alerta">
              Febre, pé muito vermelho e inchado ou mudança rápida de cor são sinais de urgência.
              Procure um pronto-socorro.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
