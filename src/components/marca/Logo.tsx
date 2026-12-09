/**
 * Logo e símbolo Lume como SVG em linha (nítido em qualquer tela, sem requisição extra).
 * O desenho do símbolo vem de /public/brand/lume-simbolo-cores.svg.
 * A palavra "LUME CICATRIZAÇÃO" usa o arquivo oficial (letras em curvas).
 */
type Variante = "cores" | "negativa";

export function Simbolo({
  variante = "cores",
  className = "h-8 w-auto",
  titulo = "Lume Cicatrização",
}: {
  variante?: Variante;
  className?: string;
  titulo?: string | null;
}) {
  const traco = variante === "cores" ? "#17605A" : "#FBFAF7";
  const destaque = variante === "cores" ? "#C98576" : "#EDB4A5";
  return (
    <svg
      viewBox="0 0 153.5 221"
      className={className}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo ?? undefined}
    >
      <g fill="none" strokeLinecap="round" strokeWidth="20">
        <path d="M38 38 L38 145.5" stroke={traco} />
        <path d="M75.5 183 L115.5 183" stroke={traco} />
        <path d="M38 145.5 Q38 183 75.5 183" stroke={destaque} />
      </g>
      <circle cx="98" cy="65.5" r="13.75" fill={destaque} />
    </svg>
  );
}

/** Logo horizontal completa. Tamanho mínimo da marca: 240px de largura. */
export function LogoHorizontal({
  variante = "cores",
  className = "h-14 w-auto",
}: {
  variante?: Variante;
  className?: string;
}) {
  // SVG da marca: não passa pelo otimizador de imagens
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/lume-horizontal-${variante}.svg`}
      alt="Lume Cicatrização"
      className={className}
      width={662}
      height={221}
    />
  );
}

/** Versão compacta para cabeçalhos: símbolo + "LUME" em texto. */
export function LogoCompacta({ variante = "cores" }: { variante?: Variante }) {
  const cor = variante === "cores" ? "text-verde" : "text-branco";
  const corSub = variante === "cores" ? "text-rosa-texto" : "text-rosa-claro";
  return (
    <span className="inline-flex items-center gap-2">
      <Simbolo variante={variante} className="h-9 w-auto" titulo={null} />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span className={`font-titulo text-xl font-normal tracking-[0.3em] ${cor}`}>LUME</span>
        <span className={`font-titulo text-[0.55rem] font-medium tracking-[0.32em] ${corSub}`}>
          CICATRIZAÇÃO
        </span>
      </span>
      <span className="sr-only">Lume Cicatrização</span>
    </span>
  );
}
