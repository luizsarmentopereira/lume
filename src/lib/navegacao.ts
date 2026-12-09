import { unidades } from "./config";

export type ItemMenu = {
  rotulo: string;
  href?: string;
  descricao?: string;
  filhos?: ItemMenu[];
};

export const menuPrincipal: ItemMenu[] = [
  {
    rotulo: "Tratamentos",
    filhos: [
      { rotulo: "Visão geral", href: "/tratamentos", descricao: "Todos os cuidados que oferecemos" },
      { rotulo: "Pé diabético", href: "/pe-diabetico", descricao: "Prevenção, avaliação e tratamento" },
      { rotulo: "Feridas crônicas", href: "/tratamentos#feridas-cronicas", descricao: "Úlceras venosas, arteriais e mistas" },
      { rotulo: "Lesão por pressão", href: "/tratamentos#lesao-por-pressao", descricao: "Cuidado para quem fica muito tempo deitado ou sentado" },
      { rotulo: "Feridas cirúrgicas", href: "/tratamentos#feridas-cirurgicas", descricao: "Pontos que abriram e cicatrização lenta" },
    ],
  },
  {
    rotulo: "Unidades",
    filhos: [
      { rotulo: "Todas as unidades", href: "/unidades", descricao: "Endereços, horários e mapas" },
      ...unidades.map((u) => ({
        rotulo: u.nome,
        href: `/unidades/${u.slug}`,
        descricao: u.bairro,
      })),
    ],
  },
  {
    rotulo: "Para você",
    filhos: [
      { rotulo: "Pacientes e familiares", href: "/pacientes-e-familiares", descricao: "Como funciona o atendimento" },
      { rotulo: "Profissionais de saúde", href: "/profissionais", descricao: "Encaminhe um paciente" },
      { rotulo: "Perguntas frequentes", href: "/pacientes-e-familiares#perguntas", descricao: "Dúvidas comuns" },
    ],
  },
  { rotulo: "Sobre a Lume", href: "/sobre" },
];
