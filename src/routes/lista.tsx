import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { exploreDefaults, formatLabel, scoreLabel } from "@/lib/anime";
import { WATCH_STATUSES, useLibrary, watchLabel, type WatchStatus } from "@/lib/library";

export const Route = createFileRoute("/lista")({
  head: () => ({ meta: [{ title: "Minha lista · Yoru" }] }),
  component: ListPage,
});

function ListPage() {
  const entries = useLibrary((state) => state.entries);
  const [filter, setFilter] = useState<WatchStatus | "todos">("todos");
  const all = Object.values(entries).sort((a, b) => b.updatedAt - a.updatedAt);
  const visible = filter === "todos" ? all : all.filter((entry) => entry.status === filter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-medium tracking-widest text-accent uppercase">Neste aparelho</p>
      <h1 className="font-display text-4xl leading-tight sm:text-5xl">Minha lista</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        O que você quer ver, está vendo ou já largou. Não sincroniza com outra conta — fica salvo no navegador.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <FilterChip on={filter === "todos"} onClick={() => setFilter("todos")} label={`Tudo · ${all.length}`} />
        {WATCH_STATUSES.map((status) => {
          const count = all.filter((entry) => entry.status === status.id).length;
          return (
            <FilterChip
              key={status.id}
              on={filter === status.id}
              onClick={() => setFilter(status.id)}
              label={`${status.label} · ${count}`}
            />
          );
        })}
      </div>

      {visible.length ? (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {visible.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 py-3">
              <Link to="/anime/$id" params={{ id: String(entry.id) }} className="shrink-0">
                {entry.cover ? (
                  <img src={entry.cover} alt="" referrerPolicy="no-referrer" className="h-20 w-14 rounded-lg object-cover" />
                ) : (
                  <div className="h-20 w-14 rounded-lg bg-surface-2" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link to="/anime/$id" params={{ id: String(entry.id) }} className="line-clamp-2 text-sm font-medium">
                  {entry.title}
                </Link>
                <p className="mt-1 text-xs text-muted">
                  {watchLabel(entry.status)} · {formatLabel(entry.format)}
                  {scoreLabel(entry.score) ? ` · ${scoreLabel(entry.score)}` : ""}
                </p>
                <p className="text-xs text-muted">
                  Progresso {entry.progress}
                  {entry.episodes ? ` / ${entry.episodes}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-surface px-5 py-10 text-center">
          <h2 className="font-display text-3xl">Lista vazia</h2>
          <p className="mt-2 text-sm text-muted">Abra um anime e marque como quero ver.</p>
          <Link
            to="/explorar"
            search={exploreDefaults}
            className="mt-5 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg"
          >
            Explorar catálogo
          </Link>
        </div>
      )}
    </div>
  );
}

function FilterChip({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "inline-flex h-10 items-center rounded-full px-3 text-sm " +
        (on ? "bg-accent text-accent-fg" : "bg-surface text-muted")
      }
    >
      {label}
    </button>
  );
}
