
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  CardSkeleton,
  ErrorState,
  GenreChips,
  PageJump,
  PosterGrid,
} from "@/components/media";
import {
  FORMATS,
  SORTS,
  STATUSES,
  formatLabel,
  parseExplore,
  sortLabel,
  statusLabel,
  type ExploreSearch,
  type FormatFilter,
} from "@/lib/anime";
import { browseAnime } from "@/lib/kuhi-api";

export const Route = createFileRoute("/explorar")({
  validateSearch: (search) =>
    parseExplore(search as Record<string, unknown>),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => browseAnime({ data: deps }),
  head: ({ match }) => ({
    meta: [
      {
        title: match.search.q
          ? `Busca: ${match.search.q} · Yoru`
          : "Explorar · Yoru",
      },
    ],
  }),
  pendingComponent: () => (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <CardSkeleton />
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : "Não deu para carregar a busca."
        }
      />
    </div>
  ),
  component: ExplorePage,
});

function ExplorePage() {
  const search = Route.useSearch();
  const { media, info } = Route.useLoaderData();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(search.q);
  const [syncedQuery, setSyncedQuery] = useState(search.q);

  if (search.q !== syncedQuery) {
    setSyncedQuery(search.q);
    setDraft(search.q);
  }

  function go(patch: Partial<ExploreSearch>) {
    void navigate({
      to: "/explorar",
      search: {
        ...search,
        ...patch,
        page: patch.page ?? 1,
      },
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-medium tracking-widest text-accent uppercase">
        Catálogo
      </p>

      <h1 className="font-display text-4xl leading-tight sm:text-5xl">
        Explorar
      </h1>

      <p className="mt-2 max-w-xl text-sm text-muted">
        {info.total.toLocaleString("pt-BR")} títulos
        {search.q ? ` para “${search.q}”` : ""}.
      </p>

      <form
        className="mt-6 md:hidden"
        onSubmit={(event) => {
          event.preventDefault();

          go({
            q: draft.trim(),
            sort: draft.trim()
              ? "POPULARITY_DESC"
              : search.sort,
            page: 1,
          });
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Buscar anime"
          aria-label="Buscar anime"
          className="h-11 w-full rounded-full border border-line bg-surface px-4 text-sm"
        />
      </form>

      <div className="mt-5">
        <GenreChips
          active={search.genre}
          makeSearch={(genre) => ({
            ...search,
            genre,
            page: 1,
          })}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <FilterField
          label="Formato"
          value={search.format}
          onChange={(format) =>
            go({ format: format as FormatFilter })
          }
          options={FORMATS.map((value) => ({
            value,
            label:
              value === "ALL"
                ? "Todos os formatos"
                : formatLabel(value),
          }))}
        />

        <FilterField
          label="Estado"
          value={search.status}
          onChange={(status) =>
            go({
              status: status as ExploreSearch["status"],
            })
          }
          options={STATUSES.map((value) => ({
            value,
            label:
              value === "ALL"
                ? "Qualquer estado"
                : statusLabel(value),
          }))}
        />

        <FilterField
          label="Ordem"
          value={search.sort}
          onChange={(sort) =>
            go({ sort: sort as ExploreSearch["sort"] })
          }
          options={SORTS.map((value) => ({
            value,
            label: sortLabel(value),
          }))}
        />
      </div>

      <div className="mt-8">
        <PosterGrid anime={media} />
      </div>

      <PageJump
        page={info.currentPage}
        lastPage={info.lastPage}
        hasNextPage={info.hasNextPage}
        to="/explorar"
        search={search}
      />
    </div>
  );
}

function FilterField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block text-xs text-muted">
      {label}

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
