import { BarraAgendarCelular } from "@/components/site/BarraAgendarCelular";
import { BlocoAjuda } from "@/components/site/BlocoAjuda";
import { Cabecalho } from "@/components/site/Cabecalho";
import { Rodape } from "@/components/site/Rodape";
import { PularParaConteudo } from "@/components/site/PularParaConteudo";

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PularParaConteudo />
      <Cabecalho />
      <main id="conteudo" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <BlocoAjuda />
      <Rodape />
      <BarraAgendarCelular />
    </>
  );
}
