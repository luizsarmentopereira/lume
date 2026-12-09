export function PularParaConteudo({ alvo = "#conteudo" }: { alvo?: string }) {
  return (
    <a
      href={alvo}
      className="sr-only z-[100] rounded-full bg-verde px-5 py-3 font-semibold text-branco focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      Pular para o conteúdo
    </a>
  );
}
