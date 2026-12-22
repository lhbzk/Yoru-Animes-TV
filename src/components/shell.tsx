
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bookmark,
  CalendarDays,
  Compass,
  Search,
  SunMedium,
  Tv,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { exploreDefaults, seasonSearch, type ExploreSearch } from "@/lib/anime";
import { useLibrary } from "@/lib/library";

const NAV = [
  { to: "/", label: "Início", icon: Tv },
  { to: "/explorar", label: "Explorar", icon: Compass },
  { to: "/temporada", label: "Temporada", icon: SunMedium },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/lista", label: "Lista", icon: Bookmark },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    void useLibrary.persist.rehydrate();
  }, []);

  return (
    <div className="flex min-h-dvh flex-col pb-16 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link to="/" className="flex shrink-0 items-center">
            <img
              src="/yoru-logo.webp"
              alt="Yoru"
              className="h-12 w-28 object-contain object-left"
            />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {NAV.slice(1).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                label={item.label}
                active={isActive(pathname, item.to)}
              />
            ))}
          </nav>

          <div className="ml-auto hidden w-full max-w-xs md:block">
            <SearchForm />
          </div>

          <Link
            to="/explorar"
            search={exploreDefaults}
            className="ml-auto grid size-11 place-items-center rounded-full text-fg md:hidden"
            aria-label="Buscar"
          >
            <Search className="size-5" />
          </Link>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="mt-16 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <img
            src="/yoru-logo.webp"
            alt="Yoru"
            className="h-12 w-28 object-contain object-left"
          />
          <p>A sua experiência de animes em um só lugar.</p>
        </div>
      </footer>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-bg/95 backdrop-blur md:hidden"
        aria-label="Principal"
      >
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.to);

          return (
            <Link
              key={item.to}
              to={item.to}
              search={
                item.to === "/explorar"
                  ? exploreDefaults
                  : item.to === "/temporada"
                    ? seasonSearch()
                    : item.to === "/agenda"
                      ? { week: 0 }
                      : undefined
              }
              className={
                "flex h-16 flex-col items-center justify-center gap-1 text-xs " +
                (active ? "text-accent" : "text-muted")
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function NavLink({
  to,
  label,
  active,
}: {
  to: (typeof NAV)[number]["to"];
  label: string;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      search={
        to === "/explorar"
          ? exploreDefaults
          : to === "/temporada"
            ? seasonSearch()
            : to === "/agenda"
              ? { week: 0 }
              : undefined
      }
      className={
        "rounded-full px-3 py-2 text-sm " +
        (active ? "bg-surface text-fg" : "text-muted")
      }
    >
      {label}
    </Link>
  );
}

function isActive(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function SearchForm() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();

    const search: ExploreSearch = {
      ...exploreDefaults,
      q: q.trim(),
      sort: q.trim() ? "POPULARITY_DESC" : "TRENDING_DESC",
    };

    void navigate({ to: "/explorar", search });
  }

  return (
    <form onSubmit={onSubmit} className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Buscar anime"
        aria-label="Buscar anime"
        className="h-11 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-sm text-fg outline-none placeholder:text-muted"
      />
    </form>
  );
}
