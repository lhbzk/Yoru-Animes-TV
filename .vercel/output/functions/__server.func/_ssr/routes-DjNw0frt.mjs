import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Yt as require_react, b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Shuffle } from "../_libs/lucide-react.mjs";
import { c as AnimeCard, h as useLibrary, o as Route$5, p as Rail, s as surpriseAnime } from "./router-BJw9EV18.mjs";
import { t as WatchControls } from "./watch-controls-BhADyBN9.mjs";
import { _ as seasonSearch, c as formatLabel, g as seasonLabel, h as scoreLabel, l as genreLabel, o as exploreDefaults, s as formatAir, x as statusLabel } from "./anime-sgUVNdyp.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DjNw0frt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	const data = Route$5.useLoaderData();
	const featured = data.featured;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, { anime: featured }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContinueRail, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {
				kicker: "No ar",
				title: "Em alta agora",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/explorar",
					search: {
						...exploreDefaults,
						status: "RELEASING",
						sort: "TRENDING_DESC"
					},
					className: "text-sm text-muted",
					children: "Ver tudo"
				}),
				children: data.airing.map((anime) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-36 shrink-0 sm:w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime })
				}, anime.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {
				kicker: seasonLabel(data.seasonName),
				title: `Temporada ${data.seasonYear}`,
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/temporada",
					search: seasonSearch({
						season: data.seasonName,
						year: data.seasonYear
					}),
					className: "text-sm text-muted",
					children: "Ver temporada"
				}),
				children: data.season.map((anime) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-36 shrink-0 sm:w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime })
				}, anime.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {
				kicker: "Notas",
				title: "Melhor avaliados",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/explorar",
					search: {
						...exploreDefaults,
						sort: "SCORE_DESC"
					},
					className: "text-sm text-muted",
					children: "Ver ranking"
				}),
				children: data.top.map((anime) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-36 shrink-0 sm:w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime })
				}, anime.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {
				kicker: "Clássicos e hits",
				title: "Mais populares",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/explorar",
					search: {
						...exploreDefaults,
						sort: "POPULARITY_DESC"
					},
					className: "text-sm text-muted",
					children: "Ver tudo"
				}),
				children: data.popular.map((anime) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-36 shrink-0 sm:w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime })
				}, anime.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {
				kicker: seasonLabel(data.nextSeasonName),
				title: `Chegando em ${data.nextSeasonYear}`,
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/temporada",
					search: seasonSearch({
						season: data.nextSeasonName,
						year: data.nextSeasonYear
					}),
					className: "text-sm text-muted",
					children: "Ver prévia"
				}),
				children: data.upcoming.map((anime) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-36 shrink-0 sm:w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime })
				}, anime.id))
			})
		]
	})] });
}
function Hero({ anime }) {
	const score = scoreLabel(anime.score);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative min-h-96 overflow-hidden",
		children: [
			anime.banner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: anime.banner,
				alt: "",
				referrerPolicy: "no-referrer",
				className: "absolute inset-0 h-full w-full object-cover"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/20" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/50" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto flex min-h-96 max-w-6xl items-end gap-6 px-4 py-10",
				children: [anime.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: anime.cover,
					alt: "",
					referrerPolicy: "no-referrer",
					className: "poster-ratio hidden w-40 shrink-0 rounded-xl object-cover sm:block"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-medium tracking-widest text-accent uppercase",
							children: [
								statusLabel(anime.status),
								" · ",
								formatLabel(anime.format)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 font-display text-4xl leading-tight sm:text-6xl",
							children: anime.title
						}),
						anime.native ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: anime.native
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 line-clamp-3 text-sm leading-relaxed text-fg/90",
							children: anime.synopsis
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-center gap-2 text-sm text-muted",
							children: [
								score ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-medium text-fg",
									children: [score, " / 10"]
								}) : null,
								anime.episodes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [anime.episodes, " eps"] }) : null,
								anime.studios[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: anime.studios[0] }) : null,
								anime.nextEpisode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Ep. ",
									anime.nextEpisode.episode,
									" · ",
									formatAir(anime.nextEpisode.at)
								] }) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: anime.genres.slice(0, 3).map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-surface/80 px-3 py-1 text-xs text-fg",
								children: genreLabel(genre)
							}, genre))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/anime/$id",
									params: { id: String(anime.id) },
									className: "inline-flex h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium",
									children: "Abrir ficha"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WatchControls, { anime }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurpriseButton, {})
							]
						})
					]
				})]
			})
		]
	});
}
function SurpriseButton() {
	const navigate = useNavigate();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		disabled: busy,
		onClick: () => {
			setBusy(true);
			setMessage(null);
			surpriseAnime().then((pick) => navigate({
				to: "/anime/$id",
				params: { id: String(pick.id) }
			})).catch((error) => {
				setMessage(error instanceof Error ? error.message : "Tente de novo.");
			}).finally(() => setBusy(false));
		},
		className: "inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm text-muted disabled:opacity-60",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, {
			className: "size-4",
			"aria-hidden": "true"
		}), busy ? "Sorteando…" : "Surpreenda-me"]
	}), message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 text-xs text-muted",
		children: message
	}) : null] });
}
function ContinueRail() {
	const entries = useLibrary((state) => state.entries);
	const watching = Object.values(entries).filter((entry) => entry.status === "vendo" || entry.status === "pausado").sort((a, b) => b.updatedAt - a.updatedAt);
	if (!watching.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {
		kicker: "Sua lista",
		title: "Continuar",
		children: watching.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-36 shrink-0 sm:w-44",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime: {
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
				trailer: null
			} }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted",
				children: [
					entry.progress,
					entry.episodes ? ` / ${entry.episodes}` : "",
					" eps"
				]
			})]
		}, entry.id))
	});
}
export { Home as component };
