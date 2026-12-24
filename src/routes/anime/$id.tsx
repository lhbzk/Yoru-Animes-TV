import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Film, Play, Tv } from "lucide-react";
import { useRef, useState } from "react";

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
import { getYoruAnimeInfo } from "@/lib/anime-sdk-server";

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

    return anime;
  },

  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData ? `${loaderData.title} · Yoru` : "Anime · Yoru",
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
      <h1 className="font-display text-4xl">Esse anime não está no catálogo</h1>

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
  const anime = Route.useLoaderData();
  const score = scoreLabel(anime.score);

  const when = [seasonLabel(anime.season), anime.year]
    .filter(Boolean)
    .join(" ");

  const studioText = formatStudios(anime.studios);

  return (
    <div className="pb-14">
      {/* Hero Banner */}
      <section className="relative h-72 overflow-hidden sm:h-96 lg:h-[28rem]">
        {anime.banner ? (
          <img
            src={anime.banner}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center scale-[1.02]"
          />
        ) : anime.cover ? (
          <img
            src={anime.cover}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center blur-md scale-110 opacity-50"
          />
        ) : (
          <div className="h-full w-full bg-surface-2" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/90 via-bg/45 to-transparent" />
      </section>

      <div className="mx-auto -mt-32 max-w-6xl px-4 sm:-mt-40">
        {/* Cabeçalho principal + faixa de previews no estilo WATCH.to */}
        <div className="grid gap-6 md:grid-cols-[13rem_minmax(0,1fr)] md:items-end">
          <div className="flex justify-center md:justify-start">
            {anime.cover ? (
              <img
                src={anime.cover}
                alt={anime.title}
                referrerPolicy="no-referrer"
                className="poster-ratio w-44 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15 md:w-full"
              />
            ) : (
              <div className="poster-ratio w-44 rounded-2xl bg-surface-2 ring-1 ring-white/10 md:w-full" />
            )}
          </div>

          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold tracking-wider text-accent uppercase ring-1 ring-accent/30">
                {anime.format === "MOVIE" ? (
                  <Film className="size-3.5" />
                ) : (
                  <Tv className="size-3.5" />
                )}
                {formatLabel(anime.format)}
              </span>

              <span className="rounded-full bg-surface/80 px-3 py-1 text-xs font-medium text-muted ring-1 ring-white/10">
                {statusLabel(anime.status)}
              </span>
            </div>

            <div>
              <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl lg:text-6xl">
                {anime.title}
              </h1>

              {anime.romaji && anime.romaji !== anime.title ? (
                <p className="mt-1.5 text-sm text-muted">{anime.romaji}</p>
              ) : null}

              {anime.native ? (
                <p className="text-xs text-muted/80">{anime.native}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl leading-none text-white sm:text-5xl">
                  {score ?? "—"}
                </span>
                <span className="text-xs text-muted">
                  {score ? "/ 10" : "sem nota"}
                </span>
              </div>

              {anime.nextEpisode ? (
                <div className="rounded-xl bg-surface/75 px-3.5 py-2 text-xs text-muted ring-1 ring-white/10">
                  <span className="text-white/90 font-medium">
                    Ep. {anime.nextEpisode.episode}
                  </span>{" "}
                  · {formatAir(anime.nextEpisode.at)}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/assistir/$id"
                params={{ id: String(anime.id) }}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-fg shadow-lg transition hover:opacity-90"
              >
                <Play className="size-4" fill="currentColor" />
                Assistir agora
              </Link>

              <WatchControls anime={anime} />
            </div>
          </div>
        </div>

        {/* Faixa horizontal de previews / atalhos (inspirada no carrossel inferior) */}
        <PreviewStrip anime={anime} />

        {/* Corpo principal + sidebar fixa no desktop */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
          <div className="space-y-8">
            <section className="rounded-2xl bg-surface/40 p-5 ring-1 ring-white/10 sm:p-6">
              <h2 className="font-display text-3xl">Sinopse</h2>
              <Synopsis text={anime.synopsis} />
            </section>

            {anime.trailer?.site === "youtube" ? (
              <section id="trailer" className="space-y-3">
                <h2 className="font-display text-3xl">Trailer</h2>

                <div className="aspect-video overflow-hidden rounded-2xl bg-surface ring-1 ring-white/10">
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
              <section className="rounded-2xl bg-surface/40 p-5 ring-1 ring-white/10 sm:p-6">
                <h2 className="font-display text-3xl">Personagens</h2>
                <p className="mt-2 text-sm text-muted">
                  Informações de personagens não retornadas nesta consulta.
                </p>
              </section>
            ) : null}
          </div>

          <aside className="space-y-4 rounded-2xl bg-surface/40 p-4 ring-1 ring-white/10 lg:sticky lg:top-20">
            <dl className="grid grid-cols-2 gap-2.5">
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
              <Fact label="Formato" value={formatLabel(anime.format)} />
              <Fact label="Estúdio" value={studioText} />
            </dl>

            {anime.genres.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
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
                    className="inline-flex h-8 items-center rounded-full bg-surface-2 px-3 text-xs font-medium ring-1 ring-white/10 transition hover:ring-accent/50"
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

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-muted">
              <span>via anime-sdk</span>
              <a
                href={`https://anilist.co/anime/${anime.id}`}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white"
              >
                AniList
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function PreviewStrip({
  anime,
}: {
  anime: ReturnType<typeof Route.useLoaderData>;
}) {
  const railRef = useRef<HTMLDivElement>(null);

  const items: Array<{
    key: string;
    label: string;
    image?: string | null;
    href?: string;
  }> = [];

  if (anime.banner) {
    items.push({
      key: "banner",
      label: "Banner",
      image: anime.banner,
    });
  }

  if (anime.trailer?.site === "youtube") {
    items.push({
      key: "trailer",
      label: "Trailer",
      image: `https://i.ytimg.com/vi/${anime.trailer.id}/hqdefault.jpg`,
      href: "#trailer",
    });
  }

  if (anime.cover) {
    items.push({
      key: "cover",
      label: "Poster",
      image: anime.cover,
    });
  }

  if (items.length === 0) return null;

  const scrollBy = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  };

  return (
    <div className="mt-8 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wider text-muted uppercase">
          Prévia
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Anterior"
            className="inline-flex size-8 items-center justify-center rounded-full bg-surface ring-1 ring-white/15 transition hover:bg-surface-2"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Próximo"
            className="inline-flex size-8 items-center justify-center rounded-full bg-surface ring-1 ring-white/15 transition hover:bg-surface-2"
          >
            <ChevronRight className="size-4" />
          </button>
          <span className="ml-1 font-mono text-xs text-accent">01</span>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory"
      >
        {items.map((item) => {
          const card = (
            <div className="group relative aspect-video w-64 shrink-0 snap-start overflow-hidden rounded-xl bg-surface ring-1 ring-white/10 sm:w-72">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute bottom-2.5 left-3 text-xs font-medium text-white">
                {item.label}
              </span>
            </div>
          );

          if (item.href) {
            return (
              <a key={item.key} href={item.href}>
                {card}
              </a>
            );
          }

          return <div key={item.key}>{card}</div>;
        })}
      </div>
    </div>
  );
}

function formatStudios(studios: string[]) {
  if (studios.length === 0) return "—";
  if (studios.length <= 2) return studios.join(", ");
  return `${studios.slice(0, 2).join(", ")} +${studios.length - 2}`;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface/80 px-3 py-2.5 ring-1 ring-white/5">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium leading-snug">{value}</dd>
    </div>
  );
}

function Synopsis({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  if (!text) {
    return (
      <p className="mt-3 text-sm text-muted">Sem sinopse cadastrada.</p>
    );
  }

  const long = text.length > 460;
  const shown = !long || open ? text : `${text.slice(0, 460).trimEnd()}…`;

  return (
    <div className="mt-3">
      <p className="text-base leading-relaxed whitespace-pre-line">{shown}</p>

      {long ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="mt-2 text-sm font-medium text-accent"
        >
          {open ? "Recolher" : "Ler mais"}
        </button>
      ) : null}
    </div>
  );
}
