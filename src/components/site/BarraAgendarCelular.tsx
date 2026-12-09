import { CalendarCheck } from "lucide-react";
import Link from "next/link";

/** Botão de agendar sempre à mão no celular, fixo no rodapé da tela. */
export function BarraAgendarCelular() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-linha bg-branco/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden nao-imprimir">
      <Link href="/agendar" className="btn-primario w-full text-lg">
        <CalendarCheck className="h-5 w-5" aria-hidden="true" />
        Agendar consulta
      </Link>
    </div>
  );
}
