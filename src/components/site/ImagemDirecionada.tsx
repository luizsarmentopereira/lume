import { getImageProps } from "next/image";

/**
 * Imagem com recortes diferentes para celular e desktop (art direction),
 * otimizada pelo next/image com `sizes`.
 */
export function ImagemDirecionada({
  alt,
  celular,
  desktop,
  sizes = "100vw",
  prioridade = false,
  className = "",
  pontoQuebra = 768,
}: {
  alt: string;
  celular: { src: string; width: number; height: number };
  desktop: { src: string; width: number; height: number };
  sizes?: string;
  prioridade?: boolean;
  className?: string;
  pontoQuebra?: number;
}) {
  const comum = { alt, sizes, priority: prioridade };
  const {
    props: { srcSet: srcDesktop },
  } = getImageProps({ ...comum, ...desktop });
  const {
    props: { srcSet: srcCelular, ...resto },
  } = getImageProps({ ...comum, ...celular });

  return (
    <picture>
      <source media={`(min-width: ${pontoQuebra}px)`} srcSet={srcDesktop} />
      <source srcSet={srcCelular} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- o alt vem em "resto" */}
      <img {...resto} className={className} />
    </picture>
  );
}
