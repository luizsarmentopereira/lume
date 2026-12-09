import { areaFerida, braden, BRADEN, imc, push, riscoIWGDF, type DadosAtendimento } from "@/lib/sae";

const DIABETES: Record<string, string> = { nao: "Não", tipo1: "Tipo 1", tipo2: "Tipo 2", outro: "Outro / não sabe" };

const LADO: Record<string, string> = {
  sensivel: "Sensível",
  insensivel: "Insensível",
  presente: "Presente",
  ausente: "Ausente",
  presentes: "Presentes",
  diminuidos: "Diminuídos",
  ausentes: "Ausentes",
};

function Item({ r, v }: { r: string; v?: string | number | null }) {
  if (v === undefined || v === null || v === "") return null;
  return (
    <div className="grid gap-0.5 py-1 text-sm sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-2 print:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="font-semibold">{r}</dt>
      <dd className="whitespace-pre-line text-grafite-suave [overflow-wrap:anywhere]">{v}</dd>
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="card mb-4 print:border-0 print:p-0">
      <h2 className="mb-3 text-xl">{titulo}</h2>
      {children}
    </section>
  );
}

/** Leitura do atendimento assinado (também usada na impressão). */
export function VisualizacaoAtendimento({
  dados: d,
  evolucao,
  orientacoes,
  retorno,
}: {
  dados: DadosAtendimento;
  evolucao: string | null;
  orientacoes: string | null;
  retorno: string | null;
}) {
  const a = d.avaliacao;
  const s = a.sinais;
  const i = imc(s.peso, s.altura);
  const b = braden(a.braden);
  const w = riscoIWGDF(a.pe);
  return (
    <>
      <Secao titulo="1. Avaliação">
        <dl>
          <Item r="Queixa" v={a.queixa} />
          <Item r="História" v={a.historia} />
          <Item r="Diabetes" v={DIABETES[a.diabetes] ?? a.diabetes} />
          <Item r="Glicemia capilar" v={a.glicemiaCapilar && `${a.glicemiaCapilar} mg/dL`} />
          <Item r="HbA1c" v={a.hba1c && `${a.hba1c}%`} />
          <Item r="Comorbidades" v={a.comorbidades.join(", ")} />
          <Item r="Medicamentos" v={a.medicamentos} />
          <Item r="Alergias" v={a.alergias} />
          <Item r="Tabagismo" v={a.tabagismo} />
          <Item
            r="Sinais vitais"
            v={[
              s.pas && s.pad && `PA ${s.pas}/${s.pad} mmHg`,
              s.fc && `FC ${s.fc} bpm`,
              s.fr && `FR ${s.fr} irpm`,
              s.temperatura && `T ${s.temperatura} °C`,
              s.spo2 && `SpO₂ ${s.spo2}%`,
              s.dor && `Dor ${s.dor}/10`,
            ]
              .filter(Boolean)
              .join(" · ")}
          />
          <Item r="IMC" v={i && `${i.valor} (${i.faixa}) – ${s.peso} kg, ${s.altura} m`} />
          <Item r="Braden" v={b && `${b.total} pontos – ${b.risco}`} />
          {b && (
            <Item
              r="Braden (itens)"
              v={(Object.keys(BRADEN) as (keyof typeof BRADEN)[]).map((k) => `${BRADEN[k].titulo}: ${a.braden[k]}`).join(" · ")}
            />
          )}
        </dl>

        {a.pe.avaliado && (
          <>
            <h3 className="mt-4 mb-2 text-lg">Pé diabético</h3>
            <dl>
              {(["monofilamento", "vibracao", "pulsos", "itb"] as const)
                .filter((k) => a.pe[k].direito || a.pe[k].esquerdo)
                .map((k) => (
                <Item
                  key={k}
                  r={{ monofilamento: "Monofilamento", vibracao: "Diapasão", pulsos: "Pulsos", itb: "ITB" }[k]}
                  v={`D: ${LADO[a.pe[k].direito] ?? (a.pe[k].direito || "—")} · E: ${LADO[a.pe[k].esquerdo] ?? (a.pe[k].esquerdo || "—")}`}
                />
              ))}
              <Item
                r="Histórico"
                v={[
                  a.pe.deformidade && "deformidade",
                  a.pe.ulceraPrevia && "úlcera prévia",
                  a.pe.amputacaoPrevia && "amputação prévia",
                  a.pe.drcTerminal && "DRC em diálise",
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
              <Item r="Pele e unhas" v={a.pe.pele} />
              <Item r="Calçados" v={a.pe.calcado} />
              <Item r="Risco IWGDF" v={w && `Categoria ${w.categoria} – ${w.risco} (rastrear ${w.retorno})`} />
            </dl>
          </>
        )}

        {a.feridas.map((f) => (
          <div key={f.id} className="mt-4 rounded-xl border border-linha p-3 print:break-inside-avoid">
            <h3 className="mb-1 text-lg">{f.identificacao}</h3>
            <dl>
              <Item r="Localização" v={f.localizacao} />
              <Item r="Etiologia" v={f.etiologia} />
              <Item r="Tempo" v={f.tempoEvolucao} />
              <Item
                r="Medidas"
                v={[f.comprimento && `C ${f.comprimento} cm`, f.largura && `L ${f.largura} cm`, f.profundidade && `P ${f.profundidade} cm`]
                  .filter(Boolean)
                  .join(" × ")}
              />
              <Item r="Área" v={areaFerida(f) !== null ? `${areaFerida(f)} cm²` : null} />
              <Item
                r="Leito"
                v={[
                  f.tecidoGranulacao && `granulação ${f.tecidoGranulacao}%`,
                  f.tecidoEsfacelo && `esfacelo ${f.tecidoEsfacelo}%`,
                  f.tecidoNecrose && `necrose ${f.tecidoNecrose}%`,
                  f.tecidoEpitelizacao && `epitelização ${f.tecidoEpitelizacao}%`,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
              <Item r="Exsudato" v={[f.exsudatoQuantidade && `quantidade ${f.exsudatoQuantidade}/3`, f.exsudatoTipo].filter(Boolean).join(", ")} />
              <Item r="Bordas" v={f.bordas} />
              <Item r="Perilesional" v={f.perilesional} />
              <Item r="Odor" v={f.odor} />
              <Item r="Sinais de infecção" v={f.sinaisInfeccao.join(", ")} />
              <Item r="PUSH" v={push(f) !== null ? `${push(f)}/17` : null} />
              <Item r="Wagner" v={f.wagner} />
              <Item r="Texas" v={f.texasGrau && `${f.texasGrau}${f.texasEstagio}`} />
              <Item r="Observações" v={f.observacoes} />
            </dl>
          </div>
        ))}
      </Secao>

      <Secao titulo="2. Diagnósticos de enfermagem">
        {d.diagnosticos.length ? (
          <ul className="grid gap-2 text-sm">
            {d.diagnosticos.map((dg) => (
              <li key={dg.codigo}>
                <strong>
                  {dg.codigo.startsWith("livre") ? "" : `${dg.codigo} – `}
                  {dg.titulo}
                </strong>{" "}
                ({dg.tipo === "real" ? "real" : dg.tipo === "risco" ? "risco" : "promoção da saúde"})
                {dg.relacionadoA && <> · {dg.tipo === "risco" ? "fatores de risco" : "relacionado a"}: {dg.relacionadoA}</>}
                {dg.evidenciadoPor && <> · evidenciado por: {dg.evidenciadoPor}</>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-grafite-suave">Não registrados.</p>
        )}
      </Secao>

      <Secao titulo="3. Planejamento">
        <ul className="grid gap-2 text-sm">
          {d.planejamento.resultados.map((r) => (
            <li key={r.codigo}>
              <strong>
                {r.codigo} – {r.titulo}
              </strong>
              : atual {r.atual}, meta {r.meta}
              {r.prazo && ` em ${r.prazo}`}
            </li>
          ))}
        </ul>
        <dl className="mt-2">
          <Item r="Metas" v={d.planejamento.metas} />
        </dl>
      </Secao>

      <Secao titulo="4. Implementação">
        <ul className="grid gap-1 text-sm">
          {d.implementacao.intervencoes.map((x) => (
            <li key={x.codigo}>
              {x.realizada ? "✔" : "✘"} {x.codigo} – {x.titulo}
              {x.observacao && ` · ${x.observacao}`}
            </li>
          ))}
        </ul>
        <dl className="mt-2">
          <Item r="Limpeza" v={d.implementacao.curativo.limpeza} />
          <Item r="Desbridamento" v={d.implementacao.curativo.desbridamento} />
          <Item r="Cobertura primária" v={d.implementacao.curativo.coberturaPrimaria} />
          <Item r="Cobertura secundária" v={d.implementacao.curativo.coberturaSecundaria} />
          <Item r="Fixação" v={d.implementacao.curativo.fixacao} />
          <Item r="Troca" v={d.implementacao.curativo.frequenciaTroca} />
          <Item r="Materiais" v={d.implementacao.curativo.materiais} />
        </dl>
      </Secao>

      <Secao titulo="5. Evolução">
        <p className="text-sm whitespace-pre-line">{evolucao || "—"}</p>
        {orientacoes && (
          <>
            <h3 className="mt-4 mb-1 text-lg">Orientações ao paciente</h3>
            <p className="text-sm whitespace-pre-line">{orientacoes}</p>
          </>
        )}
        {retorno && <p className="mt-3 text-sm font-semibold">Retorno: {retorno}</p>}
      </Secao>
    </>
  );
}
