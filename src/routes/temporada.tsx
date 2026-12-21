import { Link, createFileRoute } from "@tanstack/react-router";
import { CardSkeleton, ErrorState, PageJump, PosterGrid } from "@/components/media";
import { SEASONS, currentSeason, parseSeason, seasonLabel, seasonSearch, type SeasonName } from "@/lib/anime";
import { browseSeason } from "@/lib/anilist-api";

export const Route = createFileRoute("/temporada")({
  validateSearch: (search) => parseSeason(search as Record<string, unknown>),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => browseSeason({ data: deps }),
  head: () => ({ meta: [{ title: "Temporada · Yoru" }] }),
  pendingComponent: () => (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <CardSkeleton />
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState message={error instanceof Error ? error.message : "Não deu para carregar a temporada."} />
    </div>
  ),
  component: SeasonPage,
});

function SeasonPage() {
  const search = Route.useSearch();
  const { media, info } = Route.useLoaderData();
  const now = currentSeason();
  const years = Array.from({ length: now.year + 1 - 1998 + 1 }, (_, index) => now.year + 1 - index);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-medium tracking-widest text-accent uppercase">Calendário</p>
      <h1 className="font-display text-4xl leading-tight sm:text-5xl">
        {seasonLabel(search.season)} {search.year}
      </h1>
      <p className="mt-2 text-sm text-muted">{info.total.toLocaleString("pt-BR")} animes nesta temporada.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {SEASONS.map((season) => (
          <Link
            key={season}
            to="/temporada"
            search={seasonSearch({ season, year: search.year, page: 1 })}
            className={
              "inline-flex h-10 items-center rounded-full px-4 text-sm " +
              (search.season === season ? "bg-accent text-accent-fg" : "bg-surface text-muted")
            }
          >
            {seasonLabel(season)}
          </Link>
        ))}
      </div>
      <div className="no-scrollbar mt-3 -mx-4 flex gap-2 overflow-x-auto px-4">
        {years.map((year) => (
          <Link
            key={year}
            to="/temporada"
            search={seasonSearch({ season: search.season as SeasonName, year, page: 1 })}
            className={
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm " +
              (search.year === year ? "bg-fg text-bg" : "bg-surface text-muted")
            }
          >
            {year}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <PosterGrid anime={media} />
      </div>
      <PageJump
        page={info.currentPage}
        lastPage={info.lastPage}
        hasNextPage={info.hasNextPage}
        to="/temporada"
        search={search}
      />
    </div>
  );
}
