# Escopo e decisões: Lume Cicatrização (versão 1)

Documento de referência para o cliente e para o desenvolvimento. Registra o que entra
na primeira versão, como cada parte funciona e o que fica para depois.

---

## 1. Agendamento

**Decisão: WhatsApp por unidade + solicitação pela área do paciente.**

- O botão "Agendar consulta" leva para `/agendar`. Lá, cada unidade tem um botão de WhatsApp
  que já abre a conversa com a mensagem *"Olá! Gostaria de agendar uma avaliação na Lume Cicatrização – Unidade X."*
- Quem tem conta também pode **solicitar um horário pela área do paciente** (unidade, período
  preferido e motivo). A recepção vê o pedido no prontuário, combina com o paciente e registra
  a data confirmada, que aparece para o paciente.

**Por que não Doctoralia ou agenda online agora:** a clínica ainda não abriu, não há agenda
real de profissionais nem volume que justifique a mensalidade. O WhatsApp é o canal que o
público (muitos idosos e familiares) já usa. A agenda online com horários livres é a
primeira expansão sugerida (seção 5).

Para trocar o destino depois, basta mudar `linkAgendamento()` em `src/lib/config.ts`.

---

## 2. Área do paciente

| Tela | O que o paciente faz |
| --- | --- |
| **Cadastro e login** | Cria a conta com e-mail e senha e aceita a política de privacidade. Recupera a senha por e-mail. |
| **Início** | Vê os agendamentos em aberto, as últimas orientações e a data do retorno. |
| **Meus dados (pré-cadastro)** | Preenche dados pessoais, contato, convênio, unidade preferida e histórico de saúde (diabetes, outras doenças, remédios, alergias). Dá o consentimento LGPD. |
| **Agendamentos** | Solicita horário, acompanha a situação (aguardando, confirmada, realizada, cancelada), lê o recado da recepção e cancela pedidos pendentes. |
| **Orientações** | Lê as orientações de cuidado de cada consulta (as que o enfermeiro escreveu para ele) e a data do retorno. |
| **Documentos** | Envia exames (foto ou PDF, até 10 MB) antes da consulta e baixa os arquivos que a equipe liberou (por exemplo, fotos da ferida). |

**O paciente não vê o prontuário completo.** Ele vê só o que a equipe publica para ele:
orientações (publicadas automaticamente quando o atendimento é assinado) e arquivos marcados como "visível ao paciente".

**Vínculo da conta com a ficha:** se o paciente faz o pré-cadastro primeiro, a ficha já nasce vinculada.
Se a equipe cadastra o paciente primeiro, ela vincula a conta depois pelo e-mail (na ficha do paciente).

---

## 3. Prontuário eletrônico (versão inicial)

Baseado no protótipo enviado (Processo de Enfermagem em 5 etapas – COFEN 736/2024),
adaptado para feridas e pé diabético.

### Funcionalidades

- **Painel:** solicitações pendentes, consultas confirmadas e retornos dos próximos 7 dias, rascunhos não assinados.
- **Pacientes:** busca por nome ou CPF; lista em tabela no computador e em cards no celular; cadastro e edição.
- **Ficha do paciente:** dados cadastrais, alerta de alergias, lista de atendimentos, **gráfico da evolução da área da ferida**,
  fotos/exames/documentos (com controle do que o paciente vê), anotações de enfermagem e solicitações de agendamento.
- **Atendimento em 5 etapas**, com salvamento automático:
  1. **Avaliação:** queixa, história, diabetes, glicemia, HbA1c, comorbidades, sinais vitais, **IMC automático**,
     **avaliação do pé diabético** (monofilamento, diapasão, pulsos, ITB, deformidades, histórico) com
     **classificação de risco IWGDF automática**, **feridas** (várias por atendimento: localização, etiologia, medidas,
     **área e escore PUSH automáticos**, leito, exsudato, bordas, pele perilesional, sinais de infecção,
     **Wagner** e **Universidade do Texas**) e **escala de Braden** automática.
  2. **Diagnósticos de enfermagem** (NANDA-I): sugestões frequentes + diagnóstico livre; tipo, "relacionado a" e "evidenciado por".
  3. **Planejamento** (NOC): resultados com pontuação atual, meta e prazo; metas combinadas.
  4. **Implementação** (NIC): intervenções realizadas + registro do curativo (limpeza, desbridamento, coberturas, troca, materiais).
  5. **Evolução:** texto da evolução, **orientações para o paciente** e data do retorno.
- **Ao abrir um novo atendimento**, as feridas, os diagnósticos e o plano do atendimento anterior são trazidos
  (as medidas ficam em branco para medir de novo).
- **Assinatura:** grava nome, COREN, data, hora e um código de verificação (hash SHA-256). O atendimento fica
  **travado**; correções só por **adendo**. As orientações vão para a área do paciente.
- **Fotos pelo celular/tablet:** o botão de envio abre a câmera ou a galeria.
- **Impressão:** o atendimento assinado sai em formato próprio para impressão, com o logo.
- **Solicitações:** a recepção filtra por situação, liga ou chama no WhatsApp do paciente e confirma data e horário.
- **Equipe:** a administração libera acessos, define papel, COREN e unidade, e desativa quem saiu.
- **Auditoria:** quem abriu cada ficha, quem criou, alterou ou assinou o quê, e quando.

### Perfis de acesso

| Ação | Paciente | Recepção | Técnico(a) | Enfermeiro(a) | Administração / RT |
| --- | :-: | :-: | :-: | :-: | :-: |
| Ver e editar os próprios dados e pedidos | ✔ | | | | |
| Cadastrar e editar pacientes | | ✔ | ✔ | ✔ | ✔ |
| Gerenciar solicitações de agendamento | | ✔ | ✔ | ✔ | ✔ |
| Ver atendimentos, fotos e anotações | | | ✔ | ✔ | ✔ |
| Registrar anotações e adendos | | | ✔ | ✔ | ✔ |
| Enviar fotos e exames | | | ✔ | ✔ | ✔ |
| Criar e assinar atendimento (Processo de Enfermagem) | | | | ✔ | ✔ |
| Liberar acessos da equipe | | | | | ✔ |
| Ver auditoria | | | | | ✔ |

O diagnóstico e a prescrição de enfermagem são privativos do enfermeiro (Lei 7.498/1986 e COFEN 736/2024),
por isso o técnico registra anotações e adendos, mas não cria nem assina o Processo de Enfermagem.

### Pontos de atenção (levar ao cliente)

- **Assinatura:** a versão 1 usa assinatura eletrônica simples (login + registro com hash). Para eliminar o papel por completo,
  a regulamentação pede certificado digital ICP-Brasil. Até essa expansão, recomenda-se imprimir e assinar os atendimentos
  ou validar a prática com a assessoria jurídica e o COREN.
- **Taxonomias NANDA-I, NOC e NIC:** o sistema traz uma seleção curta para agilizar o registro. O uso do catálogo completo
  exige licença das editoras. A enfermeira responsável deve revisar os códigos com a edição que a clínica adotar.
- **WhatsApp:** usar só para agendamento e dúvidas gerais, nunca para enviar fotos ou dados clínicos.
- **Textos legais:** política de privacidade e termos são modelos; precisam de revisão jurídica e dos dados do encarregado (DPO).

---

## 4. Requisitos atendidos

- **Celular primeiro**, testado em 360, 768 e 1280 px: sem rolagem horizontal, texto de no mínimo 16 px no celular
  e áreas de toque de no mínimo 44 px.
- Menu hambúrguer em painéis com "Voltar"; botão "Agendar consulta" fixo no rodapé da tela no celular.
- Imagens com recortes diferentes para celular e computador (`next/image` com `sizes`).
- Carrossel que arrasta com o dedo.
- Link "Pular para o conteúdo" e painel de acessibilidade (tamanho do texto, alto contraste, menos animação),
  com a preferência guardada no navegador.
- Tabelas longas viram cards ou ganham rolagem horizontal; o editor do atendimento funciona no tablet.

---

## 5. Fora do escopo agora (expansões sugeridas, por prioridade)

1. **Agenda online:** o paciente escolhe dia e horário livres; agenda por profissional e unidade.
2. **Lembretes automáticos** de consulta e retorno por WhatsApp (API oficial), SMS ou e-mail.
3. **Assinatura digital ICP-Brasil** no prontuário (prontuário sem papel).
4. **Relatórios e indicadores:** taxa e tempo médio de cicatrização, atendimentos por unidade, exportação em planilha.
5. **Relatório para o profissional que encaminhou** (contrarreferência em PDF).
6. **Financeiro:** orçamentos, recibos, nota fiscal e faturamento de convênios (TISS).
7. **Estoque de coberturas e materiais**, com baixa automática a partir do curativo registrado.
8. **Teleconsulta por vídeo** integrada.
9. **Novos perfis:** médico, podólogo e nutricionista, com formulários próprios (prescrição, atestado).
10. **Fotos inteligentes:** comparação lado a lado e medição da ferida pela foto.
11. **Acesso do cuidador:** familiar com login próprio e permissões definidas pelo paciente.
12. **Aplicativo instalável (PWA)** com notificações.
13. **Escalas e catálogos adicionais:** Glasgow e Morse (presentes no protótipo) e catálogo NANDA/NOC/NIC completo (com licença).
14. Plataforma de ensino e site institucional separado (já definidos como fora do escopo).
