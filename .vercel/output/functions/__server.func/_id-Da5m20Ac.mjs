import { r as __toESM } from "./_runtime.mjs";
import { S as require_jsx_runtime, Yt as require_react, y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { t as WatchControls } from "./_ssr/watch-controls-BhADyBN9.mjs";
import { b as sourceLabel, c as formatLabel, g as seasonLabel, h as scoreLabel, l as genreLabel, m as roleLabel, p as relationLabel, s as formatAir, x as statusLabel } from "./_ssr/anime-sgUVNdyp.mjs";
import { n as Route } from "./_ssr/router-BJw9EV18.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_id-Da5m20Ac.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AnimePage() {
	const anime = Route.useLoaderData();
	const score = scoreLabel(anime.score);
	const when = [seasonLabel(anime.season), anime.year].filter(Boolean).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative min-h-72 overflow-hidden",
		children: [anime.banner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: anime.banner,
			alt: "",
			referrerPolicy: "no-referrer",
			className: "absolute inset-0 h-full w-full object-cover"
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" })]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto -mt-28 max-w-6xl px-4 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 md:grid-cols-[12rem_minmax(0,1fr)]",
				children: [anime.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: anime.cover,
					alt: "",
					referrerPolicy: "no-referrer",
					className: "poster-ratio w-40 rounded-xl object-cover md:w-full"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "poster-ratio w-40 rounded-xl bg-surface-2 md:w-full" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-medium tracking-widest text-accent uppercase",
						children: [
							formatLabel(anime.format),
							" · ",
							statusLabel(anime.status)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl leading-tight sm:text-5xl",
						children: anime.title
					}),
					anime.romaji && anime.romaji !== anime.title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: anime.romaji
					}) : null,
					anime.native ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: anime.native
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex items-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-5xl leading-none",
							children: score ?? "—"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 text-sm text-muted",
							children: score ? "/ 10" : "sem nota"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							anime.popularity.toLocaleString("pt-BR"),
							" membros · ",
							anime.favourites.toLocaleString("pt-BR"),
							" favoritos"
						]
					}),
					anime.nextEpisode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm",
						children: [
							"Próximo episódio ",
							anime.nextEpisode.episode,
							" · ",
							formatAir(anime.nextEpisode.at)
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WatchControls, { anime })
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl",
							children: "Sinopse"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Synopsis, { text: anime.synopsis })] }),
						anime.trailer?.site === "youtube" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl",
							children: "Trailer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 aspect-video overflow-hidden rounded-xl bg-surface",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
								className: "h-full w-full",
								src: `https://www.youtube-nocookie.com/embed/${anime.trailer.id}`,
								title: `Trailer de ${anime.title}`,
								allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
								allowFullScreen: true
							})
						})] }) : null,
						anime.characters.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl",
							children: "Personagens"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 grid gap-3 sm:grid-cols-2",
							children: anime.characters.map((character) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-3 rounded-xl bg-surface p-3",
								children: [character.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: character.image,
									alt: "",
									referrerPolicy: "no-referrer",
									className: "size-14 rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-14 rounded-full bg-surface-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-sm font-medium",
											children: character.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted",
											children: roleLabel(character.role)
										}),
										character.actor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-xs text-muted",
											children: character.actor
										}) : null
									]
								})]
							}, character.id))
						})] }) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "grid grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Episódios",
									value: anime.episodes ? String(anime.episodes) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Duração",
									value: anime.duration ? `${anime.duration} min` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Temporada",
									value: when || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Fonte",
									value: sourceLabel(anime.source)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Estúdio",
									value: anime.studios.join(", ") || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Formato",
									value: formatLabel(anime.format)
								})
							]
						}),
						anime.genres.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: anime.genres.map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/explorar",
								search: {
									q: "",
									page: 1,
									format: "ALL",
									status: "ALL",
									sort: "TRENDING_DESC",
									genre
								},
								className: "inline-flex h-9 items-center rounded-full bg-surface px-3 text-xs",
								children: genreLabel(genre)
							}, genre))
						}) : null,
						anime.tags.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs leading-relaxed text-muted",
							children: anime.tags.join(" · ")
						}) : null,
						anime.streams.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Links citados no AniList"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-2",
							children: anime.streams.map((stream) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: stream.url,
								target: "_blank",
								rel: "noreferrer",
								className: "text-sm text-accent underline",
								children: stream.site
							}) }, stream.site))
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `https://anilist.co/anime/${anime.id}`,
							target: "_blank",
							rel: "noreferrer",
							className: "inline-flex text-sm text-muted underline",
							children: "Abrir no AniList"
						})
					]
				})]
			}),
			anime.relations.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "Relacionados"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6",
					children: anime.relations.map((relation) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/anime/$id",
						params: { id: String(relation.id) },
						className: "block",
						children: [
							relation.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: relation.cover,
								alt: "",
								referrerPolicy: "no-referrer",
								className: "poster-ratio w-full rounded-xl object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "poster-ratio rounded-xl bg-surface-2" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs tracking-widest text-accent uppercase",
								children: relationLabel(relation.relation)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "line-clamp-2 text-sm",
								children: relation.title
							})
						]
					}) }, `${relation.relation}-${relation.id}`))
				})]
			}) : null,
			anime.recommendations.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "Quem gostou também viu"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6",
					children: anime.recommendations.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/anime/$id",
						params: { id: String(item.id) },
						className: "block",
						children: [item.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: item.cover,
							alt: "",
							referrerPolicy: "no-referrer",
							className: "poster-ratio w-full rounded-xl object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "poster-ratio rounded-xl bg-surface-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 line-clamp-2 text-sm",
							children: item.title
						})]
					}) }, item.id))
				})]
			}) : null
		]
	})] });
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-surface px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "text-sm",
			children: value
		})]
	});
}
function Synopsis({ text }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!text) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-3 text-sm text-muted",
		children: "Sem sinopse cadastrada."
	});
	const long = text.length > 460;
	const shown = !long || open ? text : `${text.slice(0, 460).trimEnd()}…`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-base leading-relaxed whitespace-pre-line",
			children: shown
		}), long ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => setOpen((value) => !value),
			className: "mt-2 text-sm text-accent",
			children: open ? "Recolher" : "Ler mais"
		}) : null]
	});
}
export { AnimePage as component };
