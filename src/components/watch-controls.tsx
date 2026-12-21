import { Minus, Plus, Trash2 } from "lucide-react";
import type { AnimeCard } from "@/lib/anime";
import { WATCH_STATUSES, useLibrary, type WatchStatus } from "@/lib/library";

type Seed = Pick<AnimeCard, "id" | "title" | "cover" | "score" | "episodes" | "format">;

export function WatchControls({ anime }: { anime: Seed }) {
  const entry = useLibrary((state) => state.entries[String(anime.id)]);
  const save = useLibrary((state) => state.save);
  const setStatus = useLibrary((state) => state.setStatus);
  const setProgress = useLibrary((state) => state.setProgress);
  const remove = useLibrary((state) => state.remove);

  if (!entry) {
    return (
      <button
        type="button"
        onClick={() => save(anime, "quero")}
        className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg"
      >
        Quero ver
      </button>
    );
  }

  const total = entry.episodes;
  const pct = total ? Math.min(100, Math.round((entry.progress / total) * 100)) : 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {WATCH_STATUSES.map((status) => (
          <button
            key={status.id}
            type="button"
            onClick={() => setStatus(anime.id, status.id as WatchStatus)}
            className={
              "inline-flex h-10 items-center rounded-full px-3 text-sm " +
              (entry.status === status.id ? "bg-accent text-accent-fg" : "bg-surface text-muted")
            }
          >
            {status.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Menos um episódio"
          onClick={() => setProgress(anime.id, entry.progress - 1)}
          className="grid size-11 place-items-center rounded-full border border-line bg-surface"
        >
          <Minus className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            {entry.progress}
            {total ? ` / ${total}` : ""} episódios
          </p>
          {total ? (
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
            </div>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="Mais um episódio"
          onClick={() => setProgress(anime.id, entry.progress + 1)}
          className="grid size-11 place-items-center rounded-full border border-line bg-surface"
        >
          <Plus className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Tirar da lista"
          onClick={() => remove(anime.id)}
          className="grid size-11 place-items-center rounded-full border border-line text-muted"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}
