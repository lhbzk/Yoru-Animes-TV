import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as PageJump, f as PosterGrid, r as Route$1 } from "./router-BJw9EV18.mjs";
import { _ as seasonSearch, a as currentSeason, g as seasonLabel, n as SEASONS } from "./anime-sgUVNdyp.mjs";
// node_modules/.nitro/vite/services/ssr/assets/temporada-C-DxlyVy.js
var import_jsx_runtime = require_jsx_runtime();
function SeasonPage() {
	const search = Route$1.useSearch();
	const { media, info } = Route$1.useLoaderData();
	const now = currentSeason();
	const years = Array.from({ length: now.year + 1 - 1998 + 1 }, (_, index) => now.year + 1 - index);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-accent uppercase",
				children: "Calendário"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "font-display text-4xl leading-tight sm:text-5xl",
				children: [
					seasonLabel(search.season),
					" ",
					search.year
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [info.total.toLocaleString("pt-BR"), " animes nesta temporada."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 flex flex-wrap gap-2",
				children: SEASONS.map((season) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/temporada",
					search: seasonSearch({
						season,
						year: search.year,
						page: 1
					}),
					className: "inline-flex h-10 items-center rounded-full px-4 text-sm " + (search.season === season ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
					children: seasonLabel(season)
				}, season))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "no-scrollbar mt-3 -mx-4 flex gap-2 overflow-x-auto px-4",
				children: years.map((year) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/temporada",
					search: seasonSearch({
						season: search.season,
						year,
						page: 1
					}),
					className: "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm " + (search.year === year ? "bg-fg text-bg" : "bg-surface text-muted"),
					children: year
				}, year))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PosterGrid, { anime: media })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageJump, {
				page: info.currentPage,
				lastPage: info.lastPage,
				hasNextPage: info.hasNextPage,
				to: "/temporada",
				search
			})
		]
	});
}
export { SeasonPage as component };
