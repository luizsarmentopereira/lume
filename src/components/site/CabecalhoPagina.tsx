export function CabecalhoPagina({
  sobretitulo,
  titulo,
  descricao,
}: {
  sobretitulo?: string;
  titulo: string;
  descricao?: string;
}) {
  return (
    <section className="bg-nevoa">
      <div className="container-lume py-10 md:py-16">
        {sobretitulo && <p className="sobretitulo mb-3">{sobretitulo}</p>}
        <h1 className="max-w-3xl text-3xl md:text-5xl">{titulo}</h1>
        {descricao && <p className="mt-4 max-w-2xl text-lg text-grafite-suave">{descricao}</p>}
      </div>
    </section>
  );
}
