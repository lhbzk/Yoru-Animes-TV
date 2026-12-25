
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Play, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ErrorState } from "@/components/media";
import { WatchControls } from "@/components/watch-controls";
import {
  formatAir,
  formatLabel,
  genreLabel,
  scoreLabel,
  seasonLabel,
  sourceLabel,
  statusLabel,
} from "@/lib/anime";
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

export const Route = createFileRoute("/anime/$id")({
  loader: async ({ params }) => {
    const id = Number(params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw notFound();
    }

    const anime = await getYoruAnimeInfo({ data: { id } });

    if (!anime) {
      throw notFound();
    }

    return { anime };
  },

  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.anime.title} · Yoru`
          : "Anime · Yoru",
      },
    ],
  }),

  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : "Não deu para abrir este anime."
        }
      />
    </div>
  ),

  notFoundComponent: AnimeMissing,
  component: AnimePage,
});

function AnimeMissing() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-4xl">
        Esse anime não está no catálogo
      </h1>

      <p className="mt-2 text-sm text-muted">
        O título não existe ou não entra na seleção do Yoru.
      </p>

      <Link
        to="/"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg"
      >
        Voltar ao início
      </Link>
    </div>
  );
}

function AnimePage() {
  const { anime } = Route.useLoaderData();

  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [episodesLoading, setEpisodesLoading] = useState(true);
  const [extractStatus, setExtractStatus] = useState(
    "Verificando reprodução...",
  );

  // Consulta o catálogo de episódios.
  useEffect(() => {
    let active = true;

    setEpisodes([]);
    setEpisodesLoading(true);

    getYoruAnimeEpisodes({ data: { id: anime.id } })
      .then((content) => {
        if (active) {
          setEpisodes(content.episodes ?? []);
        }
      })
      .catch((error) => {
        console.error("[Yoru] Erro ao carregar episódios:", error);
      })
      .finally(() => {
        if (active) {
          setEpisodesLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [anime.id]);

  // Em paralelo, verifica se o primeiro episódio possui uma fonte.
  useEffect(() => {
    let active = true;

    async function checkFirstEpisode() {
      setExtractStatus("Verificando reprodução...");

      try {
        await getYoruAnimeStream({
          data: {
            id: anime.id,
            episode: 1,
            language: "dub",
          },
        });

        if (active) {
          setExtractStatus("Fonte do episódio 1 encontrada");
        }
      } catch {
        try {
          await getYoruAnimeStream({
            data: {
              id: anime.id,
              episode: 1,
              language: "sub",
            },
          });

          if (active) {
            setExtractStatus("Fonte do episódio 1 encontrada");
          }
        } catch {
          if (active) {
            setExtractStatus("Fonte ainda indisponível");
          }
        }
      }
    }

    void checkFirstEpisode();

    return () => {
      active = false;
    };
  }, [anime.id]);

  const score = scoreLabel(anime.score);
  const numericScore = typeof anime.score === "number" ? anime.score : null;

  const filledStars =
    numericScore !== null
      ? Math.max(0, Math.min(5, Math.round(numericScore / 2)))
      : 0;

  const railRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(1);

  const when = [seasonLabel(anime.season), anime.year]
    .filter(Boolean)
    .join(" ");

  const heroImage = anime.banner || anime.cover || "";
  const totalSlides = Math.max(1, episodes.length);

  const handleStep = (dir: -1 | 1) => {
    if (episodes.length === 0) return;

    const next =
      dir === 1
        ? activeSlide >= totalSlides
          ? 1
          : activeSlide + 1
        : activeSlide <= 1
          ? totalSlides
          : activeSlide - 1;

    setActiveSlide(next);
    railRef.current?.scrollBy({
      left: dir * 260,
      behavior: "smooth",
    });
  };

  return (
    <div className="pb-16">
      <section className="relative min-h-[34rem] w-full overflow-hidden bg-bg sm:min-h-[38rem] lg:min-h-[42rem]">
        {heroImage ? (
          <img
            src={heroImage}
            alt={anime.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-surface-2" />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/70 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-black/35 to-black/50" />

        <div className="relative mx-auto flex min-h-[34rem] max-w-6xl flex-col justify-end px-4 pt-12 pb-8 sm:min-h-[38rem] lg:min-h-[42rem] lg:pb-12">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="max-w-xl space-y-4">
              <p className="text-xs font-semibold tracking-widest text-[#d9f99d] uppercase sm:text-sm">
                #1 · {formatLabel(anime.format)} · {statusLabel(anime.status)}
              </p>

              <h1 className="font-display text-4xl leading-[0.98] tracking-wide text-white uppercase sm:text-6xl lg:text-7xl">
                {anime.title}
              </h1>

              {anime.synopsis ? (
                <p className="line-clamp-3 text-sm leading-relaxed text-white/85 sm:text-base">
                  {anime.synopsis}
                </p>
              ) : null}

              <div className="flex items-center gap-2 pt-0.5">
                <div className="flex items-center gap-1 text-[#d9f99d]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="size-4"
                      fill={n <= filledStars ? "currentColor" : "none"}
                    />
                  ))}
                </div>

                <span className="text-xs font-medium text-white/80">
                  {score ? `${score} / 10` : "Sem nota"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/assistir/$id"
                  params={{ id: String(anime.id) }}
                  search={{ episode: 1 }}
                  className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#d9f99d] px-6 text-sm font-semibold text-black transition hover:brightness-95"
                >
                  <Play className="size-4" fill="currentColor" />
                  Assistir agora
                </Link>

                <div className="[&_a]:rounded-lg [&_button]:rounded-lg [&_button]:border [&_button]:border-[#d9f99d]/80 [&_button]:bg-black/45 [&_button]:text-white">
                  <WatchControls anime={anime} />
                </div>
              </div>

              <p className="text-xs text-white/65">
                {extractStatus}
              </p>
            </div>

            <div className="min-w-0 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-widest text-[#d9f99d] uppercase">
                  Episódios
                </span>

                {episodes.length > 0 ? (
                  <span className="text-xs text-white/75">
                    {episodes.length} disp.
                  </span>
                ) : null}
              </div>

              {episodes.length > 0 ? (
                <div
                  ref={railRef}
                  className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {episodes.map((ep, index) => (
                    <Link
                      key={`${ep.id}-${ep.number}`}
                      to="/assistir/$id"
                      params={{ id: String(anime.id) }}
                      search={{ episode: ep.number }}
                      onClick={() => setActiveSlide(index + 1)}
                      className="group relative aspect-video w-56 shrink-0 snap-start overflow-hidden rounded-md border border-white/15 bg-black/70 sm:w-64"
                    >
                      {ep.thumbnailUrl || heroImage ? (
                        <img
                          src={ep.thumbnailUrl || heroImage}
                          alt={`Episódio ${ep.number}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : null}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                      <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-[11px] font-bold text-[#d9f99d]">
                            EP. {ep.number}
                          </span>

                          <span className="block truncate text-xs font-medium text-white">
                            {ep.title || `Episódio ${ep.number}`}
                          </span>
                        </div>

                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-black/70 text-white ring-1 ring-white/25 transition group-hover:bg-[#d9f99d] group-hover:text-black">
                          <Play className="size-3.5" fill="currentColor" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center rounded-md border border-dashed border-white/20 bg-black/55 px-4 text-center">
                  <p className="text-sm font-medium text-white/80">
                    {episodesLoading
                      ? "Carregando episódios..."
                      : "Sem episódios disponíveis"}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                disabled={episodes.length === 0}
                aria-label="Anterior"
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/75 text-white transition hover:border-[#d9f99d] hover:text-[#d9f99d] disabled:opacity-35"
              >
                <ArrowLeft className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={episodes.length === 0}
                aria-label="Próximo"
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/75 text-white transition hover:border-[#d9f99d] hover:text-[#d9f99d] disabled:opacity-35"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>

            <div className="h-[2px] flex-1 bg-white/25">
              <div
                className="h-full bg-[#d9f99d] transition-all duration-300"
                style={{
                  width:
                    episodes.length === 0
                      ? "0%"
                      : `${(activeSlide / totalSlides) * 100}%`,
                }}
              />
            </div>

            <span className="font-mono text-lg font-bold text-[#d9f99d]">
              {episodes.length === 0
                ? "00"
                : String(activeSlide).padStart(2, "0")}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-6xl px-4">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="space-y-8">
            <section>
              <h2 className="font-display text-3xl">Sinopse completa</h2>
              <Synopsis text={anime.synopsis} />

              {anime.romaji && anime.romaji !== anime.title ? (
                <p className="mt-3 text-xs text-muted">
                  Título romaji: {anime.romaji}
                  {anime.native ? ` · ${anime.native}` : ""}
                </p>
              ) : null}
            </section>

            {anime.trailer?.site === "youtube" ? (
              <section id="trailer">
                <h2 className="font-display text-3xl">Trailer</h2>
                <div className="mt-3 aspect-video overflow-hidden rounded-xl bg-surface">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${anime.trailer.id}`}
                    title={`Trailer de ${anime.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </section>
            ) : null}

            {anime.characters.length > 0 ? (
              <section>
                <h2 className="font-display text-3xl">Personagens</h2>
                <p className="mt-2 text-sm text-muted">
                  Informações de personagens não retornadas nesta consulta.
                </p>
              </section>
            ) : null}
          </div>

          <aside className="space-y-4">
            {anime.nextEpisode ? (
              <div className="rounded-xl bg-surface px-4 py-3 text-sm">
                Próximo episódio {anime.nextEpisode.episode} ·{" "}
                {formatAir(anime.nextEpisode.at)}
              </div>
            ) : null}

            <dl className="grid grid-cols-2 gap-3">
              <Fact
                label="Episódios"
                value={anime.episodes ? String(anime.episodes) : "—"}
              />
              <Fact
                label="Duração"
                value={anime.duration ? `${anime.duration} min` : "—"}
              />
              <Fact label="Temporada" value={when || "—"} />
              <Fact label="Fonte" value={sourceLabel(anime.source)} />
              <Fact
                label="Estúdio"
                value={anime.studios.join(", ") || "—"}
              />
              <Fact label="Formato" value={formatLabel(anime.format)} />
            </dl>

            {anime.genres.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {anime.genres.map((genre) => (
                  <Link
                    key={genre}
                    to="/explorar"
                    search={{
                      q: "",
                      page: 1,
                      format: "ALL",
                      status: "ALL",
                      sort: "TRENDING_DESC",
                      genre,
                    }}
                    className="inline-flex h-9 items-center rounded-full bg-surface px-3 text-xs"
                  >
                    {genreLabel(genre)}
                  </Link>
                ))}
              </div>
            ) : null}

            {anime.tags.length > 0 ? (
              <p className="text-xs leading-relaxed text-muted">
                {anime.tags.join(" · ")}
              </p>
            ) : null}

            <p className="text-xs text-muted">
              Informações fornecidas pelo anime-sdk.
            </p>

            <a
              href={`https://anilist.co/anime/${anime.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-sm text-muted underline"
            >
              Abrir no AniList
            </a>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Fact({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-surface px-3 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

function Synopsis({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  if (!text) {
    return (
      <p className="mt-3 text-sm text-muted">
        Sem sinopse cadastrada.
      </p>
    );
  }

  const long = text.length > 460;
  const shown = !long || open
    ? text
    : `${text.slice(0, 460).trimEnd()}…`;

  return (
    <div className="mt-3">
      <p className="text-base leading-relaxed whitespace-pre-line">
        {shown}
      </p>

      {long ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="mt-2 text-sm text-accent"
        >
          {open ? "Recolher" : "Ler mais"}
        </button>
      ) : null}
    </div>
  );
}
