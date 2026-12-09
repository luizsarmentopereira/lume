import { TituloArea } from "@/components/area/TituloArea";
import { dataBR } from "@/lib/formatos";
import { minhaFicha } from "../dados";

export default async function OrientacoesPaciente() {
  const { supabase, ficha } = await minhaFicha();
  const { data: lista } = ficha
    ? await supabase.from("orientacoes").select("*").order("publicado_em", { ascending: false })
    : { data: [] };

  return (
    <>
      <TituloArea
        titulo="Orientações de cuidado"
        descricao="O que a equipe orientou em cada consulta. Em caso de piora, entre em contato."
      />
      {!lista?.length ? (
        <p className="card text-grafite-suave">As orientações aparecem aqui depois da sua consulta.</p>
      ) : (
        <ol className="grid gap-4">
          {lista.map((o, i) => (
            <li key={o.id} className="card md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg">
                  Consulta de {dataBR(o.publicado_em)}
                  {i === 0 && <span className="selo ml-2 bg-verde text-branco align-middle">Mais recente</span>}
                </h2>
                <p className="text-sm text-grafite-suave">Por {o.autor_nome}</p>
              </div>
              <p className="mt-3 whitespace-pre-line">{o.texto}</p>
              {o.retorno_em && (
                <p className="mt-4 rounded-xl bg-nevoa p-3 font-semibold text-verde">Retorno previsto: {dataBR(o.retorno_em)}</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
