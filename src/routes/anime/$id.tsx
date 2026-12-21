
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
import { getAnime } from "@/lib/anilist-api";

export const Route = createFileRoute("/anime/$id")({
  loader: async ({ params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) throw notFound();
    const anime = await getAnime({ data: { id } });
    if (!anime) throw notFound();
    return anime;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.title} · Yoru` : "Anime · Yoru" }],
  }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState message={error instanceof Error ? error.message : "Não deu para abrir este anime."} />
    </div>
  ),
  notFoundComponent: AnimeMissing,
  component: AnimePage,
});

function AnimeMissing() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Esse anime não está no catálogo</h1>
      <p className="mt-2 text-sm text-muted">O título não existe ou não entra na seleção do Yoru.</p>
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
  const when = [seasonLabel(anime.season), anime.year].filter(Boolean).join(" ");

  return (
    <div>
      <section className="relative min-h-72 overflow-hidden">
        {anime.banner ? (
          <img src={anime.banner} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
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
            <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{anime.title}</h1>
            {anime.romaji && anime.romaji !== anime.title ? (
              <p className="mt-1 text-sm text-muted">{anime.romaji}</p>
            ) : null}
            {anime.native ? <p className="text-sm text-muted">{anime.native}</p> : null}
            <div className="mt-4 flex items-end gap-2">
              <span className="font-display text-5xl leading-none">{score ?? "—"}</span>
              <span className="mb-1 text-sm text-muted">{score ? "/ 10" : "sem nota"}</span>
            </div>
            <p className="mt-2 text-sm text-muted">
              {anime.popularity.toLocaleString("pt-BR")} membros · {anime.favourites.toLocaleString("pt-BR")} favoritos
            </p>
            {anime.nextEpisode ? (
              <p className="mt-3 text-sm">
                Próximo episódio {anime.nextEpisode.episode} · {formatAir(anime.nextEpisode.at)}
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
            {anime.characters.length ? (
              <section>
                <h2 className="font-display text-3xl">Personagens</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {anime.characters.map((character) => (
                    <li key={character.id} className="flex gap-3 rounded-xl bg-surface p-3">
                      {character.image ? (
                        <img
                          src={character.image}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="size-14 rounded-full object-cover"
                        />
                      ) : (
                        <div className="size-14 rounded-full bg-surface-2" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{character.name}</p>
                        <p className="text-xs text-muted">{roleLabel(character.role)}</p>
                        {character.actor ? <p className="truncate text-xs text-muted">{character.actor}</p> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
          <aside className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              <Fact label="Episódios" value={anime.episodes ? String(anime.episodes) : "—"} />
              <Fact label="Duração" value={anime.duration ? `${anime.duration} min` : "—"} />
              <Fact label="Temporada" value={when || "—"} />
              <Fact label="Fonte" value={sourceLabel(anime.source)} />
              <Fact label="Estúdio" value={anime.studios.join(", ") || "—"} />
              <Fact label="Formato" value={formatLabel(anime.format)} />
            </dl>
            {anime.genres.length ? (
              <div className="flex flex-wrap gap-2">
                {anime.genres.map((genre) => (
                  <Link
                    key={genre}
                    to="/explorar"
                    search={{ q: "", page: 1, format: "ALL", status: "ALL", sort: "TRENDING_DESC", genre }}
                    className="inline-flex h-9 items-center rounded-full bg-surface px-3 text-xs"
                  >
                    {genreLabel(genre)}
                  </Link>
                ))}
              </div>
            ) : null}
            {anime.tags.length ? (
              <p className="text-xs leading-relaxed text-muted">{anime.tags.join(" · ")}</p>
            ) : null}
            {anime.streams.length ? (
              <div>
                <h2 className="text-sm font-medium">Links citados no AniList</h2>
                <ul className="mt-2 space-y-2">
                  {anime.streams.map((stream) => (
                    <li key={stream.site}>
                      <a
                        href={stream.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-accent underline"
                      >
                        {stream.site}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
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

        {anime.relations.length ? (
          <section className="mt-10">
            <h2 className="font-display text-3xl">Relacionados</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {anime.relations.map((relation) => (
                <li key={`${relation.relation}-${relation.id}`}>
                  <Link to="/anime/$id" params={{ id: String(relation.id) }} className="block">
                    {relation.cover ? (
                      <img
                        src={relation.cover}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="poster-ratio w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="poster-ratio rounded-xl bg-surface-2" />
                    )}
                    <p className="mt-2 text-xs tracking-widest text-accent uppercase">
                      {relationLabel(relation.relation)}
                    </p>
                    <p className="line-clamp-2 text-sm">{relation.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {anime.recommendations.length ? (
          <section className="mt-10">
            <h2 className="font-display text-3xl">Quem gostou também viu</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {anime.recommendations.map((item) => (
                <li key={item.id}>
                  <Link to="/anime/$id" params={{ id: String(item.id) }} className="block">
                    {item.cover ? (
                      <img src={item.cover} alt="" referrerPolicy="no-referrer" className="poster-ratio w-full rounded-xl object-cover" />
                    ) : (
                      <div className="poster-ratio rounded-xl bg-surface-2" />
                    )}
                    <p className="mt-2 line-clamp-2 text-sm">{item.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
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

function Synopsis({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  if (!text) return <p className="mt-3 text-sm text-muted">Sem sinopse cadastrada.</p>;
  const long = text.length > 460;
  const shown = !long || open ? text : `${text.slice(0, 460).trimEnd()}…`;
  return (
    <div className="mt-3">
      <p className="text-base leading-relaxed whitespace-pre-line">{shown}</p>
      {long ? (
        <button type="button" onClick={() => setOpen((value) => !value)} className="mt-2 text-sm text-accent">
          {open ? "Recolher" : "Ler mais"}
        </button>
      ) : null}
    </div>
  );
}
