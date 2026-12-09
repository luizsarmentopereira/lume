/**
 * Gráfico simples da área total da ferida ao longo dos atendimentos (SVG, sem biblioteca).
 * A tabela abaixo do gráfico traz os mesmos dados para leitores de tela.
 */
export function GraficoEvolucao({ pontos }: { pontos: { data: string; area: number }[] }) {
  if (pontos.length < 2) return null;
  const L = 600;
  const A = 180;
  const m = { t: 16, r: 16, b: 28, l: 44 };
  const max = Math.max(...pontos.map((p) => p.area)) * 1.1 || 1;
  const x = (i: number) => m.l + (i * (L - m.l - m.r)) / (pontos.length - 1);
  const y = (v: number) => m.t + (1 - v / max) * (A - m.t - m.b);
  const caminho = pontos.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.area)}`).join(" ");
  const marcas = [0, max / 2, max].map((v) => Math.round(v * 10) / 10);

  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="h-auto w-full" aria-hidden="true">
      {marcas.map((v) => (
        <g key={v}>
          <line x1={m.l} x2={L - m.r} y1={y(v)} y2={y(v)} stroke="#d5e2de" strokeDasharray="4 4" />
          <text x={m.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#4d5c5a">
            {v}
          </text>
        </g>
      ))}
      <path d={caminho} fill="none" stroke="#17605A" strokeWidth="2.5" strokeLinejoin="round" />
      {pontos.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.area)} r="4.5" fill="#C98576" />
          <text x={x(i)} y={A - 8} textAnchor="middle" fontSize="11" fill="#4d5c5a">
            {p.data.slice(0, 5)}
          </text>
        </g>
      ))}
    </svg>
  );
}
