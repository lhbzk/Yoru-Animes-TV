import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clapperboard } from "lucide-react";
import { ErrorState } from "@/components/media";
import { YoruPlayer } from "@/components/yoru-player";
import { getAnime } from "@/lib/anilist-api";

export const Route = createFileRoute("/assistir/$id")({
  loader: async ({ params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) throw notFound();
    const anime = await getAnime({ data: { id } });
    if (!anime) throw notFound();
    return anime;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `Assistir ${loaderData.title} · Yoru` : "Player · Yoru" }],
  }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState message={error instanceof Error ? error.message : "Não foi possível abrir o player."} />
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Anime não encontrado</h1>
      <Link to="/" className="mt-5 inline-flex text-sm text-accent underline">Voltar ao início</Link>
    </div>
  ),
  component: WatchPage,
});

function WatchPage() {
  const anime = Route.useLoaderData();

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <Link
        to="/anime/$id"
        params={{ id: String(anime.id) }}
        className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-fg"
      >
        <ArrowLeft className="size-4" />
        Voltar para {anime.title}
      </Link>

      <div className="mt-6 flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-xl bg-accent/10 text-accent">
          <Clapperboard className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-accent uppercase">Yoru Player</p>
          <h1 className="truncate font-display text-2xl sm:text-3xl">{anime.title}</h1>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0">
          <YoruPlayer title={anime.title} episodeLabel="Episódio 1" poster={anime.cover} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Episódio 1</p>
              <p className="mt-1 text-xs text-muted">A lista de episódios será conectada à fonte de conteúdo na próxima etapa.</p>
            </div>
            <span className="rounded-full border border-line px-3 py-1 text-[11px] text-muted">Player HTML5</span>
          </div>
        </section>

        <aside className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">Episódios</p>
          <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center">
            <Clapperboard className="mx-auto size-7 text-muted" />
            <p className="mt-3 text-sm font-medium">Nenhum episódio carregado</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              O player já está preparado. Falta conectar uma fonte autorizada que forneça a lista e a URL de reprodução.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
