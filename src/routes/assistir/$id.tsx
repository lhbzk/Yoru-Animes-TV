
import { useEffect, useState, useCallback } from "react";
import {
  Link,
  createFileRoute,
  notFound,
} from "@tanstack/react-router";
import {
  ArrowLeft,
  Clapperboard,
  Play,
  SkipForward,
} from "lucide-react";

import { ErrorState } from "@/components/media";
import {
  YoruPlayer,
  type YoruStream,
} from "@/components/yoru-player";

import {
  getYoruAnimeEpisodes,
  getYoruAnimeInfo,
  getYoruAnimeStream,
} from "@/lib/anime-sdk-server";

type Episode = {
  id: string;
  title: string;
  number: number;
  thumbnailUrl: string | null;
  description: string | null;
  airDate: string | null;
  isFiller: boolean;
  isRecap: boolean;
  availableLanguages: string[];
};

type EpisodeCatalog = {
  available: boolean;
  providerId: string | null;
  episodes: Episode[];
};

export const Route = createFileRoute("/assistir/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    episode: Math.max(
      1,
      Math.floor(Number(search.episode) || 1),
    ),
  }),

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

    if (!anime) {
      throw notFound();
    }

    let content: EpisodeCatalog = {
      available: false,
      providerId: null,
      episodes: [],
    };

    let episodesError = false;

    // Recupera o catálogo antes de abrir o player.
    try {
      content = await getYoruAnimeEpisodes({
        data: { id },
      });
    } catch (error) {
      console.error(
        "[Yoru] Erro ao carregar episódios:",
        error,
      );

      episodesError = true;
    }

    return {
      anime,
      content,
      episodesError,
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
  const { anime, content, episodesError } =
    Route.useLoaderData();

  const { episode: initialEpisode } = Route.useSearch();
  const navigate = Route.useNavigate();

  const initialSelection = content.episodes.some(
    (item) => item.number === initialEpisode,
  )
    ? initialEpisode
    : content.episodes[0]?.number ?? initialEpisode;

  const [selectedEpisode, setSelectedEpisode] =
    useState(initialSelection);

  const episode = content.episodes.find(
    (item) => item.number === selectedEpisode,
  );

  const [audioType, setAudioType] = useState<"sub" | "dub">(
    episode?.availableLanguages.includes("dub")
      ? "dub"
      : "sub",
  );

  const [streams, setStreams] = useState<YoruStream[]>([]);
  const [resolving, setResolving] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(
    null,
  );

  // Mantém o episódio sincronizado com a URL.
  useEffect(() => {
    const nextSelection = content.episodes.some(
      (item) => item.number === initialEpisode,
    )
      ? initialEpisode
      : content.episodes[0]?.number ?? initialEpisode;

    setSelectedEpisode(nextSelection);
  }, [initialEpisode, content.episodes]);

  // Seleciona um episódio e atualiza o endereço.
  const selectEpisode = useCallback(
    (number: number) => {
      setSelectedEpisode(number);

      void navigate({
        search: {
          episode: number,
        },
      });
    },
    [navigate],
  );

  const currentIndex = content.episodes.findIndex(
    (item) => item.number === selectedEpisode,
  );

  const nextEpisode =
    currentIndex >= 0
      ? content.episodes[currentIndex + 1] ?? null
      : null;

  const previousEpisode =
    currentIndex > 0
      ? content.episodes[currentIndex - 1] ?? null
      : null;

  const hasSub =
    episode?.availableLanguages.includes("sub") ?? false;

  const hasDub =
    episode?.availableLanguages.includes("dub") ?? false;

  const progressKey =
    `yoru-progress-${anime.id}-${selectedEpisode}-${audioType}`;

  const goToNextEpisode = useCallback(() => {
    if (!nextEpisode) return;

    selectEpisode(nextEpisode.number);

    setAudioType(
      nextEpisode.availableLanguages.includes("dub")
        ? "dub"
        : "sub",
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [nextEpisode, selectEpisode]);

  const goToPreviousEpisode = useCallback(() => {
    if (!previousEpisode) return;

    selectEpisode(previousEpisode.number);

    setAudioType(
      previousEpisode.availableLanguages.includes("dub")
        ? "dub"
        : "sub",
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [previousEpisode, selectEpisode]);

  // Ajusta o idioma conforme as opções do episódio.
  useEffect(() => {
    if (!episode) return;

    if (audioType === "dub" && !hasDub && hasSub) {
      setAudioType("sub");
    } else if (audioType === "sub" && !hasSub && hasDub) {
      setAudioType("dub");
    }
  }, [episode, audioType, hasSub, hasDub]);

  // Extrai somente depois que o episódio existe no catálogo.
  // Ao trocar de episódio ou idioma, faz uma nova extração.
  useEffect(() => {
    let cancelled = false;

    async function resolveEpisode() {
      setStreams([]);
      setStreamError(null);

      if (!episode) {
        setResolving(false);
        return;
      }

      setResolving(true);

      try {
        let result;

        try {
          result = await getYoruAnimeStream({
            data: {
              id: anime.id,
              episode: selectedEpisode,
              language: audioType,
            },
          });
        } catch (firstError) {
          if (audioType !== "dub") {
            throw firstError;
          }

          if (cancelled) return;

          setAudioType("sub");
          return;
        }

        if (cancelled) return;

        const validStreams = (result.streams ?? []).filter(
          (item) =>
            item.sourceUrl &&
            /^https?:\/\//i.test(item.sourceUrl),
        );

        if (validStreams.length === 0) {
          throw new Error(
            "Nenhuma fonte de vídeo foi encontrada para este episódio.",
          );
        }

        setStreams(validStreams);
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
  }, [anime.id, selectedEpisode, audioType, episode]);

  const episodeLabel = episode
    ? `Episódio ${episode.number}`
    : "Nenhum episódio disponível";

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
            key={`${anime.id}-${selectedEpisode}-${audioType}`}
            title={anime.title}
            episodeLabel={episodeLabel}
            poster={episode?.thumbnailUrl ?? anime.cover}
            sources={streams}
            resolving={resolving}
            progressKey={progressKey}
            onNextEpisode={goToNextEpisode}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">
                {episodeLabel}
                {episode?.title ? ` — ${episode.title}` : ""}
              </p>

              <p className="mt-1 text-xs text-muted">
                {resolving
                  ? "Procurando fontes de reprodução..."
                  : streams.length > 0
                    ? `${streams.length} fonte(s) encontrada(s) · ${
                        audioType === "sub"
                          ? "Legendado"
                          : "Dublado"
                      }`
                    : streamError ||
                      "Aguardando fonte de reprodução..."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">
                Áudio
              </span>

              <select
                aria-label="Idioma do áudio"
                value={audioType}
                onChange={(event) =>
                  setAudioType(
                    event.currentTarget.value as "sub" | "dub",
                  )
                }
                disabled={resolving || (!hasSub && !hasDub)}
                className="rounded-lg border border-line bg-surface px-3 py-2 text-xs text-fg outline-none"
              >
                <option value="sub" disabled={!hasSub}>
                  Legendado
                </option>

                <option value="dub" disabled={!hasDub}>
                  Dublado
                </option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={goToPreviousEpisode}
              disabled={!previousEpisode}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-muted transition hover:border-accent hover:text-fg disabled:opacity-30"
            >
              <ArrowLeft className="size-4" />
              Episódio anterior
            </button>

            <button
              type="button"
              onClick={goToNextEpisode}
              disabled={!nextEpisode}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-30"
            >
              Próximo episódio
              <SkipForward className="size-4" />
            </button>
          </div>

          {content.providerId && (
            <p className="mt-3 text-xs text-muted">
              Catálogo: {content.providerId}
            </p>
          )}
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
                    onClick={() => {
                      selectEpisode(item.number);

                      setAudioType(
                        item.availableLanguages.includes("dub")
                          ? "dub"
                          : "sub",
                      );
                    }}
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

                      {item.title && (
                        <span className="mt-1 block truncate text-xs text-muted">
                          {item.title}
                        </span>
                      )}

                      {item.isFiller && (
                        <span className="mt-1 block text-[10px] text-muted">
                          Filler
                        </span>
                      )}

                      <span className="mt-1 block text-[10px] text-muted">
                        {item.availableLanguages.includes("sub") &&
                          "Legendado"}

                        {item.availableLanguages.includes("sub") &&
                          item.availableLanguages.includes("dub") &&
                          " · "}

                        {item.availableLanguages.includes("dub") &&
                          "Dublado"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center">
              <Clapperboard className="mx-auto size-7 text-muted" />

              <p className="mt-3 text-sm font-medium">
                {episodesError
                  ? "Não foi possível carregar"
                  : "Nenhum episódio disponível"}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                {episodesError
                  ? "O catálogo não respondeu. Tente abrir o anime novamente."
                  : "A Kuhi não retornou episódios para este anime."}
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
