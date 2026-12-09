"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useFormStatus } from "react-dom";

export type EstadoForm = { erro?: string; sucesso?: string; campos?: Record<string, string> } | undefined;

export function BotaoEnviar({
  children,
  className = "btn-primario w-full",
  textoEnviando = "Enviando…",
}: {
  children: React.ReactNode;
  className?: string;
  textoEnviando?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending ? textoEnviando : children}
    </button>
  );
}

export function Mensagem({ estado }: { estado: EstadoForm }) {
  if (!estado?.erro && !estado?.sucesso) return <div aria-live="polite" />;
  const erro = Boolean(estado.erro);
  return (
    <div
      role={erro ? "alert" : "status"}
      className={`flex gap-2 rounded-xl p-3 text-sm ${
        erro ? "bg-alerta-fundo text-alerta" : "bg-nevoa text-verde"
      }`}
    >
      {erro ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      {estado.erro ?? estado.sucesso}
    </div>
  );
}

export function Campo({
  rotulo,
  name,
  ajuda,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { rotulo: string; name: string; ajuda?: string }) {
  const id = props.id ?? `campo-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}
        {props.required && <span className="text-rosa-texto" aria-hidden="true"> *</span>}
      </label>
      <input id={id} name={name} className="campo" aria-describedby={ajuda ? `${id}-ajuda` : undefined} {...props} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="mt-1 text-sm text-grafite-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export function AreaTexto({
  rotulo,
  name,
  ajuda,
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { rotulo: string; name: string; ajuda?: string }) {
  const id = props.id ?? `campo-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}
        {props.required && <span className="text-rosa-texto" aria-hidden="true"> *</span>}
      </label>
      <textarea id={id} name={name} rows={3} className="campo py-3" aria-describedby={ajuda ? `${id}-ajuda` : undefined} {...props} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="mt-1 text-sm text-grafite-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export function Selecao({
  rotulo,
  name,
  opcoes,
  className = "",
  vazio = "Selecione",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  rotulo: string;
  name: string;
  opcoes: { valor: string; rotulo: string }[];
  vazio?: string | null;
}) {
  const id = props.id ?? `campo-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}
        {props.required && <span className="text-rosa-texto" aria-hidden="true"> *</span>}
      </label>
      <select id={id} name={name} className="campo" {...props}>
        {vazio !== null && <option value="">{vazio}</option>}
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </div>
  );
}
