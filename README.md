# Lume Cicatrização: site, área do paciente e prontuário

Sistema digital da clínica Lume Cicatrização (tratamento de feridas e pé diabético).
Um único projeto Next.js com três áreas que usam o mesmo login e o mesmo banco:

| Área | Endereço | Quem usa |
| --- | --- | --- |
| Site público | `/`, `/pe-diabetico`, `/unidades`, `/agendar`… | Todos |
| Área do paciente | `/paciente` | Pacientes com conta |
| Prontuário | `/prontuario` | Recepção, técnicos, enfermeiros e administração |

As decisões de escopo, os perfis de acesso e a lista de expansões estão em [`docs/ESCOPO.md`](docs/ESCOPO.md).

## Tecnologias

- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Supabase: Auth, Postgres com RLS e Storage (projeto na região São Paulo, `sa-east-1`)
- Sem bibliotecas de interface pesadas: ícones `lucide-react`, validação `zod`

## Rodar no computador

Pré-requisitos: Node.js 20 ou mais novo, Docker (para o Supabase local).

```bash
npm install
npx supabase start        # sobe o banco local e aplica supabase/migrations
cp .env.example .env.local # preencha com a URL e a chave mostradas pelo comando acima
npm run dev               # http://localhost:3000
```

### Criar o primeiro administrador

1. Crie uma conta pelo site em `/cadastro`.
2. No banco (SQL Editor do Supabase ou `psql`), rode:

```sql
update public.profiles
   set papel = 'admin', registro_profissional = 'COREN-UF 000000'
 where email = 'email-da-responsavel@exemplo.com';
```

3. A partir daí, a administração libera os outros membros em **Prontuário › Equipe**.

## Colocar no ar

### 1. Supabase (produção)

1. Crie o projeto na região **South America (São Paulo)**.
2. Aplique a migração: `npx supabase link --project-ref <ref>` e depois `npx supabase db push`.
3. Em **Authentication › Sign In / Providers › Email**, ative **Confirm email**.
4. Em **Authentication › URL Configuration**, defina o *Site URL* (ex.: `https://www.lumecicatrizacao.com.br`) e adicione `https://www.lumecicatrizacao.com.br/auth/confirmar` às *Redirect URLs*.
5. Em **Authentication › Emails › SMTP Settings**, configure um SMTP próprio (Resend, Brevo ou o e-mail da hospedagem). O SMTP padrão do Supabase tem limite muito baixo e não serve para produção.
6. Nos modelos de e-mail (*Confirm signup* e *Reset password*), troque o link por:
   `{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type={{ .Type }}&proximo=/paciente`
   (no de senha, use `proximo=/redefinir-senha`). Traduza os textos para português.
7. Use o plano **Pro**: backups diários e o projeto não é pausado. Para dados de saúde, considere também o PITR.

### 2. Hospedagem

O app precisa de **Node.js** no servidor (login, área do paciente e prontuário são gerados no servidor).
Hospedagem só de arquivos estáticos não serve.

- **Hostinger** (recomendado pelo custo em reais): plano com suporte a apps Node.js. Conecte o repositório
  do GitHub, comando de build `npm run build`, comando de início `npm start`.
- **Vercel**: importa o repositório direto. O plano gratuito (Hobby) não permite uso comercial: use o Pro.

Variáveis de ambiente (em qualquer hospedagem):

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=https://www.lumecicatrizacao.com.br
```

A chave *publishable* pode ficar no navegador: quem protege os dados é o RLS do banco.
**Nunca** coloque a chave *secret* / *service_role* no projeto.

## Antes da inauguração (conteúdo)

- `src/lib/config.ts`: endereços, telefones, WhatsApp, horários, CNPJ e responsável técnica.
- `public/imagens/*.jpg`: imagens **provisórias** geradas por `scripts/gerar-imagens-provisorias.mjs`.
  Troque por fotos reais mantendo os nomes e proporções (hero celular 9:10, hero desktop 16:11, unidades 3:2).
- `src/app/(site)/privacidade` e `termos`: modelos que precisam de revisão jurídica.
- Siga a Resolução COFEN 554/2017 na publicidade (sem fotos de "antes e depois", sem promessa de resultado).

## Segurança e LGPD (o que já está pronto)

- RLS em todas as tabelas, testado por perfil (paciente, recepção, técnico, enfermeiro, admin).
- O papel do usuário só muda pela administração; o cadastro pelo site sempre cria "paciente".
- Recepção não vê o conteúdo clínico; técnico lê e registra adendos, mas não cria nem assina atendimentos.
- Atendimento assinado fica travado no banco (nem o superusuário altera); correções entram como adendo.
- Nada é apagado do prontuário (guarda mínima de 20 anos, Lei 13.787/2018).
- Auditoria de criação, alteração, assinatura **e abertura de ficha**, visível para a administração.
- Arquivos em bucket privado com links temporários de 10 minutos.
- Páginas logadas com `Cache-Control: private, no-store` e `noindex`.

## Estrutura

```
src/
  app/
    (site)/          site público
    (auth)/          entrar, cadastro, recuperar e redefinir senha
    auth/            rotas de confirmação de e-mail e saída
    paciente/        área do paciente
    prontuario/      prontuário (painel, pacientes, atendimentos, solicitações, equipe, auditoria)
  components/        marca, site, área logada, prontuário, formulários
  lib/
    config.ts        dados da clínica (editar antes de publicar)
    sae.ts           processo de enfermagem: tipos, catálogos e escalas (Braden, PUSH, IWGDF, Wagner, Texas)
    auth.ts          perfil do usuário e exigência de papel
supabase/migrations/ esquema do banco, RLS, gatilhos e Storage
```
