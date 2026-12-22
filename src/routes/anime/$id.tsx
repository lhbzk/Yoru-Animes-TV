
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { useState } from "react";

import { ErrorState } from "@/components/media";
import { WatchControls } from "@/components/watch-controls";
import {
  formatAir,
  formatLabel,
  genreLabel,
  relationLabel,
  roleLabel,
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
        title: loaderData
          ? `${loaderData.title} · Yoru`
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
  const anime = Route.useLoaderData();
  const score = scoreLabel(anime.score);
  const when = [
    seasonLabel(anime.season),
    anime.year,
  ].filter(Boolean).join(" ");

  return (
    <div>
      <section className="relative min-h-72 overflow-hidden">
        {anime.banner ? (
          <img
            src={anime.banner}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" />
      </section>

      <div className="mx-auto -mt-28 max-w-6xl px-4 pb-8">
        <div className="grid gap-6 md:grid-cols-[12rem_minmax(0,1fr)]">
          {anime.cover ? (
            <img
              src={anime.cover}
              alt=""
              referrerPolicy="no-referrer"
              className="poster-ratio w-40 rounded-xl object-cover md:w-full"
            />
          ) : (
            <div className="poster-ratio w-40 rounded-xl bg-surface-2 md:w-full" />
          )}

          <div>
            <p className="text-xs font-medium tracking-widest text-accent uppercase">
              {formatLabel(anime.format)} · {statusLabel(anime.status)}
            </p>

            <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              {anime.title}
            </h1>

            {anime.romaji && anime.romaji !== anime.title ? (
              <p className="mt-1 text-sm text-muted">
                {anime.romaji}
              </p>
            ) : null}

            {anime.native ? (
              <p className="text-sm text-muted">{anime.native}</p>
            ) : null}

            <div className="mt-4 flex items-end gap-2">
              <span className="font-display text-5xl leading-none">
                {score ?? "—"}
              </span>

              <span className="mb-1 text-sm text-muted">
                {score ? "/ 10" : "sem nota"}
              </span>
            </div>

            {anime.nextEpisode ? (
              <p className="mt-3 text-sm">
                Próximo episódio {anime.nextEpisode.episode} ·{" "}
                {formatAir(anime.nextEpisode.at)}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/assistir/$id"
                params={{ id: String(anime.id) }}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg transition hover:opacity-90"
              >
                <Play className="size-4" fill="currentColor" />
                Assistir agora
              </Link>

              <WatchControls anime={anime} />
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-8">
            <section>
              <h2 className="font-display text-3xl">Sinopse</h2>
              <Synopsis text={anime.synopsis} />
            </section>

            {anime.trailer?.site === "youtube" ? (
              <section>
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
              <Fact label="Estúdio" value={anime.studios.join(", ") || "—"} />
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
