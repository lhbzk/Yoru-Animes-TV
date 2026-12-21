import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  formatLabel,
  genreLabel,
  scoreLabel,
  type AnimeCard,
  type ExploreSearch,
  type SeasonSearch,
} from "@/lib/anime";

export function AnimeCard({ anime }: { anime: AnimeCard }) {
  const score = scoreLabel(anime.score);
  return (
    <Link to="/anime/$id" params={{ id: String(anime.id) }} className="group block">
      <div className="relative overflow-hidden rounded-xl bg-surface-2">
        {anime.cover ? (
          <img
            src={anime.cover}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="poster-ratio w-full object-cover transition duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="poster-ratio w-full bg-surface-2" />
        )}
        {score ? (
          <span className="absolute top-2 left-2 rounded-full bg-bg/90 px-2 py-1 text-xs font-medium text-fg">
            {score}
          </span>
        ) : null}
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm leading-snug font-medium">{anime.title}</h3>
      <p className="mt-1 text-xs text-muted">
        {formatLabel(anime.format)}
        {anime.year ? ` · ${anime.year}` : ""}
      </p>
    </Link>
  );
}

export function Rail({
  kicker,
  title,
  action,
  children,
}: {
  kicker: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-accent uppercase">{kicker}</p>
          <h2 className="font-display text-3xl leading-tight">{title}</h2>
        </div>
        {action}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">{children}</div>
    </section>
  );
}

export function PosterGrid({ anime }: { anime: AnimeCard[] }) {
  if (!anime.length) {
    return <EmptyState title="Nada por aqui" body="Tente outro filtro ou um nome diferente." />;
  }
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
      {anime.map((item) => (
        <li key={item.id}>
          <AnimeCard anime={item} />
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-5 py-10 text-center">
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-5 py-10">
      <h2 className="font-display text-3xl">Não deu para carregar</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
    </div>
  );
}

export function CardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="animate-pulse">
          <div className="poster-ratio rounded-xl bg-surface-2" />
          <div className="mt-2 h-3 w-3/4 rounded-full bg-surface-2" />
        </div>
      ))}
    </div>
  );
}

export function PageJump({
  page,
  lastPage,
  hasNextPage,
  search,
  to,
}: {
  page: number;
  lastPage: number;
  hasNextPage: boolean;
  to: "/explorar" | "/temporada";
  search: ExploreSearch | SeasonSearch;
}) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3">
      <Link
        to={to}
        search={{ ...search, page: Math.max(1, page - 1) }}
        aria-disabled={page <= 1}
        className={
          "inline-flex h-11 items-center rounded-full border border-line px-4 text-sm " +
          (page <= 1 ? "pointer-events-none text-muted" : "text-fg")
        }
      >
        Anterior
      </Link>
      <p className="text-sm text-muted">
        Página {page}
        {lastPage > 1 ? ` de ${lastPage}` : ""}
      </p>
      <Link
        to={to}
        search={{ ...search, page: page + 1 }}
        aria-disabled={!hasNextPage}
        className={
          "inline-flex h-11 items-center rounded-full border border-line px-4 text-sm " +
          (!hasNextPage ? "pointer-events-none text-muted" : "text-fg")
        }
      >
        Próxima
      </Link>
    </div>
  );
}

export function GenreChips({ active, makeSearch }: { active: string; makeSearch: (genre: string) => ExploreSearch }) {
  const genres = ["Action", "Comedy", "Drama", "Fantasy", "Romance", "Slice of Life", "Sports", "Mystery"] as const;
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
      <Link
        to="/explorar"
        search={makeSearch("")}
        className={
          "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm " +
          (active === "" ? "bg-accent text-accent-fg" : "bg-surface text-muted")
        }
      >
        Todos
      </Link>
      {genres.map((genre) => (
        <Link
          key={genre}
          to="/explorar"
          search={makeSearch(genre)}
          className={
            "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm " +
            (active === genre ? "bg-accent text-accent-fg" : "bg-surface text-muted")
          }
        >
          {genreLabel(genre)}
        </Link>
      ))}
    </div>
  );
}
