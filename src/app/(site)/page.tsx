import {
  Activity,
  Footprints,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Carrossel } from "@/components/site/Carrossel";
import { CardLink } from "@/components/site/CardLink";
import { ImagemDirecionada } from "@/components/site/ImagemDirecionada";
import { unidades } from "@/lib/config";

const atalhos = [
  {
    titulo: "Pacientes e familiares",
    descricao: "Como é a primeira consulta e o que levar.",
    href: "/pacientes-e-familiares",
    icone: <UsersRound className="h-6 w-6" aria-hidden="true" />,
  },
  {
    titulo: "Profissionais de saúde",
    descricao: "Encaminhe um paciente para avaliação.",
    href: "/profissionais",
    icone: <Stethoscope className="h-6 w-6" aria-hidden="true" />,
  },
  {
    titulo: "Área do paciente",
    descricao: "Orientações, documentos e solicitações.",
    href: "/entrar",
    icone: <ShieldCheck className="h-6 w-6" aria-hidden="true" />,
  },
];

const cuidados = [
  {
    titulo: "Pé diabético",
    descricao: "Avaliação de sensibilidade, circulação e risco de feridas nos pés.",
    href: "/pe-diabetico",
  },
  {
    titulo: "Feridas crônicas",
    descricao: "Úlceras venosas, arteriais e mistas que demoram a fechar.",
    href: "/tratamentos#feridas-cronicas",
  },
  {
    titulo: "Lesão por pressão",
    descricao: "Cuidado para quem passa muito tempo deitado ou sentado.",
    href: "/tratamentos#lesao-por-pressao",
  },
  {
    titulo: "Feridas cirúrgicas",
    descricao: "Pontos que abriram e cicatrização mais lenta que o esperado.",
    href: "/tratamentos#feridas-cirurgicas",
  },
  {
    titulo: "Prevenção",
    descricao: "Orientação para cuidar da pele e evitar novas feridas.",
    href: "/tratamentos#prevencao",
  },
];

const passos = [
  {
    titulo: "Agende",
    descricao: "Escolha a unidade e fale com a gente pelo WhatsApp.",
  },
  {
    titulo: "Avaliação completa",
    descricao: "Enfermagem especializada avalia a ferida e a sua saúde geral.",
  },
  {
    titulo: "Plano de cuidado",
    descricao: "Você sai com o tratamento definido e orientações por escrito.",
  },
  {
    titulo: "Acompanhamento",
    descricao: "Retornos com registro da evolução e orientações na área do paciente.",
  },
];

export default function PaginaInicial() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-nevoa">
        <div className="container-lume grid items-center gap-8 py-10 md:grid-cols-2 md:py-16 lg:py-24">
          <div>
            <p className="sobretitulo mb-4">Tratamento de feridas e pé diabético</p>
            <h1 className="text-[2.1rem] leading-tight md:text-5xl lg:text-6xl">
              Cuidado especializado para a sua pele voltar a cicatrizar
            </h1>
            <p className="mt-5 max-w-xl text-lg text-grafite-suave">
              Enfermagem especializada, avaliação completa e acompanhamento próximo em duas
              unidades.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/agendar" className="btn-primario px-8 text-lg">
                Agendar consulta
              </Link>
              <Link href="/pe-diabetico" className="btn-secundario">
                Conheça o cuidado do pé diabético
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem]">
            <ImagemDirecionada
              alt=""
              prioridade
              sizes="(min-width: 768px) 50vw, 100vw"
              celular={{ src: "/imagens/hero-celular.jpg", width: 900, height: 1000 }}
              desktop={{ src: "/imagens/hero-desktop.jpg", width: 1600, height: 1100 }}
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* ATALHOS POR PÚBLICO */}
      <section aria-labelledby="titulo-atalhos" className="container-lume -mt-2 py-10 md:py-14">
        <h2 id="titulo-atalhos" className="sr-only">
          Acesso rápido
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {atalhos.map((a) => (
            <li key={a.href}>
              <CardLink {...a} rotuloLink="Acessar" />
            </li>
          ))}
        </ul>
      </section>

      {/* CUIDADOS (carrossel no celular) */}
      <section aria-labelledby="titulo-cuidados" className="py-10 md:py-16">
        <div className="container-lume">
          <p className="sobretitulo mb-2">O que tratamos</p>
          <h2 id="titulo-cuidados" className="mb-8 text-3xl md:text-4xl">
            Cuidados para cada tipo de ferida
          </h2>
          <Carrossel rotulo="Tipos de cuidado">
            {cuidados.map((c) => (
              <li key={c.titulo} className="w-[80%] shrink-0 sm:w-[45%] lg:w-[31%]">
                <CardLink {...c} />
              </li>
            ))}
          </Carrossel>
        </div>
      </section>

      {/* PÉ DIABÉTICO EM DESTAQUE */}
      <section aria-labelledby="titulo-pe" className="bg-verde-profundo text-branco">
        <div className="container-lume grid items-center gap-8 py-12 md:grid-cols-2 md:py-20">
          <div className="order-2 md:order-1">
            <p className="sobretitulo mb-3 !text-rosa-claro">Pé diabético</p>
            <h2 id="titulo-pe" className="text-3xl !text-branco md:text-4xl">
              Quem tem diabetes precisa olhar os pés todos os dias
            </h2>
            <p className="mt-4 text-branco/85">
              O diabetes pode diminuir a sensibilidade e a circulação dos pés. Uma pequena bolha ou
              calo pode virar uma ferida sem que a pessoa perceba. A avaliação periódica ajuda a
              prevenir complicações.
            </p>
            <ul className="mt-6 grid gap-3">
              {[
                "Teste de sensibilidade com monofilamento",
                "Avaliação da circulação e dos pulsos",
                "Classificação do risco e plano de prevenção",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <Footprints className="mt-0.5 h-5 w-5 shrink-0 text-rosa-claro" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/pe-diabetico" className="btn-claro mt-8">
              Saiba mais sobre o pé diabético
            </Link>
          </div>
          <div className="order-1 overflow-hidden rounded-[2rem] md:order-2">
            <ImagemDirecionada
              alt=""
              sizes="(min-width: 768px) 50vw, 100vw"
              celular={{ src: "/imagens/pe-diabetico-celular.jpg", width: 900, height: 900 }}
              desktop={{ src: "/imagens/pe-diabetico-desktop.jpg", width: 1600, height: 900 }}
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section aria-labelledby="titulo-passos" className="container-lume py-12 md:py-20">
        <p className="sobretitulo mb-2">Como funciona</p>
        <h2 id="titulo-passos" className="mb-8 text-3xl md:text-4xl">
          Do agendamento ao acompanhamento
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {passos.map((p, i) => (
            <li key={p.titulo} className="card">
              <span
                aria-hidden="true"
                className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-rosa-claro/40 font-titulo font-semibold text-rosa-texto"
              >
                {i + 1}
              </span>
              <h3 className="text-lg">{p.titulo}</h3>
              <p className="mt-1 text-grafite-suave">{p.descricao}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* DIFERENCIAIS */}
      <section aria-labelledby="titulo-dif" className="bg-nevoa">
        <div className="container-lume grid gap-4 py-12 md:grid-cols-3 md:py-16">
          <h2 id="titulo-dif" className="sr-only">
            Por que a Lume
          </h2>
          {[
            {
              icone: <HeartHandshake className="h-6 w-6" aria-hidden="true" />,
              titulo: "Atendimento acolhedor",
              texto: "Tempo para ouvir você e a sua família.",
            },
            {
              icone: <Activity className="h-6 w-6" aria-hidden="true" />,
              titulo: "Evolução registrada",
              texto: "Medidas e fotos da ferida em cada consulta.",
            },
            {
              icone: <ShieldCheck className="h-6 w-6" aria-hidden="true" />,
              titulo: "Seus dados protegidos",
              texto: "Prontuário eletrônico seguindo a LGPD.",
            },
          ].map((d) => (
            <div key={d.titulo} className="flex gap-4">
              <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-verde">
                {d.icone}
              </div>
              <div>
                <h3 className="text-lg">{d.titulo}</h3>
                <p className="text-grafite-suave">{d.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UNIDADES */}
      <section aria-labelledby="titulo-unidades" className="container-lume py-12 md:py-20">
        <p className="sobretitulo mb-2">Onde estamos</p>
        <h2 id="titulo-unidades" className="mb-8 text-3xl md:text-4xl">
          Duas unidades para atender você
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {unidades.map((u) => (
            <li key={u.slug} className="card overflow-hidden p-0">
              <Image
                src={`/imagens/${u.slug}.jpg`}
                alt=""
                width={1200}
                height={800}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[3/2] h-auto w-full object-cover"
              />
              <div className="p-5">
                <h3 className="text-xl">{u.nome}</h3>
                <p className="mt-1 flex gap-2 text-grafite-suave">
                  <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  {u.endereco}, {u.bairro}
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Link href={`/unidades/${u.slug}`} className="btn-secundario">
                    Ver horários e mapa
                    <span className="sr-only"> da {u.nome}</span>
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
