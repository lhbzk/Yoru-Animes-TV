import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ErrorState } from "@/components/media";
import { scoreLabel } from "@/lib/anime";
import { getSchedule } from "@/lib/anilist-api";

export const Route = createFileRoute("/agenda")({
  validateSearch: (search) => {
    const week = Number((search as { week?: unknown }).week ?? 0);
    return { week: Number.isFinite(week) ? Math.min(8, Math.max(-8, Math.trunc(week))) : 0 };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getSchedule({ data: deps }),
  head: () => ({ meta: [{ title: "Agenda · Yoru" }] }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ErrorState message={error instanceof Error ? error.message : "Não deu para carregar a agenda."} />
    </div>
  ),
  component: AgendaPage,
});

function AgendaPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const fallback = data.days.some((day) => day.key === data.todayKey) ? data.todayKey : (data.days[0]?.key ?? "");
  const [pick, setPick] = useState({ week: search.week, day: fallback });
  const dayKey = pick.week === search.week ? pick.day : fallback;
  const selected = data.days.find((day) => day.key === dayKey) ?? data.days[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-medium tracking-widest text-accent uppercase">Horário de Brasília</p>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">Agenda da semana</h1>
        <div className="flex gap-2">
          <Link
            to="/agenda"
            search={{ week: search.week - 1 }}
            disabled={search.week <= -8}
            className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm"
          >
            Semana anterior
          </Link>
          <Link
            to="/agenda"
            search={{ week: search.week + 1 }}
            disabled={search.week >= 8}
            className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm"
          >
            Próxima
          </Link>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">
        {search.week === 0 ? "Esta semana." : search.week > 0 ? "Semanas à frente." : "Semanas anteriores."}{" "}
        Toque num dia para ver o que estreia.
      </p>

      <div className="mt-5 grid grid-cols-7 gap-1" role="tablist" aria-label="Dias">
        {data.days.map((day) => {
          const on = day.key === selected?.key;
          return (
            <button
              key={day.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setPick({ week: search.week, day: day.key })}
              className={
                "flex h-16 flex-col items-center justify-center rounded-xl text-xs capitalize " +
                (on ? "bg-accent text-accent-fg" : "bg-surface text-muted")
              }
            >
              <span>{day.weekday.replace(".", "")}</span>
              <span className="text-sm font-medium">{day.day}</span>
            </button>
          );
        })}
      </div>

      {selected ? (
        <section className="mt-6">
          <h2 className="font-display text-2xl capitalize">{selected.full}</h2>
          {selected.items.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {selected.items.map((item) => (
                <li key={item.key}>
                  <Link to="/anime/$id" params={{ id: String(item.mediaId) }} className="flex items-center gap-3 py-3">
                    <time className="w-14 shrink-0 text-sm text-muted">{item.time}</time>
                    {item.cover ? (
                      <img
                        src={item.cover}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-16 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-16 w-12 rounded-lg bg-surface-2" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted">
                        Episódio {item.episode}
                        {scoreLabel(item.score) ? ` · ${scoreLabel(item.score)}` : ""}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">Nenhum episódio catalogado nesse dia.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
