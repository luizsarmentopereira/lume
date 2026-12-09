// Gera imagens PROVISÓRIAS nas cores da marca, até a clínica ter fotos reais.
// Uso: node scripts/gerar-imagens-provisorias.mjs
// Substitua os arquivos em public/imagens mantendo os mesmos nomes e proporções.
import sharp from "sharp";

const saida = new URL("../public/imagens/", import.meta.url).pathname;

function arte(w, h, { fundo = "#E3EFEC", escuro = false, simboloX = 0.68, simboloY = 0.5, escala = 1 } = {}) {
  const s = Math.min(w, h) * 0.55 * escala;
  const x = w * simboloX - s * 0.35;
  const y = h * simboloY - s * 0.72;
  const traco = escuro ? "#FBFAF7" : "#17605A";
  const rosa = escuro ? "#EDB4A5" : "#C98576";
  const k = s / 221;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs>
    <radialGradient id="g1" cx="${simboloX}" cy="${simboloY}" r="0.7">
      <stop offset="0" stop-color="${escuro ? "#17605A" : "#FBFAF7"}"/>
      <stop offset="1" stop-color="${fundo}"/>
    </radialGradient>
    <radialGradient id="g2" cx="0.15" cy="0.9" r="0.6">
      <stop offset="0" stop-color="${rosa}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="${rosa}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g1)"/>
  <rect width="100%" height="100%" fill="url(#g2)"/>
  <circle cx="${w * 0.12}" cy="${h * 0.18}" r="${Math.min(w, h) * 0.22}" fill="none" stroke="${traco}" stroke-opacity="0.08" stroke-width="${Math.min(w, h) * 0.02}"/>
  <g transform="translate(${x},${y}) scale(${k})" fill="none" stroke-linecap="round" stroke-width="20">
    <path d="M38 38 L38 145.5" stroke="${traco}"/>
    <path d="M75.5 183 L115.5 183" stroke="${traco}"/>
    <path d="M38 145.5 Q38 183 75.5 183" stroke="${rosa}"/>
    <circle cx="98" cy="65.5" r="13.75" fill="${rosa}" stroke="none"/>
  </g>
</svg>`;
}

const imagens = [
  ["hero-celular.jpg", 900, 1000, { simboloX: 0.5, simboloY: 0.5 }],
  ["hero-desktop.jpg", 1600, 1100, { simboloX: 0.5, simboloY: 0.5 }],
  ["pe-diabetico-celular.jpg", 900, 900, { fundo: "#0F3F3B", escuro: true, simboloX: 0.5 }],
  ["pe-diabetico-desktop.jpg", 1600, 900, { fundo: "#0F3F3B", escuro: true, simboloX: 0.7 }],
  ["unidade-1.jpg", 1200, 800, { simboloX: 0.5, escala: 0.8 }],
  ["unidade-2.jpg", 1200, 800, { fundo: "#F3E4DF", simboloX: 0.5, escala: 0.8 }],
];

for (const [nome, w, h, op] of imagens) {
  await sharp(Buffer.from(arte(w, h, op))).jpeg({ quality: 82 }).toFile(saida + nome);
  console.log("ok", nome);
}
