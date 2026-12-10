"use client";

import {
  ChartColumn,
  CalendarClock,
  ClipboardList,
  FileText,
  History,
  Home,
  ListChecks,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONES = {
  inicio: Home,
  agenda: CalendarClock,
  orientacoes: ClipboardList,
  documentos: FileText,
  dados: UserRound,
  pacientes: UsersRound,
  solicitacoes: ListChecks,
  equipe: ShieldCheck,
  auditoria: History,
  indicadores: ChartColumn,
};

export type ItemNav = { href: string; rotulo: string; icone: keyof typeof ICONES; exato?: boolean; contador?: number };

export function NavArea({ itens, rotulo }: { itens: ItemNav[]; rotulo: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={rotulo}>
      <ul className="carrossel flex gap-1 overflow-x-auto px-3 pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {itens.map((item) => {
          const ativo = item.exato ? pathname === item.href : pathname.startsWith(item.href);
          const Icone = ICONES[item.icone];
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-full px-4 text-[0.95rem] font-semibold whitespace-nowrap lg:rounded-xl ${
                  ativo ? "bg-verde text-branco" : "text-grafite hover:bg-nevoa"
                }`}
              >
                <Icone className="h-5 w-5" aria-hidden="true" />
                {item.rotulo}
                {item.contador ? (
                  <span className={`selo ml-auto ${ativo ? "bg-branco text-verde" : "bg-rosa-claro/50 text-rosa-texto"}`}>
                    {item.contador}
                    <span className="sr-only"> pendentes</span>
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
