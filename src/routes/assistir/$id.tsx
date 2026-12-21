import { useState } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clapperboard, Play } from "lucide-react";

import { ErrorState } from "@/components/media";
import { YoruPlayer } from "@/components/yoru-player";
import { getAnime } from "@/lib/anilist-api";
import { getYoruAnimeEpisodes } from "@/lib/anime-sdk-server";

export const Route = createFileRoute("/assistir/$id")({
  loader: async ({ params }) => {
    const id = Number(params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw notFound();
    }

    const anime = await getAnime({ data: { id } });

    if (!anime) {
      throw notFound();
    }

    let content = {
      available: false,
      providerId: null as string | null,
      episodes: [] as {
        id: string | number;
        title: string;
        number: number;
        availableLanguages: string[];
      }[],
    };

    try {
      content = await getYoruAnimeEpisodes({
        data: { id },
      });
    } catch (error) {
      console.error("[yoru] Falha ao carregar episódios:", error);
    }

    return {
      anime,
      content,
    };
  },

  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `Assistir ${loaderData.anime.title} · Yoru`
          : "Player · Yoru",
      },
    ],
  }),

  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : "Não foi possível abrir o player."
        }
      />
    </div>
  ),

  notFoundComponent: () => (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Anime não encontrado</h1>
      <Link
        to="/"
        className="mt-5 inline-flex text-sm text-accent underline"
      >
        Voltar ao início
      </Link>
    </div>
  ),

  component: WatchPage,
});

function WatchPage() {
  const { anime, content } = Route.useLoaderData();

  const [selectedEpisode, setSelectedEpisode] = useState(
    content.episodes[0]?.number ?? 1,
  );

  const episode = content.episodes.find(
    (item) => item.number === selectedEpisode,
  );

  const episodeLabel = episode
    ? `Episódio ${episode.number}`
    : "Nenhum episódio selecionado";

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
          <p className="text-[10px] font-semibold tracking-[0.2em] text-accent uppercase">
            Yoru Player
          </p>
          <h1 className="truncate font-display text-2xl sm:text-3xl">
            {anime.title}
          </h1>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0">
          <YoruPlayer
            title={anime.title}
            episodeLabel={episodeLabel}
            poster={anime.cover}
          />

          <div className="mt-4">
            <p className="text-sm font-medium">
              {episodeLabel}
              {episode?.title ? ` — ${episode.title}` : ""}
            </p>

            <p className="mt-1 text-xs text-muted">
              {episode
                ? "Episódio carregado. A resolução da reprodução será conectada na próxima etapa."
                : "Selecione um episódio disponível na lista."}
            </p>
          </div>

          {content.providerId ? (
            <p className="mt-3 text-xs text-muted">
              Fonte encontrada: {content.providerId}
            </p>
          ) : null}
        </section>

        <aside className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
              Episódios
            </p>

            <span className="text-xs text-muted">
              {content.episodes.length}
            </span>
          </div>

          {content.episodes.length > 0 ? (
            <div className="mt-4 max-h-[28rem] space-y-2 overflow-y-auto pr-1">
              {content.episodes.map((item) => {
                const active = item.number === selectedEpisode;

                return (
                  <button
                    key={`${item.id}-${item.number}`}
                    type="button"
                    onClick={() => setSelectedEpisode(item.number)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-accent bg-accent/10"
                        : "border-line bg-bg hover:border-accent/50"
                    }`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-accent">
                      {active ? (
                        <Play className="size-4" fill="currentColor" />
                      ) : (
                        <span className="text-xs font-semibold">
                          {item.number}
                        </span>
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        Episódio {item.number}
                      </span>

                      {item.title ? (
                        <span className="mt-1 block truncate text-xs text-muted">
                          {item.title}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center">
              <Clapperboard className="mx-auto size-7 text-muted" />

              <p className="mt-3 text-sm font-medium">
                Nenhum episódio disponível
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                Os provedores registrados não retornaram episódios para este anime.
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
