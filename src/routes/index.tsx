
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Shuffle } from "lucide-react";
import { useState } from "react";
import { AnimeCard, CardSkeleton, ErrorState, Rail } from "@/components/media";
import { WatchControls } from "@/components/watch-controls";
import {
  exploreDefaults,
  formatAir,
  formatLabel,
  genreLabel,
  scoreLabel,
  seasonLabel,
  seasonSearch,
  statusLabel,
  type AnimeCard as Anime,
} from "@/lib/anime";
import { getHome, surpriseAnime } from "@/lib/kuhi-api";
import { useLibrary } from "@/lib/library";

export const Route = createFileRoute("/")({
  loader: () => getHome(),
  pendingComponent: () => (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <CardSkeleton count={6} />
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : "Não deu para carregar o início."
        }
      />
    </div>
  ),
  component: Home,
});

function Home() {
  const data = Route.useLoaderData();
  const featured = data.featured;

  return (
    <div>
      <YoruBanner />
      {featured ? <Hero anime={featured} /> : null}

      <div className="mx-auto max-w-6xl px-4 pb-8">
        <ContinueRail />

        <Rail
          kicker="No ar"
          title="Em alta agora"
          action={
            <Link
              to="/explorar"
              search={{
                ...exploreDefaults,
                status: "RELEASING",
                sort: "TRENDING_DESC",
              }}
              className="text-sm text-muted"
            >
              Ver tudo
            </Link>
          }
        >
          {data.airing.map((anime) => (
            <div key={anime.id} className="w-36 shrink-0 sm:w-44">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </Rail>

        <Rail
          kicker={seasonLabel(data.seasonName)}
          title={`Temporada ${data.seasonYear}`}
          action={
            <Link
              to="/temporada"
              search={seasonSearch({
                season: data.seasonName as
                  | "WINTER"
                  | "SPRING"
                  | "SUMMER"
                  | "FALL",
                year: data.seasonYear,
              })}
              className="text-sm text-muted"
            >
              Ver temporada
            </Link>
          }
        >
          {data.season.map((anime) => (
            <div key={anime.id} className="w-36 shrink-0 sm:w-44">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </Rail>

        <Rail
          kicker="Notas"
          title="Melhor avaliados"
          action={
            <Link
              to="/explorar"
              search={{
                ...exploreDefaults,
                sort: "SCORE_DESC",
              }}
              className="text-sm text-muted"
            >
              Ver ranking
            </Link>
          }
        >
          {data.top.map((anime) => (
            <div key={anime.id} className="w-36 shrink-0 sm:w-44">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </Rail>

        <Rail
          kicker="Clássicos e hits"
          title="Mais populares"
          action={
            <Link
              to="/explorar"
              search={{
                ...exploreDefaults,
                sort: "POPULARITY_DESC",
              }}
              className="text-sm text-muted"
            >
              Ver tudo
            </Link>
          }
        >
          {data.popular.map((anime) => (
            <div key={anime.id} className="w-36 shrink-0 sm:w-44">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </Rail>

        <Rail
          kicker={seasonLabel(data.nextSeasonName)}
          title={`Chegando em ${data.nextSeasonYear}`}
          action={
            <Link
              to="/temporada"
              search={seasonSearch({
                season: data.nextSeasonName as
                  | "WINTER"
                  | "SPRING"
                  | "SUMMER"
                  | "FALL",
                year: data.nextSeasonYear,
              })}
              className="text-sm text-muted"
            >
              Ver prévia
            </Link>
          }
        >
          {data.upcoming.map((anime) => (
            <div key={anime.id} className="w-36 shrink-0 sm:w-44">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </Rail>
      </div>
    </div>
  );
}

function YoruBanner() {
  return (
    <section className="relative isolate min-h-[430px] overflow-hidden bg-bg sm:min-h-[520px]">
      <img
        src="/yoru-banner.jpg"
        alt="Yoru Animes TV"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/75 to-bg/10" />

      <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/20" />

      <div className="relative mx-auto flex min-h-[430px] max-w-6xl items-center px-4 py-16 sm:min-h-[520px]">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            YORU ANIMES TV
          </p>

          <h1 className="mt-4 font-display text-4xl leading-tight text-fg sm:text-6xl">
            Seu próximo anime começa aqui
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-fg/80 sm:text-base">
            Explore animes, descubra novas histórias e acompanhe seus episódios
            em um só lugar.
          </p>

          <Link
            to="/explorar"
            search={exploreDefaults}
            className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-fg"
          >
            Explorar animes
          </Link>
        </div>
      </div>
    </section>
  );
}

function Hero({ anime }: { anime: Anime }) {
  const score = scoreLabel(anime.score);

  return (
    <section className="relative min-h-96 overflow-hidden">
      {anime.banner ? (
        <img
          src={anime.banner}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/50" />

      <div className="relative mx-auto flex min-h-96 max-w-6xl items-end gap-6 px-4 py-10">
        {anime.cover ? (
          <img
            src={anime.cover}
            alt=""
            referrerPolicy="no-referrer"
            className="poster-ratio hidden w-40 shrink-0 rounded-xl object-cover sm:block"
          />
        ) : null}

        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-widest text-accent uppercase">
            {statusLabel(anime.status)} · {formatLabel(anime.format)}
          </p>

          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-6xl">
            {anime.title}
          </h1>

          {anime.native ? (
            <p className="mt-1 text-sm text-muted">{anime.native}</p>
          ) : null}

          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-fg/90">
            {anime.synopsis}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
            {score ? (
              <span className="font-medium text-fg">{score} / 10</span>
            ) : null}
            {anime.episodes ? <span>{anime.episodes} eps</span> : null}
            {anime.studios[0] ? <span>{anime.studios[0]}</span> : null}
            {anime.nextEpisode ? (
              <span>
                Ep. {anime.nextEpisode.episode} ·{" "}
                {formatAir(anime.nextEpisode.at)}
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {anime.genres.slice(0, 3).map((genre) => (
              <span
                key={genre}
                className="rounded-full bg-surface/80 px-3 py-1 text-xs text-fg"
              >
                {genreLabel(genre)}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/anime/$id"
              params={{ id: String(anime.id) }}
              className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium"
            >
              Abrir ficha
            </Link>

            <WatchControls anime={anime} />
            <SurpriseButton />
          </div>
        </div>
      </div>
    </section>
  );
}

function SurpriseButton() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setMessage(null);

          void surpriseAnime()
            .then((pick) =>
              navigate({
                to: "/anime/$id",
                params: { id: String(pick.id) },
              }),
            )
            .catch((error: unknown) => {
              setMessage(
                error instanceof Error ? error.message : "Tente de novo.",
              );
            })
            .finally(() => setBusy(false));
        }}
        className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm text-muted disabled:opacity-60"
      >
        <Shuffle className="size-4" aria-hidden="true" />
        {busy ? "Sorteando…" : "Surpreenda-me"}
      </button>

      {message ? <p className="mt-1 text-xs text-muted">{message}</p> : null}
    </div>
  );
}

function ContinueRail() {
  const entries = useLibrary((state) => state.entries);

  const watching = Object.values(entries)
    .filter(
      (entry) => entry.status === "vendo" || entry.status === "pausado",
    )
    .sort((a, b) => b.updatedAt - a.updatedAt);

  if (!watching.length) return null;

  return (
    <Rail kicker="Sua lista" title="Continuar">
      {watching.map((entry) => (
        <div key={entry.id} className="w-36 shrink-0 sm:w-44">
          <AnimeCard
            anime={{
              id: entry.id,
              title: entry.title,
              romaji: null,
              native: null,
              cover: entry.cover,
              banner: null,
              score: entry.score,
              episodes: entry.episodes,
              duration: null,
              format: entry.format,
              status: "RELEASING",
              season: null,
              year: null,
              genres: [],
              synopsis: "",
              studios: [],
              nextEpisode: null,
              popularity: 0,
              favourites: 0,
              source: null,
              trailer: null,
            }}
          />

          <p className="mt-1 text-xs text-muted">
            {entry.progress}
            {entry.episodes ? ` / ${entry.episodes}` : ""} eps
          </p>
        </div>
      ))}
    </Rail>
  );
}
