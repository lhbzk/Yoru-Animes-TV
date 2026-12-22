
import { useEffect, useState } from "react";
import {
  Link,
  createFileRoute,
  notFound,
} from "@tanstack/react-router";
import {
  ArrowLeft,
  Clapperboard,
  Play,
} from "lucide-react";

import { ErrorState } from "@/components/media";
import { YoruPlayer } from "@/components/yoru-player";

import {
  getYoruAnimeEpisodes,
  getYoruAnimeInfo,
  getYoruAnimeStream,
} from "@/lib/anime-sdk-server";

type ResolvedStream = {
  sourceUrl: string;
  isHLS: boolean;
  quality: string;
  language: string;
  mimeType?: string;
};

export const Route = createFileRoute("/assistir/$id")({
  loader: async ({ params }) => {
    const id = Number(params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw notFound();
    }

    let anime;

    try {
      anime = await getYoruAnimeInfo({
        data: { id },
      });
    } catch {
      throw notFound();
    }

    let content = {
      available: false,
      providerId: null as string | null,
      episodes: [] as {
        id: string;
        title: string;
        number: number;
        thumbnailUrl: string | null;
        description: string | null;
        airDate: string | null;
        isFiller: boolean;
        isRecap: boolean;
        availableLanguages: string[];
      }[],
    };

    try {
      content = await getYoruAnimeEpisodes({
        data: { id },
      });
    } catch (error) {
      console.error(
        "[Yoru] Erro ao carregar episódios:",
        error,
      );
    }

    return { anime, content };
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
      <h1 className="font-display text-3xl">
        Anime não encontrado
      </h1>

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

  const [stream, setStream] =
    useState<ResolvedStream | null>(null);

  const [resolving, setResolving] = useState(false);
  const [streamError, setStreamError] =
    useState<string | null>(null);

  const episode = content.episodes.find(
    (item) => item.number === selectedEpisode,
  );

  useEffect(() => {
    let cancelled = false;

    async function resolveEpisode() {
      setStream(null);
      setStreamError(null);

      if (!episode) {
        setResolving(false);
        return;
      }

      setResolving(true);

      try {
        const result = await getYoruAnimeStream({
          data: {
            id: anime.id,
            episode: selectedEpisode,
            language: "sub",
          },
        });

        if (cancelled) return;

        const selectedStream = result.streams[0];

        if (!selectedStream) {
          throw new Error(
            "Nenhuma fonte de vídeo foi encontrada.",
          );
        }

        setStream(selectedStream);
      } catch (error) {
        if (cancelled) return;

        console.error(
          "[Yoru] Erro ao resolver vídeo:",
          error,
        );

        setStreamError(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar este episódio.",
        );
      } finally {
        if (!cancelled) {
          setResolving(false);
        }
      }
    }

    void resolveEpisode();

    return () => {
      cancelled = true;
    };
  }, [anime.id, selectedEpisode, episode]);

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
            key={`${anime.id}-${selectedEpisode}`}
            title={anime.title}
            episodeLabel={episodeLabel}
            poster={anime.cover}
            src={stream?.sourceUrl ?? null}
            isHLS={stream?.isHLS ?? false}
            mimeType={stream?.mimeType}
          />

          <div className="mt-4">
            <p className="text-sm font-medium">
              {episodeLabel}
              {episode?.title
                ? ` — ${episode.title}`
                : ""}
            </p>

            <p className="mt-1 text-xs text-muted">
              {resolving
                ? "Procurando uma fonte de reprodução..."
                : stream
                  ? `Fonte carregada · ${stream.quality} · ${stream.language}`
                  : streamError
                    ? streamError
                    : episode
                      ? "Preparando reprodução..."
                      : "Selecione um episódio disponível."}
            </p>
          </div>

          {content.providerId ? (
            <p className="mt-3 text-xs text-muted">
              Catálogo: {content.providerId}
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
                const active =
                  item.number === selectedEpisode;

                return (
                  <button
                    key={`${item.id}-${item.number}`}
                    type="button"
                    onClick={() =>
                      setSelectedEpisode(item.number)
                    }
                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition ${
                      active
                        ? "border-accent bg-accent/10"
                        : "border-line bg-bg hover:border-accent/50"
                    }`}
                  >
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-14 w-20 shrink-0 rounded-lg bg-surface-2 object-cover"
                      />
                    ) : (
                      <span className="grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-surface-2 text-accent">
                        {active ? (
                          <Play
                            className="size-5"
                            fill="currentColor"
                          />
                        ) : (
                          <span className="text-sm font-semibold">
                            {item.number}
                          </span>
                        )}
                      </span>
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        Episódio {item.number}
                      </span>

                      {item.title ? (
                        <span className="mt-1 block truncate text-xs text-muted">
                          {item.title}
                        </span>
                      ) : null}

                      {item.isFiller ? (
                        <span className="mt-1 block text-[10px] text-muted">
                          Filler
                        </span>
                      ) : null}

                      {item.availableLanguages.length > 1 ? (
                        <span className="mt-1 block text-[10px] text-muted">
                          Sub e Dub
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
                A Kuhi não retornou episódios para este anime.
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
 
