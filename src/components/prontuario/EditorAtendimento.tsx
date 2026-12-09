"use client";

import { Check, ChevronLeft, ChevronRight, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useTransition } from "react";
import { assinarAtendimento, salvarAtendimento, type CabecalhoAtendimento } from "@/app/prontuario/acoes";
import {
  areaFerida,
  braden,
  BRADEN,
  COMORBIDADES,
  ESCALA_NOC,
  ETIOLOGIAS,
  EXSUDATO_QTD,
  EXSUDATO_TIPO,
  imc,
  NANDA,
  NIC,
  NOC,
  novaFerida,
  push,
  riscoIWGDF,
  SINAIS_INFECCAO,
  TECIDO_PUSH,
  TEXAS_ESTAGIO,
  TEXAS_GRAU,
  WAGNER,
  type DadosAtendimento,
  type Ferida,
  type Lado,
} from "@/lib/sae";

const ETAPAS = ["Avaliação", "Diagnósticos", "Planejamento", "Implementação", "Evolução"];

type Cabecalho = Omit<CabecalhoAtendimento, "dados" | "id">;

export function EditorAtendimento({
  id,
  cabecalhoInicial,
  dadosIniciais,
  unidades,
}: {
  id: string;
  cabecalhoInicial: Cabecalho;
  dadosIniciais: DadosAtendimento;
  unidades: { valor: string; rotulo: string }[];
}) {
  const [etapa, setEtapa] = useState(0);
  const [cab, setCab] = useState<Cabecalho>(cabecalhoInicial);
  const [dados, setDados] = useState<DadosAtendimento>(dadosIniciais);
  const [alterado, setAlterado] = useState(false);
  const [status, setStatus] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, iniciar] = useTransition();
  const router = useRouter();
  const topoRef = useRef<HTMLDivElement>(null);

  /** Atualiza os dados clínicos com uma função que recebe uma cópia. */
  const mudar = useCallback((fn: (d: DadosAtendimento) => void) => {
    setDados((atual) => {
      const copia = structuredClone(atual);
      fn(copia);
      return copia;
    });
    setAlterado(true);
  }, []);

  const mudarCab = (parcial: Partial<Cabecalho>) => {
    setCab((c) => ({ ...c, ...parcial }));
    setAlterado(true);
  };

  const salvar = useCallback(
    (silencioso = false) =>
      new Promise<boolean>((resolve) => {
        iniciar(async () => {
          const r = await salvarAtendimento({ id, ...cab, dados });
          if (r.ok) {
            setAlterado(false);
            setStatus({
              tipo: "ok",
              texto: `Rascunho salvo às ${new Date(r.salvoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`,
            });
          } else if (!silencioso || r.erro) {
            setStatus({ tipo: "erro", texto: r.erro });
          }
          resolve(r.ok);
        });
      }),
    [id, cab, dados],
  );

  // Salvamento automático 15 segundos depois da última alteração
  useEffect(() => {
    if (!alterado) return;
    const t = setTimeout(() => salvar(true), 15000);
    return () => clearTimeout(t);
  }, [alterado, salvar]);

  // Aviso ao sair com alterações não salvas
  useEffect(() => {
    if (!alterado) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [alterado]);

  const irPara = (i: number) => {
    setEtapa(i);
    topoRef.current?.scrollIntoView({ block: "start" });
    topoRef.current?.focus();
  };

  const assinar = () => {
    if (!cab.evolucao.trim()) {
      setStatus({ tipo: "erro", texto: "Preencha a evolução de enfermagem antes de assinar." });
      return;
    }
    if (
      !window.confirm(
        "Assinar o atendimento? Depois de assinado ele não pode ser alterado (correções só por adendo) e as orientações ficam visíveis para o paciente.",
      )
    )
      return;
    iniciar(async () => {
      const r = await assinarAtendimento({ id, ...cab, dados });
      if (r.ok) {
        setAlterado(false);
        router.refresh();
      } else setStatus({ tipo: "erro", texto: r.erro });
    });
  };

  return (
    <div>
      {/* Etapas (rolam no celular) */}
      <nav aria-label="Etapas do processo de enfermagem" className="nao-imprimir sticky top-0 z-10 -mx-4 mb-6 border-b border-linha bg-branco/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <ol className="carrossel flex gap-2 overflow-x-auto">
          {ETAPAS.map((nome, i) => (
            <li key={nome} className="shrink-0">
              <button
                type="button"
                onClick={() => irPara(i)}
                aria-current={etapa === i ? "step" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap ${
                  etapa === i ? "bg-verde text-branco" : i < etapa ? "bg-nevoa text-verde" : "text-grafite hover:bg-nevoa"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    etapa === i ? "bg-branco text-verde" : "bg-linha text-grafite"
                  }`}
                >
                  {i < etapa ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                {nome}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div ref={topoRef} tabIndex={-1} className="scroll-mt-24 focus:outline-none">
        <h2 className="mb-4 text-2xl">
          Etapa {etapa + 1} – {ETAPAS[etapa]}
        </h2>

        {etapa === 0 && <EtapaAvaliacao cab={cab} mudarCab={mudarCab} dados={dados} mudar={mudar} unidades={unidades} />}
        {etapa === 1 && <EtapaDiagnosticos dados={dados} mudar={mudar} />}
        {etapa === 2 && <EtapaPlanejamento dados={dados} mudar={mudar} />}
        {etapa === 3 && <EtapaImplementacao dados={dados} mudar={mudar} />}
        {etapa === 4 && <EtapaEvolucao cab={cab} mudarCab={mudarCab} dados={dados} />}
      </div>

      {/* Barra de ações */}
      <div className="nao-imprimir sticky bottom-0 -mx-4 mt-8 border-t border-linha bg-branco/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div aria-live="polite" className={`mb-2 text-sm ${status?.tipo === "erro" ? "text-alerta" : "text-grafite-suave"}`}>
          {status?.texto ?? (alterado ? "Alterações não salvas" : "")}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secundario min-w-11 px-3" disabled={etapa === 0} onClick={() => irPara(etapa - 1)}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Anterior</span>
          </button>
          <button type="button" className="btn-secundario" disabled={salvando} onClick={() => salvar()}>
            <Save className="h-5 w-5" aria-hidden="true" />
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          <span className="flex-1" />
          {etapa < ETAPAS.length - 1 ? (
            <button type="button" className="btn-primario" onClick={() => irPara(etapa + 1)}>
              Próxima
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn-primario" disabled={salvando} onClick={assinar}>
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              Assinar atendimento
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// =====================================================================
// Campos ligados ao estado
// =====================================================================
type Mudar = (fn: (d: DadosAtendimento) => void) => void;

function Texto({
  rotulo,
  valor,
  onChange,
  tipo = "text",
  className = "",
  sufixo,
  ...resto
}: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  tipo?: string;
  className?: string;
  sufixo?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}
      </label>
      <div className="relative">
        <input id={id} type={tipo} value={valor} onChange={(e) => onChange(e.target.value)} className={`campo ${sufixo ? "pr-14" : ""}`} {...resto} />
        {sufixo && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-grafite-suave">
            {sufixo}
          </span>
        )}
      </div>
    </div>
  );
}

function TextoLongo({ rotulo, valor, onChange, className = "", linhas = 3, ajuda }: { rotulo: string; valor: string; onChange: (v: string) => void; className?: string; linhas?: number; ajuda?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}
      </label>
      <textarea id={id} rows={linhas} value={valor} onChange={(e) => onChange(e.target.value)} className="campo py-3" aria-describedby={ajuda ? `${id}-a` : undefined} />
      {ajuda && (
        <p id={`${id}-a`} className="mt-1 text-sm text-grafite-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}

function Opcoes({
  rotulo,
  valor,
  onChange,
  opcoes,
  className = "",
}: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  opcoes: ({ valor: string; rotulo: string } | string)[];
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}
      </label>
      <select id={id} value={valor} onChange={(e) => onChange(e.target.value)} className="campo">
        <option value="">—</option>
        {opcoes.map((o) => {
          const op = typeof o === "string" ? { valor: o, rotulo: o } : o;
          return (
            <option key={op.valor} value={op.valor}>
              {op.rotulo}
            </option>
          );
        })}
      </select>
    </div>
  );
}

function Marcar({ rotulo, marcado, onChange }: { rotulo: string; marcado: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-xl border border-linha bg-white px-3">
      <input type="checkbox" checked={marcado} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-verde" />
      <span className="text-sm">{rotulo}</span>
    </label>
  );
}

function Bloco({ titulo, children, destaque }: { titulo: string; children: React.ReactNode; destaque?: React.ReactNode }) {
  return (
    <section className="card mb-4 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg">{titulo}</h3>
        {destaque}
      </div>
      {children}
    </section>
  );
}

function Resultado({ children, nivel = "neutro" }: { children: React.ReactNode; nivel?: "neutro" | "alerta" | "aviso" }) {
  const cores = { neutro: "bg-nevoa text-verde", alerta: "bg-alerta-fundo text-alerta", aviso: "bg-aviso-fundo text-aviso" };
  return (
    <output className={`selo px-3 py-1 text-sm ${cores[nivel]}`} aria-live="polite">
      {children}
    </output>
  );
}

// =====================================================================
// Etapa 1 – Avaliação
// =====================================================================
function EtapaAvaliacao({
  cab,
  mudarCab,
  dados,
  mudar,
  unidades,
}: {
  cab: Cabecalho;
  mudarCab: (p: Partial<Cabecalho>) => void;
  dados: DadosAtendimento;
  mudar: Mudar;
  unidades: { valor: string; rotulo: string }[];
}) {
  const a = dados.avaliacao;
  const s = a.sinais;
  const indice = imc(s.peso, s.altura);
  const b = braden(a.braden);
  const iwgdf = riscoIWGDF(a.pe);
  const sinal = (k: keyof typeof s) => (v: string) => mudar((d) => void (d.avaliacao.sinais[k] = v));
  const ladoPe = (campo: "monofilamento" | "vibracao" | "pulsos" | "itb", l: keyof Lado) => (v: string) =>
    mudar((d) => void (d.avaliacao.pe[campo][l] = v));

  return (
    <>
      <Bloco titulo="Dados do atendimento">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Texto rotulo="Data e hora" tipo="datetime-local" valor={cab.data_atendimento} onChange={(v) => mudarCab({ data_atendimento: v })} />
          <Opcoes
            rotulo="Modalidade"
            valor={cab.modalidade}
            onChange={(v) => mudarCab({ modalidade: (v || "presencial") as Cabecalho["modalidade"] })}
            opcoes={[
              { valor: "presencial", rotulo: "Presencial" },
              { valor: "domiciliar", rotulo: "Domiciliar" },
              { valor: "teleenfermagem", rotulo: "Teleenfermagem" },
            ]}
          />
          <Opcoes rotulo="Unidade" valor={cab.unidade_slug ?? ""} onChange={(v) => mudarCab({ unidade_slug: (v || null) as Cabecalho["unidade_slug"] })} opcoes={unidades} />
        </div>
        {cab.modalidade === "teleenfermagem" && (
          <p className="mt-4 rounded-xl bg-nevoa p-3 text-sm text-verde">
            Teleenfermagem: registre na evolução o meio utilizado e o consentimento do paciente para o atendimento remoto.
          </p>
        )}
      </Bloco>

      <Bloco titulo="Histórico e queixa">
        <div className="grid gap-4 md:grid-cols-2">
          <TextoLongo className="md:col-span-2" rotulo="Queixa principal" valor={a.queixa} onChange={(v) => mudar((d) => void (d.avaliacao.queixa = v))} />
          <TextoLongo className="md:col-span-2" rotulo="História da ferida e tratamentos anteriores" valor={a.historia} onChange={(v) => mudar((d) => void (d.avaliacao.historia = v))} />
          <Opcoes
            rotulo="Diabetes"
            valor={a.diabetes}
            onChange={(v) => mudar((d) => void (d.avaliacao.diabetes = v))}
            opcoes={[
              { valor: "nao", rotulo: "Não" },
              { valor: "tipo1", rotulo: "Tipo 1" },
              { valor: "tipo2", rotulo: "Tipo 2" },
              { valor: "outro", rotulo: "Outro / não sabe" },
            ]}
          />
          <Opcoes
            rotulo="Tabagismo"
            valor={a.tabagismo}
            onChange={(v) => mudar((d) => void (d.avaliacao.tabagismo = v))}
            opcoes={["Nunca fumou", "Ex-fumante", "Fumante"]}
          />
          <Texto rotulo="Glicemia capilar" sufixo="mg/dL" inputMode="decimal" valor={a.glicemiaCapilar} onChange={(v) => mudar((d) => void (d.avaliacao.glicemiaCapilar = v))} />
          <Texto rotulo="Hemoglobina glicada (último exame)" sufixo="%" inputMode="decimal" valor={a.hba1c} onChange={(v) => mudar((d) => void (d.avaliacao.hba1c = v))} />
          <TextoLongo rotulo="Medicamentos em uso" valor={a.medicamentos} onChange={(v) => mudar((d) => void (d.avaliacao.medicamentos = v))} />
          <TextoLongo rotulo="Alergias" valor={a.alergias} onChange={(v) => mudar((d) => void (d.avaliacao.alergias = v))} />
        </div>
        <fieldset className="mt-4">
          <legend className="rotulo">Comorbidades</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {COMORBIDADES.map((c) => (
              <Marcar
                key={c}
                rotulo={c}
                marcado={a.comorbidades.includes(c)}
                onChange={(m) =>
                  mudar((d) => {
                    d.avaliacao.comorbidades = m ? [...d.avaliacao.comorbidades, c] : d.avaliacao.comorbidades.filter((x) => x !== c);
                  })
                }
              />
            ))}
          </div>
        </fieldset>
      </Bloco>

      <Bloco titulo="Sinais vitais e medidas" destaque={indice && <Resultado>IMC {indice.valor} · {indice.faixa}</Resultado>}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Texto rotulo="PA sistólica" sufixo="mmHg" inputMode="numeric" valor={s.pas} onChange={sinal("pas")} />
          <Texto rotulo="PA diastólica" sufixo="mmHg" inputMode="numeric" valor={s.pad} onChange={sinal("pad")} />
          <Texto rotulo="Freq. cardíaca" sufixo="bpm" inputMode="numeric" valor={s.fc} onChange={sinal("fc")} />
          <Texto rotulo="Freq. respiratória" sufixo="irpm" inputMode="numeric" valor={s.fr} onChange={sinal("fr")} />
          <Texto rotulo="Temperatura" sufixo="°C" inputMode="decimal" valor={s.temperatura} onChange={sinal("temperatura")} />
          <Texto rotulo="SpO₂" sufixo="%" inputMode="numeric" valor={s.spo2} onChange={sinal("spo2")} />
          <Texto rotulo="Peso" sufixo="kg" inputMode="decimal" valor={s.peso} onChange={sinal("peso")} />
          <Texto rotulo="Altura" sufixo="m" inputMode="decimal" valor={s.altura} onChange={sinal("altura")} placeholder="1,70" />
          <Opcoes
            className="col-span-2 sm:col-span-1"
            rotulo="Dor (EVA 0–10)"
            valor={s.dor}
            onChange={sinal("dor")}
            opcoes={Array.from({ length: 11 }, (_, i) => String(i))}
          />
        </div>
      </Bloco>

      <Bloco
        titulo="Avaliação do pé diabético"
        destaque={
          iwgdf && (
            <Resultado nivel={iwgdf.categoria >= 3 ? "alerta" : iwgdf.categoria >= 2 ? "aviso" : "neutro"}>
              IWGDF {iwgdf.categoria} · risco {iwgdf.risco.toLowerCase()} · rastrear {iwgdf.retorno}
            </Resultado>
          )
        }
      >
        <Marcar rotulo="Realizar avaliação dos pés neste atendimento" marcado={a.pe.avaliado} onChange={(v) => mudar((d) => void (d.avaliacao.pe.avaliado = v))} />
        {a.pe.avaliado && (
          <div className="mt-4 grid gap-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <caption className="sr-only">Avaliação por pé</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-1/3 pb-2">Teste</th>
                    <th scope="col" className="pb-2">Pé direito</th>
                    <th scope="col" className="pb-2">Pé esquerdo</th>
                  </tr>
                </thead>
                <tbody className="align-top">
                  {(
                    [
                      ["monofilamento", "Monofilamento 10 g", ["sensivel|Sensível", "insensivel|Insensível"]],
                      ["vibracao", "Diapasão 128 Hz", ["presente|Presente", "ausente|Ausente"]],
                      ["pulsos", "Pulsos pedioso e tibial posterior", ["presentes|Presentes", "diminuidos|Diminuídos", "ausentes|Ausentes"]],
                    ] as const
                  ).map(([campo, nome, ops]) => (
                    <tr key={campo}>
                      <th scope="row" className="py-1 pr-3 font-semibold">
                        {nome}
                      </th>
                      {(["direito", "esquerdo"] as const).map((l) => (
                        <td key={l} className="py-1 pr-2">
                          <select
                            aria-label={`${nome} – pé ${l}`}
                            value={a.pe[campo][l]}
                            onChange={(e) => ladoPe(campo, l)(e.target.value)}
                            className="campo"
                          >
                            <option value="">—</option>
                            {ops.map((o) => {
                              const [v, r] = o.split("|");
                              return (
                                <option key={v} value={v}>
                                  {r}
                                </option>
                              );
                            })}
                          </select>
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row" className="py-1 pr-3 font-semibold">
                      Índice tornozelo-braço
                    </th>
                    {(["direito", "esquerdo"] as const).map((l) => (
                      <td key={l} className="py-1 pr-2">
                        <input
                          aria-label={`ITB – pé ${l}`}
                          inputMode="decimal"
                          placeholder="0,90"
                          value={a.pe.itb[l]}
                          onChange={(e) => ladoPe("itb", l)(e.target.value)}
                          className="campo"
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <Marcar rotulo="Deformidade nos pés" marcado={a.pe.deformidade} onChange={(v) => mudar((d) => void (d.avaliacao.pe.deformidade = v))} />
              <Marcar rotulo="Úlcera prévia" marcado={a.pe.ulceraPrevia} onChange={(v) => mudar((d) => void (d.avaliacao.pe.ulceraPrevia = v))} />
              <Marcar rotulo="Amputação prévia" marcado={a.pe.amputacaoPrevia} onChange={(v) => mudar((d) => void (d.avaliacao.pe.amputacaoPrevia = v))} />
              <Marcar rotulo="Doença renal em diálise" marcado={a.pe.drcTerminal} onChange={(v) => mudar((d) => void (d.avaliacao.pe.drcTerminal = v))} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <TextoLongo rotulo="Pele e unhas" valor={a.pe.pele} onChange={(v) => mudar((d) => void (d.avaliacao.pe.pele = v))} />
              <TextoLongo rotulo="Calçados e meias" valor={a.pe.calcado} onChange={(v) => mudar((d) => void (d.avaliacao.pe.calcado = v))} />
            </div>
          </div>
        )}
      </Bloco>

      <Bloco titulo="Feridas">
        {a.feridas.length === 0 && <p className="mb-4 text-grafite-suave">Nenhuma ferida registrada neste atendimento.</p>}
        <div className="grid gap-4">
          {a.feridas.map((f, i) => (
            <CartaoFerida
              key={f.id}
              f={f}
              mudarFerida={(fn) => mudar((d) => fn(d.avaliacao.feridas[i]))}
              remover={() => {
                if (window.confirm(`Remover ${f.identificacao} deste atendimento?`))
                  mudar((d) => void d.avaliacao.feridas.splice(i, 1));
              }}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn-secundario mt-4 w-full border-dashed"
          onClick={() => mudar((d) => void d.avaliacao.feridas.push(novaFerida(d.avaliacao.feridas.length + 1)))}
        >
          <Plus className="h-5 w-5" aria-hidden="true" /> Adicionar ferida
        </button>
      </Bloco>

      <Bloco titulo="Escala de Braden (risco de lesão por pressão)" destaque={b && <Resultado nivel={b.total <= 12 ? "alerta" : b.total <= 14 ? "aviso" : "neutro"}>{b.total} pontos · {b.risco}</Resultado>}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.entries(BRADEN) as [keyof typeof BRADEN, (typeof BRADEN)[keyof typeof BRADEN]][]).map(([k, item]) => (
            <Opcoes
              key={k}
              rotulo={item.titulo}
              valor={a.braden[k]}
              onChange={(v) => mudar((d) => void (d.avaliacao.braden[k] = v))}
              opcoes={item.opcoes.map((o) => ({ valor: o[0], rotulo: o }))}
            />
          ))}
        </div>
      </Bloco>
    </>
  );
}

function CartaoFerida({ f, mudarFerida, remover }: { f: Ferida; mudarFerida: (fn: (f: Ferida) => void) => void; remover: () => void }) {
  const area = areaFerida(f);
  const p = push(f);
  const campo = (k: keyof Ferida) => (v: string) => mudarFerida((x) => void ((x[k] as string) = v));
  const ehPe = f.etiologia.startsWith("Pé diabético");
  const somaTecidos = ["tecidoGranulacao", "tecidoEsfacelo", "tecidoNecrose", "tecidoEpitelizacao"].reduce(
    (s, k) => s + (parseFloat(f[k as keyof Ferida] as string) || 0),
    0,
  );

  return (
    <fieldset className="rounded-2xl border border-linha bg-branco p-4">
      <legend className="sr-only">Ferida {f.identificacao}</legend>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Texto className="min-w-40 flex-1" rotulo="Identificação" valor={f.identificacao} onChange={campo("identificacao")} placeholder="F1 – calcâneo D" />
        <div className="flex flex-wrap items-center gap-2 self-end">
          {area !== null && <Resultado>Área {area} cm²</Resultado>}
          {p !== null && <Resultado>PUSH {p}/17</Resultado>}
          <button type="button" onClick={remover} className="btn-perigo min-w-11 px-3">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Remover ferida {f.identificacao}</span>
          </button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Texto rotulo="Localização" valor={f.localizacao} onChange={campo("localizacao")} />
        <Opcoes rotulo="Etiologia" valor={f.etiologia} onChange={campo("etiologia")} opcoes={ETIOLOGIAS} />
        <Texto rotulo="Tempo de evolução" valor={f.tempoEvolucao} onChange={campo("tempoEvolucao")} placeholder="Ex.: 3 meses" />
        <Opcoes rotulo="Odor" valor={f.odor} onChange={campo("odor")} opcoes={["Ausente", "Leve", "Moderado", "Fétido"]} />
        <Texto rotulo="Comprimento" sufixo="cm" inputMode="decimal" valor={f.comprimento} onChange={campo("comprimento")} />
        <Texto rotulo="Largura" sufixo="cm" inputMode="decimal" valor={f.largura} onChange={campo("largura")} />
        <Texto rotulo="Profundidade" sufixo="cm" inputMode="decimal" valor={f.profundidade} onChange={campo("profundidade")} />
        <Opcoes rotulo="Tipo de tecido (PUSH)" valor={f.tipoTecidoPush} onChange={campo("tipoTecidoPush")} opcoes={TECIDO_PUSH} />
      </div>
      <fieldset className="mt-3">
        <legend className="rotulo">
          Leito da ferida (%){" "}
          {somaTecidos > 0 && (
            <span className={somaTecidos === 100 ? "text-verde" : "text-aviso"}>· soma {somaTecidos}%</span>
          )}
        </legend>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Texto rotulo="Granulação" sufixo="%" inputMode="numeric" valor={f.tecidoGranulacao} onChange={campo("tecidoGranulacao")} />
          <Texto rotulo="Esfacelo" sufixo="%" inputMode="numeric" valor={f.tecidoEsfacelo} onChange={campo("tecidoEsfacelo")} />
          <Texto rotulo="Necrose" sufixo="%" inputMode="numeric" valor={f.tecidoNecrose} onChange={campo("tecidoNecrose")} />
          <Texto rotulo="Epitelização" sufixo="%" inputMode="numeric" valor={f.tecidoEpitelizacao} onChange={campo("tecidoEpitelizacao")} />
        </div>
      </fieldset>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Opcoes rotulo="Exsudato – quantidade" valor={f.exsudatoQuantidade} onChange={campo("exsudatoQuantidade")} opcoes={EXSUDATO_QTD} />
        <Opcoes rotulo="Exsudato – tipo" valor={f.exsudatoTipo} onChange={campo("exsudatoTipo")} opcoes={EXSUDATO_TIPO} />
        <Opcoes rotulo="Bordas" valor={f.bordas} onChange={campo("bordas")} opcoes={["Regulares", "Irregulares", "Maceradas", "Descoladas", "Hiperqueratose", "Epibolia"]} />
        <Opcoes rotulo="Pele perilesional" valor={f.perilesional} onChange={campo("perilesional")} opcoes={["Íntegra", "Hiperemiada", "Macerada", "Ressecada", "Descamativa", "Dermatite", "Edemaciada"]} />
      </div>
      <fieldset className="mt-3">
        <legend className="rotulo">Sinais de infecção</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {SINAIS_INFECCAO.map((sinal) => (
            <Marcar
              key={sinal}
              rotulo={sinal}
              marcado={f.sinaisInfeccao.includes(sinal)}
              onChange={(m) =>
                mudarFerida((x) => {
                  x.sinaisInfeccao = m ? [...x.sinaisInfeccao, sinal] : x.sinaisInfeccao.filter((s) => s !== sinal);
                })
              }
            />
          ))}
        </div>
      </fieldset>
      {ehPe && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Opcoes rotulo="Classificação de Wagner" valor={f.wagner} onChange={campo("wagner")} opcoes={WAGNER} />
          <Opcoes rotulo="Universidade do Texas – grau" valor={f.texasGrau} onChange={campo("texasGrau")} opcoes={TEXAS_GRAU} />
          <Opcoes rotulo="Universidade do Texas – estágio" valor={f.texasEstagio} onChange={campo("texasEstagio")} opcoes={TEXAS_ESTAGIO} />
        </div>
      )}
      <TextoLongo className="mt-3" rotulo="Observações" linhas={2} valor={f.observacoes} onChange={campo("observacoes")} />
    </fieldset>
  );
}

// =====================================================================
// Etapa 2 – Diagnósticos
// =====================================================================
function EtapaDiagnosticos({ dados, mudar }: { dados: DadosAtendimento; mudar: Mudar }) {
  const [livre, setLivre] = useState("");
  const selecionados = new Set(dados.diagnosticos.map((d) => d.codigo));
  const ROTULO_TIPO = { real: "Real", risco: "Risco", promocao: "Promoção da saúde" };
  const COR_TIPO = { real: "bg-alerta-fundo text-alerta", risco: "bg-aviso-fundo text-aviso", promocao: "bg-nevoa text-verde" };

  return (
    <>
      <Bloco titulo="Sugestões frequentes (NANDA-I)">
        <div className="flex flex-wrap gap-2">
          {NANDA.map((n) => (
            <button
              key={n.codigo}
              type="button"
              aria-pressed={selecionados.has(n.codigo)}
              disabled={selecionados.has(n.codigo)}
              onClick={() => mudar((d) => void d.diagnosticos.push({ ...n, relacionadoA: "", evidenciadoPor: "" }))}
              className="min-h-11 rounded-full border border-linha bg-white px-4 text-left text-sm hover:bg-nevoa disabled:border-verde disabled:bg-nevoa disabled:text-verde"
            >
              <span className="font-semibold">{n.codigo}</span> {n.titulo}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
          <Texto className="flex-1" rotulo="Outro diagnóstico" valor={livre} onChange={setLivre} placeholder="Código e título" />
          <button
            type="button"
            className="btn-secundario"
            disabled={!livre.trim()}
            onClick={() => {
              const [codigo, ...resto] = livre.trim().split(" ");
              const temCodigo = /^\d{5}$/.test(codigo);
              mudar((d) =>
                void d.diagnosticos.push({
                  codigo: temCodigo ? codigo : `livre-${Date.now()}`,
                  titulo: temCodigo ? resto.join(" ") : livre.trim(),
                  tipo: "real",
                  relacionadoA: "",
                  evidenciadoPor: "",
                }),
              );
              setLivre("");
            }}
          >
            <Plus className="h-5 w-5" aria-hidden="true" /> Adicionar
          </button>
        </div>
      </Bloco>

      {dados.diagnosticos.length === 0 ? (
        <p className="card text-grafite-suave">Nenhum diagnóstico selecionado.</p>
      ) : (
        dados.diagnosticos.map((dg, i) => (
          <Bloco
            key={dg.codigo}
            titulo={`${dg.codigo.startsWith("livre") ? "" : dg.codigo + " – "}${dg.titulo}`}
            destaque={
              <div className="flex items-center gap-2">
                <span className={`selo ${COR_TIPO[dg.tipo]}`}>{ROTULO_TIPO[dg.tipo]}</span>
                <button type="button" className="btn-perigo min-w-11 px-3" onClick={() => mudar((d) => void d.diagnosticos.splice(i, 1))}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Remover diagnóstico {dg.titulo}</span>
                </button>
              </div>
            }
          >
            <div className="grid gap-3 md:grid-cols-[12rem_1fr_1fr]">
              <Opcoes
                rotulo="Tipo"
                valor={dg.tipo}
                onChange={(v) => mudar((d) => void (d.diagnosticos[i].tipo = (v || "real") as typeof dg.tipo))}
                opcoes={[
                  { valor: "real", rotulo: "Real" },
                  { valor: "risco", rotulo: "Risco" },
                  { valor: "promocao", rotulo: "Promoção da saúde" },
                ]}
              />
              <Texto
                rotulo={dg.tipo === "risco" ? "Fatores de risco" : "Relacionado a"}
                valor={dg.relacionadoA}
                onChange={(v) => mudar((d) => void (d.diagnosticos[i].relacionadoA = v))}
              />
              {dg.tipo !== "risco" && (
                <Texto rotulo="Evidenciado por" valor={dg.evidenciadoPor} onChange={(v) => mudar((d) => void (d.diagnosticos[i].evidenciadoPor = v))} />
              )}
            </div>
          </Bloco>
        ))
      )}
    </>
  );
}

// =====================================================================
// Etapa 3 – Planejamento
// =====================================================================
function EtapaPlanejamento({ dados, mudar }: { dados: DadosAtendimento; mudar: Mudar }) {
  const selecionados = new Set(dados.planejamento.resultados.map((r) => r.codigo));
  return (
    <>
      <Bloco titulo="Resultados esperados (NOC)">
        <div className="flex flex-wrap gap-2">
          {NOC.map((n) => (
            <button
              key={n.codigo}
              type="button"
              disabled={selecionados.has(n.codigo)}
              aria-pressed={selecionados.has(n.codigo)}
              onClick={() => mudar((d) => void d.planejamento.resultados.push({ ...n, atual: 2, meta: 4, prazo: "" }))}
              className="min-h-11 rounded-full border border-linha bg-white px-4 text-left text-sm hover:bg-nevoa disabled:border-verde disabled:bg-nevoa disabled:text-verde"
            >
              <span className="font-semibold">{n.codigo}</span> {n.titulo}
            </button>
          ))}
        </div>
      </Bloco>

      {dados.planejamento.resultados.map((r, i) => (
        <Bloco
          key={r.codigo}
          titulo={`${r.codigo} – ${r.titulo}`}
          destaque={
            <button type="button" className="btn-perigo min-w-11 px-3" onClick={() => mudar((d) => void d.planejamento.resultados.splice(i, 1))}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Remover resultado {r.titulo}</span>
            </button>
          }
        >
          <div className="grid gap-3 md:grid-cols-3">
            <Opcoes
              rotulo="Pontuação atual"
              valor={String(r.atual)}
              onChange={(v) => mudar((d) => void (d.planejamento.resultados[i].atual = Number(v) || 1))}
              opcoes={ESCALA_NOC.map((e) => ({ valor: e[0], rotulo: e }))}
            />
            <Opcoes
              rotulo="Meta"
              valor={String(r.meta)}
              onChange={(v) => mudar((d) => void (d.planejamento.resultados[i].meta = Number(v) || 1))}
              opcoes={ESCALA_NOC.map((e) => ({ valor: e[0], rotulo: e }))}
            />
            <Texto rotulo="Prazo" valor={r.prazo} onChange={(v) => mudar((d) => void (d.planejamento.resultados[i].prazo = v))} placeholder="Ex.: 30 dias" />
          </div>
        </Bloco>
      ))}

      <Bloco titulo="Metas e plano de cuidados">
        <TextoLongo rotulo="Descreva as metas combinadas com o paciente" linhas={4} valor={dados.planejamento.metas} onChange={(v) => mudar((d) => void (d.planejamento.metas = v))} />
      </Bloco>
    </>
  );
}

// =====================================================================
// Etapa 4 – Implementação
// =====================================================================
function EtapaImplementacao({ dados, mudar }: { dados: DadosAtendimento; mudar: Mudar }) {
  const c = dados.implementacao.curativo;
  const cur = (k: keyof typeof c) => (v: string) => mudar((d) => void (d.implementacao.curativo[k] = v));
  const selecionadas = new Set(dados.implementacao.intervencoes.map((x) => x.codigo));
  return (
    <>
      <Bloco titulo="Intervenções (NIC)">
        <div className="mb-4 flex flex-wrap gap-2">
          {NIC.map((n) => (
            <button
              key={n.codigo}
              type="button"
              disabled={selecionadas.has(n.codigo)}
              aria-pressed={selecionadas.has(n.codigo)}
              onClick={() => mudar((d) => void d.implementacao.intervencoes.push({ ...n, realizada: true, observacao: "" }))}
              className="min-h-11 rounded-full border border-linha bg-white px-4 text-left text-sm hover:bg-nevoa disabled:border-verde disabled:bg-nevoa disabled:text-verde"
            >
              <span className="font-semibold">{n.codigo}</span> {n.titulo}
            </button>
          ))}
        </div>
        <ul className="grid gap-3">
          {dados.implementacao.intervencoes.map((x, i) => (
            <li key={x.codigo} className="grid gap-3 rounded-2xl border border-linha p-3 md:grid-cols-[1fr_2fr_auto] md:items-end">
              <Marcar
                rotulo={`${x.codigo} – ${x.titulo} (realizada)`}
                marcado={x.realizada}
                onChange={(v) => mudar((d) => void (d.implementacao.intervencoes[i].realizada = v))}
              />
              <Texto rotulo="Observação" valor={x.observacao} onChange={(v) => mudar((d) => void (d.implementacao.intervencoes[i].observacao = v))} />
              <button type="button" className="btn-perigo min-w-11 px-3" onClick={() => mudar((d) => void d.implementacao.intervencoes.splice(i, 1))}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Remover intervenção {x.titulo}</span>
              </button>
            </li>
          ))}
        </ul>
      </Bloco>

      <Bloco titulo="Curativo realizado">
        <div className="grid gap-3 md:grid-cols-2">
          <Texto rotulo="Limpeza" valor={c.limpeza} onChange={cur("limpeza")} placeholder="Ex.: SF 0,9% em jato + PHMB" />
          <Opcoes
            rotulo="Desbridamento"
            valor={c.desbridamento}
            onChange={cur("desbridamento")}
            opcoes={["Não realizado", "Autolítico", "Enzimático", "Mecânico", "Instrumental conservador"]}
          />
          <Texto rotulo="Cobertura primária" valor={c.coberturaPrimaria} onChange={cur("coberturaPrimaria")} />
          <Texto rotulo="Cobertura secundária" valor={c.coberturaSecundaria} onChange={cur("coberturaSecundaria")} />
          <Texto rotulo="Fixação" valor={c.fixacao} onChange={cur("fixacao")} />
          <Texto rotulo="Frequência de troca" valor={c.frequenciaTroca} onChange={cur("frequenciaTroca")} placeholder="Ex.: a cada 72 h" />
          <TextoLongo className="md:col-span-2" rotulo="Materiais utilizados" valor={c.materiais} onChange={cur("materiais")} ajuda="Base para o controle de estoque e cobrança (expansão futura)." />
        </div>
      </Bloco>
    </>
  );
}

// =====================================================================
// Etapa 5 – Evolução
// =====================================================================
function EtapaEvolucao({ cab, mudarCab, dados }: { cab: Cabecalho; mudarCab: (p: Partial<Cabecalho>) => void; dados: DadosAtendimento }) {
  const feridas = dados.avaliacao.feridas.map((f) => ({ id: f.identificacao, area: areaFerida(f), push: push(f) }));
  return (
    <>
      {feridas.length > 0 && (
        <Bloco titulo="Resumo das feridas">
          <ul className="flex flex-wrap gap-2">
            {feridas.map((f) => (
              <li key={f.id} className="selo bg-nevoa px-3 py-1 text-sm text-verde">
                {f.id}: {f.area ?? "—"} cm² · PUSH {f.push ?? "—"}
              </li>
            ))}
          </ul>
        </Bloco>
      )}
      <Bloco titulo="Evolução de enfermagem">
        <TextoLongo
          rotulo="Evolução (obrigatória para assinar)"
          linhas={8}
          valor={cab.evolucao}
          onChange={(v) => mudarCab({ evolucao: v })}
          ajuda="Descreva a resposta do paciente às intervenções, as mudanças na ferida e a conduta."
        />
      </Bloco>
      <Bloco titulo="Orientações para o paciente">
        <TextoLongo
          rotulo="Texto que o paciente verá na área do paciente"
          linhas={6}
          valor={cab.orientacoes_paciente}
          onChange={(v) => mudarCab({ orientacoes_paciente: v })}
          ajuda="Use linguagem simples. Fica visível ao paciente depois da assinatura."
        />
        <Texto className="mt-3 md:w-64" rotulo="Data do retorno" tipo="date" valor={cab.retorno_em ?? ""} onChange={(v) => mudarCab({ retorno_em: v || null })} />
      </Bloco>
      <p className="rounded-xl bg-aviso-fundo p-4 text-sm text-aviso">
        Ao assinar, o sistema grava seu nome, registro profissional, data, hora e um código de verificação (hash). O
        atendimento fica travado: correções só por adendo.
      </p>
    </>
  );
}
