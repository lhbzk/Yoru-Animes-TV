import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Play, Star } from "lucide-react";
import { useMemo, useState } from "react";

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

    try {
      return await getYoruAnimeInfo({ data: { id } });
    } catch {
      throw notFound();
    }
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
  const anime = Route.useLoaderData();
  const score = scoreLabel(anime.score);
  const numericScore = Number(anime.score ?? 0);
  const filledStars = Math.max(
    0,
    Math.min(5, Math.round(numericScore > 10 ? numericScore / 20 : numericScore / 2)),
  );

  const when = [seasonLabel(anime.season), anime.year]
    .filter(Boolean)
    .join(" ");

  const slides = useMemo(() => {
    const items: { label: string; src: string }[] = [];
    if (anime.banner) items.push({ label: "Banner", src: anime.banner });
    if (anime.cover && anime.cover !== anime.banner) {
      items.push({ label: "Capa", src: anime.cover });
    }
    if (items.length === 0 && anime.cover) {
      items.push({ label: "Capa", src: anime.cover });
    }
    return items;
  }, [anime.banner, anime.cover]);

  const [slideIndex, setSlideIndex] = useState(0);
  const [synopsisOpen, setSynopsisOpen] = useState(false);

  const activeSlide = slides[slideIndex] ?? slides[0];
  const canCycle = slides.length > 1;

  const prevSlide = () => {
    if (!canCycle) return;
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    if (!canCycle) return;
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="bg-bg text-fg">
      {/* Hero estilo referência */}
      <section className="relative flex min-h-[78vh] w-full flex-col justify-end overflow-hidden bg-zinc-950 text-white">
        {activeSlide ? (
          <img
            src={activeSlide.src}
            alt={anime.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-500"
          />
        ) : (
          <div className="absolute inset-0 bg-surface-2" />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-black/35 to-black/40" />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-end gap-8 px-4 pt-24 pb-8 md:px-6 lg:flex-row lg:items-end lg:justify-between">
          {/* Coluna esquerda */}
          <div className="max-w-xl space-y-4">
            <p className="inline-block border-b border-white/40 pb-1 text-xs font-semibold tracking-widest text-zinc-200 uppercase">
              {formatLabel(anime.format)} · {statusLabel(anime.status)}
            </p>

            <h1 className="font-display text-4xl leading-none uppercase sm:text-6xl">
              {anime.title}
            </h1>

            {anime.romaji && anime.romaji !== anime.title ? (
              <p className="text-xs text-zinc-300">{anime.romaji}</p>
            ) : null}

            {anime.native ? (
              <p className="text-xs text-zinc-400">{anime.native}</p>
            ) : null}

            <Synopsis
              text={anime.synopsis}
              open={synopsisOpen}
              onToggle={() => setSynopsisOpen((v) => !v)}
              compact
            />

            {/* Avaliação */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    className={
                      star <= filledStars
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-500"
                    }
                  />
                ))}
              </div>
              <span className="font-display text-2xl leading-none">
                {score ?? "—"}
              </span>
              <span className="text-xs text-zinc-300">
                {score ? "/ 10" : "sem nota"}
              </span>
            </div>

            {anime.nextEpisode ? (
              <p className="text-sm text-zinc-200">
                Próximo episódio {anime.nextEpisode.episode} ·{" "}
                {formatAir(anime.nextEpisode.at)}
              </p>
            ) : null}

            {/* Ações principais */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/assistir/$id"
                params={{ id: String(anime.id) }}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-fg transition hover:opacity-90"
              >
                <Play className="size-4" fill="currentColor" />
                Assistir agora
              </Link>

              {anime.trailer?.site === "youtube" ? (
                <a
                  href="#trailer"
                  className="inline-flex h-11 items-center rounded-md border border-white/40 bg-black/35 px-5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  Trailer
                </a>
              ) : null}

              <WatchControls anime={anime} />
            </div>
          </div>

          {/* Miniaturas à direita (desktop) */}
          <div className="hidden items-end gap-3 lg:flex">
            {anime.cover ? (
              <div className="h-44 w-32 overflow-hidden rounded-lg border border-white/20 shadow-2xl">
                <img
                  src={anime.cover}
                  alt={`Capa de ${anime.title}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}

            {anime.banner ? (
              <div className="h-32 w-52 overflow-hidden rounded-lg border border-white/20 bg-black/40 shadow-2xl">
                <img
                  src={anime.banner}
                  alt={`Banner de ${anime.title}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </div>
        </div>

        {/* Barra inferior: setas + contador */}
        <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pb-6 md:px-6">
          <div className="w-12" />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prevSlide}
              disabled={!canCycle}
              aria-label="Slide anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-40"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              disabled={!canCycle}
              aria-label="Próximo slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-40"
            >
              <ArrowRight size={16} />
            </button>
          </div>

          <span className="font-display text-xl tracking-widest text-accent">
            {String(slideIndex + 1).padStart(2, "0")}
          </span>
        </div>
      </section>

      {/* Conteúdo secundário */}
      <div className="mx-auto mt-8 max-w-6xl px-4 pb-12 md:px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-8">
            <section>
              <h2 className="font-display text-3xl">Sinopse</h2>
              <Synopsis
                text={anime.synopsis}
                open={synopsisOpen}
                onToggle={() => setSynopsisOpen((v) => !v)}
              />
            </section>

            {anime.trailer?.site === "youtube" ? (
              <section id="trailer" className="scroll-mt-20">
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
              Informações fornecidas pela Kuhi.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface px-3 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

function Synopsis({
  text,
  open,
  onToggle,
  compact = false,
}: {
  text: string;
  open: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  if (!text) {
    return (
      <p className={compact ? "text-sm text-zinc-300" : "mt-3 text-sm text-muted"}>
        Sem sinopse cadastrada.
      </p>
    );
  }

  const limit = compact ? 220 : 460;
  const long = text.length > limit;
  const shown = !long || open ? text : `${text.slice(0, limit).trimEnd()}…`;

  return (
    <div className={compact ? "" : "mt-3"}>
      <p
        className={
          compact
            ? "line-clamp-4 text-sm leading-relaxed text-zinc-200 whitespace-pre-line"
            : "text-base leading-relaxed whitespace-pre-line"
        }
      >
        {shown}
      </p>

      {!compact && long ? (
        <button
          type="button"
          onClick={onToggle}
          className="mt-2 text-sm text-accent"
        >
          {open ? "Recolher" : "Ler mais"}
        </button>
      ) : null}
    </div>
  );
}
