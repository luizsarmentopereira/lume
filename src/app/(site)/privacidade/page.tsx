import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/site/CabecalhoPagina";
import { clinica } from "@/lib/config";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function PaginaPrivacidade() {
  return (
    <>
      <CabecalhoPagina titulo="Política de privacidade" descricao="Como tratamos seus dados pessoais e de saúde (Lei 13.709/2018 – LGPD)." />
      <article className="container-lume max-w-3xl space-y-6 py-10 md:py-16">
        <p className="rounded-xl bg-aviso-fundo p-4 text-sm text-aviso">
          Modelo inicial. Antes da publicação, este texto deve ser revisado por um profissional
          jurídico e completado com os dados da clínica e do encarregado de dados (DPO).
        </p>
        {[
          ["Quem somos", `${clinica.nome}, ${clinica.cnpj}, é a controladora dos dados tratados neste site e no prontuário eletrônico.`],
          ["Quais dados coletamos", "Dados de cadastro (nome, CPF, data de nascimento, contato e endereço), dados de saúde registrados no atendimento (avaliações, fotos de feridas, exames e evoluções) e dados de acesso (data, hora e ações no sistema)."],
          ["Para que usamos", "Para prestar o atendimento, manter o prontuário exigido por lei, agendar consultas e enviar orientações de cuidado. Não vendemos nem compartilhamos dados para publicidade."],
          ["Base legal", "Tutela da saúde e cumprimento de obrigação legal (art. 11, II, a e f da LGPD), e o seu consentimento para o uso da área do paciente."],
          ["Por quanto tempo guardamos", "O prontuário é guardado por no mínimo 20 anos a partir do último registro (Lei 13.787/2018). Os demais dados são guardados enquanto forem necessários."],
          ["Segurança", "Os dados ficam em servidores no Brasil, com acesso por login, permissões por perfil, criptografia em trânsito e registro de quem acessou cada prontuário."],
          ["Seus direitos", `Você pode pedir acesso, correção ou cópia dos seus dados pelo e-mail ${clinica.emailContato}.`],
        ].map(([t, d]) => (
          <section key={t}>
            <h2 className="text-2xl">{t}</h2>
            <p className="mt-2 text-grafite-suave">{d}</p>
          </section>
        ))}
      </article>
    </>
  );
}
