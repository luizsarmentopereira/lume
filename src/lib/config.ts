/**
 * Dados da clínica. Tudo o que muda antes da inauguração fica aqui:
 * telefones, endereços, horários e links. Troque os valores marcados
 * com "A DEFINIR" quando a clínica tiver os dados reais.
 */

export type Unidade = {
  slug: string;
  nome: string;
  bairro: string;
  endereco: string;
  cidade: string;
  cep: string;
  /** Somente números, com DDI e DDD. Ex.: 5511999990000 */
  whatsapp: string;
  telefoneExibicao: string;
  email: string;
  horarios: { dias: string; horas: string }[];
  /** Texto de busca usado no mapa (endereço completo) */
  consultaMapa: string;
};

export const clinica = {
  nome: "Lume Cicatrização",
  descricao:
    "Clínica especializada no tratamento de feridas e no cuidado do pé diabético.",
  responsavelTecnica: "Responsável técnica: nome e COREN a definir",
  cnpj: "CNPJ a definir",
  instagram: "https://instagram.com/",
  emailContato: "contato@lumecicatrizacao.com.br",
  /** WhatsApp central, usado no bloco "Precisa de ajuda?" */
  whatsappCentral: "5500000000000",
};

export const unidades: Unidade[] = [
  {
    slug: "unidade-1",
    nome: "Unidade 1",
    bairro: "Bairro a definir",
    endereco: "Rua a definir, 000, sala 00",
    cidade: "Cidade – UF",
    cep: "00000-000",
    whatsapp: "5500000000001",
    telefoneExibicao: "(00) 00000-0001",
    email: "unidade1@lumecicatrizacao.com.br",
    horarios: [
      { dias: "Segunda a sexta", horas: "8h às 18h" },
      { dias: "Sábado", horas: "8h às 12h" },
    ],
    consultaMapa: "Avenida Paulista, 1000, São Paulo - SP",
  },
  {
    slug: "unidade-2",
    nome: "Unidade 2",
    bairro: "Bairro a definir",
    endereco: "Rua a definir, 000, sala 00",
    cidade: "Cidade – UF",
    cep: "00000-000",
    whatsapp: "5500000000002",
    telefoneExibicao: "(00) 00000-0002",
    email: "unidade2@lumecicatrizacao.com.br",
    horarios: [
      { dias: "Segunda a sexta", horas: "8h às 18h" },
      { dias: "Sábado", horas: "Fechado" },
    ],
    consultaMapa: "Rua Augusta, 500, São Paulo - SP",
  },
];

export function linkWhatsApp(numero: string, mensagem?: string) {
  const texto = mensagem ? `?text=${encodeURIComponent(mensagem)}` : "";
  return `https://wa.me/${numero}${texto}`;
}

export function linkAgendamento(u: Unidade) {
  return linkWhatsApp(
    u.whatsapp,
    `Olá! Gostaria de agendar uma avaliação na ${clinica.nome} – ${u.nome}.`,
  );
}

export function linkMapaEmbed(u: Unidade) {
  return `https://www.google.com/maps?q=${encodeURIComponent(u.consultaMapa)}&output=embed`;
}

export function linkMapaRota(u: Unidade) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.consultaMapa)}`;
}
