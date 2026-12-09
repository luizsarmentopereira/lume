import { AreaTexto, Campo, Selecao } from "@/components/ui/Formulario";
import { unidades } from "@/lib/config";

export type ValoresFicha = Partial<Record<string, string | null>>;

/** Campos de cadastro do paciente, usados no pré-cadastro e pela equipe. */
export function CamposFicha({ v = {} }: { v?: ValoresFicha }) {
  const d = (k: string) => v[k] ?? undefined;
  return (
    <>
      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-3 font-titulo text-lg font-medium text-verde">Dados pessoais</legend>
        <Campo className="md:col-span-2" rotulo="Nome completo" name="nome" autoComplete="name" required defaultValue={d("nome")} />
        <Campo rotulo="Nome social (opcional)" name="nome_social" defaultValue={d("nome_social")} />
        <Campo rotulo="Data de nascimento" name="data_nascimento" type="date" defaultValue={d("data_nascimento")} />
        <Campo rotulo="CPF" name="cpf" inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" defaultValue={d("cpf")} />
        <Selecao
          rotulo="Sexo"
          name="sexo"
          defaultValue={d("sexo") ?? ""}
          opcoes={[
            { valor: "feminino", rotulo: "Feminino" },
            { valor: "masculino", rotulo: "Masculino" },
            { valor: "outro", rotulo: "Outro / prefiro não informar" },
          ]}
        />
        <Campo rotulo="Celular com DDD" name="telefone" type="tel" inputMode="tel" autoComplete="tel" required defaultValue={d("telefone")} />
        <Campo rotulo="Convênio (se tiver)" name="convenio" defaultValue={d("convenio")} />
        <Campo className="md:col-span-2" rotulo="Endereço" name="endereco" autoComplete="street-address" defaultValue={d("endereco")} />
        <Campo rotulo="Contato de emergência" name="contato_emergencia" placeholder="Nome e telefone" defaultValue={d("contato_emergencia")} />
        <Selecao
          rotulo="Unidade de preferência"
          name="unidade_preferida"
          defaultValue={d("unidade_preferida") ?? ""}
          opcoes={unidades.map((u) => ({ valor: u.slug, rotulo: u.nome }))}
        />
      </fieldset>

      <fieldset className="mt-8 grid gap-4 md:grid-cols-2">
        <legend className="mb-3 font-titulo text-lg font-medium text-verde">Histórico de saúde</legend>
        <Selecao
          rotulo="Tem diabetes?"
          name="diabetes"
          defaultValue={d("diabetes") ?? ""}
          opcoes={[
            { valor: "nao", rotulo: "Não" },
            { valor: "tipo1", rotulo: "Sim, tipo 1" },
            { valor: "tipo2", rotulo: "Sim, tipo 2" },
            { valor: "outro", rotulo: "Sim, outro tipo / não sei" },
          ]}
        />
        <Campo rotulo="Há quanto tempo?" name="diabetes_desde" placeholder="Ex.: 10 anos" defaultValue={d("diabetes_desde")} />
        <AreaTexto className="md:col-span-2" rotulo="Outras doenças" name="comorbidades" placeholder="Ex.: pressão alta, problemas de circulação" defaultValue={d("comorbidades")} />
        <AreaTexto className="md:col-span-2" rotulo="Remédios em uso" name="medicamentos" defaultValue={d("medicamentos")} />
        <AreaTexto className="md:col-span-2" rotulo="Alergias" name="alergias" placeholder="Remédios, curativos, esparadrapo, látex…" defaultValue={d("alergias")} />
      </fieldset>
    </>
  );
}
