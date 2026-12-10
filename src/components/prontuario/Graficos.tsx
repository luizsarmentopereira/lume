"use client";

import { useState } from "react";

/**
 * Gráficos leves em SVG para a tela de Indicadores (sem biblioteca).
 * Uma série por gráfico, na cor da marca; dica ao passar o mouse ou tocar;
 * cada gráfico traz uma tabela com os mesmos números para leitores de tela.
 */
const COR = "#17605A";
const GRADE = "#E3EAE8";
const TEXTO = "#4D5C5A";
const fmt = (v: number, casas = 0) => v.toLocaleString("pt-BR", { maximumFractionDigits: casas, minimumFractionDigits: 0 });

function Dica({ x, linhas }: { x: string; linhas: string[] }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg bg-grafite px-3 py-2 text-sm whitespace-nowrap text-white shadow-lg"
      style={{ left: `clamp(6rem, ${x}, calc(100% - 6rem))` }}
    >
      {linhas.map((l, i) => (
        <div key={i} className={i === 0 ? "font-semibold" : ""}>
          {l}
        </div>
      ))}
    </div>
  );
}

function TabelaDados({ cabecalho, linhas }: { cabecalho: string[]; linhas: (string | number)[][] }) {
  return (
    <details className="mt-2 text-sm">
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-verde">Ver tabela</summary>
      <table className="mt-2 w-full text-left">
        <thead>
          <tr>
            {cabecalho.map((c) => (
              <th key={c} className="border-b border-linha py-1 pr-3">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            <tr key={i}>
              {l.map((c, j) => (
                <td key={j} className="border-b border-linha py-1 pr-3">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Colunas verticais (ex.: atendimentos por mês). */
export function Colunas({ dados, unidade }: { dados: { rotulo: string; valor: number; detalhe?: string }[]; unidade: string }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const L = 640, A = 220, m = { t: 16, r: 8, b: 28, l: 40 };
  const max = Math.max(1, ...dados.map((d) => d.valor));
  const passo = Math.pow(10, Math.floor(Math.log10(max)));
  const topo = Math.ceil(max / passo) * passo;
  const ticks = [0, topo / 2, topo];
  const banda = (L - m.l - m.r) / dados.length;
  const larg = Math.min(24, banda * 0.6);
  const y = (v: number) => m.t + (1 - v / topo) * (A - m.t - m.b);
  return (
    <div className="relative" onMouseLeave={() => setAtivo(null)}>
      <svg viewBox={`0 0 ${L} ${A}`} className="h-auto w-full" role="img" aria-label={`Gráfico de colunas: ${unidade}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={L - m.r} y1={y(t)} y2={y(t)} stroke={GRADE} strokeWidth="1" />
            <text x={m.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill={TEXTO}>
              {fmt(t)}
            </text>
          </g>
        ))}
        {dados.map((d, i) => {
          const cx = m.l + banda * i + banda / 2;
          const h = Math.max(0, y(0) - y(d.valor));
          const r = Math.min(4, h);
          const x0 = cx - larg / 2, y0 = y(d.valor);
          return (
            <g key={d.rotulo} onMouseEnter={() => setAtivo(i)} onClick={() => setAtivo(i)}>
              <rect x={m.l + banda * i} y={m.t} width={banda} height={A - m.t - m.b} fill="transparent" />
              <path
                d={`M${x0},${y(0)} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + larg - r} Q${x0 + larg},${y0} ${x0 + larg},${y0 + r} V${y(0)} Z`}
                fill={COR}
                opacity={ativo === null || ativo === i ? 1 : 0.45}
              />
              <text x={cx} y={A - 8} textAnchor="middle" fontSize="11" fill={TEXTO}>
                {d.rotulo}
              </text>
            </g>
          );
        })}
      </svg>
      {ativo !== null && (
        <Dica
          x={`${((m.l + banda * ativo + banda / 2) / L) * 100}%`}
          linhas={[dados[ativo].rotulo, `${fmt(dados[ativo].valor)} ${unidade}`, ...(dados[ativo].detalhe ? [dados[ativo].detalhe!] : [])]}
        />
      )}
      <TabelaDados cabecalho={["Período", unidade]} linhas={dados.map((d) => [d.rotulo, d.valor])} />
    </div>
  );
}

/** Barras horizontais com o valor na ponta (ex.: taxa por etiologia). */
export function Barras({
  dados,
  sufixo = "",
  maximo,
  cabecalho,
}: {
  dados: { rotulo: string; valor: number; detalhe?: string; extra?: (string | number)[] }[];
  sufixo?: string;
  maximo?: number;
  cabecalho?: string[];
}) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const max = maximo ?? Math.max(1, ...dados.map((d) => d.valor));
  return (
    <div>
      <ul className="grid gap-2" onMouseLeave={() => setAtivo(null)}>
        {dados.map((d, i) => (
          <li
            key={d.rotulo}
            className="relative grid grid-cols-[minmax(0,11rem)_1fr] items-center gap-3 text-sm sm:grid-cols-[minmax(0,14rem)_1fr]"
            onMouseEnter={() => setAtivo(i)}
            onClick={() => setAtivo(i)}
          >
            <span className="truncate text-grafite" title={d.rotulo}>
              {d.rotulo}
            </span>
            <span className="flex min-h-7 items-center gap-2">
              <span
                className="h-4 rounded-r-[4px]"
                style={{ width: `${Math.max(1, (d.valor / max) * 85)}%`, background: COR, opacity: ativo === null || ativo === i ? 1 : 0.45 }}
              />
              <span className="font-semibold text-grafite tabular-nums">
                {fmt(d.valor, 1)}
                {sufixo}
              </span>
            </span>
            {ativo === i && d.detalhe && (
              <span role="status" className="col-span-2 rounded-lg bg-nevoa px-3 py-1 text-grafite-suave">
                {d.detalhe}
              </span>
            )}
          </li>
        ))}
      </ul>
      {cabecalho && <TabelaDados cabecalho={cabecalho} linhas={dados.map((d) => [d.rotulo, ...(d.extra ?? [d.valor])])} />}
    </div>
  );
}

/** Linha única (ex.: % da área inicial ao longo das semanas). */
export function Linha({ dados, rotuloX, rotuloY }: { dados: { x: number; y: number; n?: number }[]; rotuloX: string; rotuloY: string }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  if (dados.length < 2) return <p className="text-grafite-suave">Dados insuficientes.</p>;
  const L = 640, A = 220, m = { t: 16, r: 16, b: 32, l: 44 };
  const xmax = Math.max(...dados.map((d) => d.x)) || 1;
  const x = (v: number) => m.l + (v / xmax) * (L - m.l - m.r);
  const y = (v: number) => m.t + (1 - v / 100) * (A - m.t - m.b);
  const caminho = dados.map((d, i) => `${i ? "L" : "M"}${x(d.x)},${y(d.y)}`).join(" ");
  const area = `${caminho} L${x(dados.at(-1)!.x)},${y(0)} L${x(dados[0].x)},${y(0)} Z`;
  const ultimo = dados.at(-1)!;
  return (
    <div className="relative" onMouseLeave={() => setAtivo(null)}>
      <svg
        viewBox={`0 0 ${L} ${A}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Gráfico de linha: ${rotuloY} por ${rotuloX}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * L;
          let melhor = 0;
          dados.forEach((d, i) => {
            if (Math.abs(x(d.x) - px) < Math.abs(x(dados[melhor].x) - px)) melhor = i;
          });
          setAtivo(melhor);
        }}
      >
        {[0, 50, 100].map((t) => (
          <g key={t}>
            <line x1={m.l} x2={L - m.r} y1={y(t)} y2={y(t)} stroke={GRADE} strokeWidth="1" />
            <text x={m.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill={TEXTO}>
              {t}%
            </text>
          </g>
        ))}
        {dados.filter((d) => d.x % 4 === 0).map((d) => (
          <text key={d.x} x={x(d.x)} y={A - 12} textAnchor="middle" fontSize="11" fill={TEXTO}>
            {d.x}
          </text>
        ))}
        <text x={L - m.r} y={A - 0} textAnchor="end" fontSize="11" fill={TEXTO}>
          {rotuloX}
        </text>
        <path d={area} fill={COR} opacity="0.1" />
        <path d={caminho} fill="none" stroke={COR} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {ativo !== null && <line x1={x(dados[ativo].x)} x2={x(dados[ativo].x)} y1={m.t} y2={y(0)} stroke={TEXTO} strokeWidth="1" />}
        {ativo !== null && <circle cx={x(dados[ativo].x)} cy={y(dados[ativo].y)} r="5" fill={COR} stroke="#fff" strokeWidth="2" />}
        <circle cx={x(ultimo.x)} cy={y(ultimo.y)} r="4" fill={COR} stroke="#fff" strokeWidth="2" />
        <text x={x(ultimo.x) - 8} y={y(ultimo.y) - 10} textAnchor="end" fontSize="12" fontWeight="600" fill="#263331">
          {fmt(ultimo.y, 0)}%
        </text>
      </svg>
      {ativo !== null && (
        <Dica
          x={`${(x(dados[ativo].x) / L) * 100}%`}
          linhas={[`${rotuloX} ${dados[ativo].x}`, `${fmt(dados[ativo].y, 1)}% ${rotuloY}`, ...(dados[ativo].n ? [`${dados[ativo].n} atendimentos`] : [])]}
        />
      )}
      <TabelaDados cabecalho={[rotuloX, `${rotuloY} (%)`, "Atendimentos"]} linhas={dados.map((d) => [d.x, fmt(d.y, 1), d.n ?? ""])} />
    </div>
  );
}
