import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Yt as require_react, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { h as scoreLabel } from "./anime-sgUVNdyp.mjs";
import { a as Route$4 } from "./router-BJw9EV18.mjs";
// node_modules/.nitro/vite/services/ssr/assets/agenda-BYoj3k1G.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AgendaPage() {
	const data = Route$4.useLoaderData();
	const search = Route$4.useSearch();
	const fallback = data.days.some((day) => day.key === data.todayKey) ? data.todayKey : data.days[0]?.key ?? "";
	const [pick, setPick] = (0, import_react.useState)({
		week: search.week,
		day: fallback
	});
	const dayKey = pick.week === search.week ? pick.day : fallback;
	const selected = data.days.find((day) => day.key === dayKey) ?? data.days[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-accent uppercase",
				children: "Horário de Brasília"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-4xl leading-tight sm:text-5xl",
					children: "Agenda da semana"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/agenda",
						search: { week: search.week - 1 },
						disabled: search.week <= -8,
						className: "inline-flex h-11 items-center rounded-full border border-line px-4 text-sm",
						children: "Semana anterior"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/agenda",
						search: { week: search.week + 1 },
						disabled: search.week >= 8,
						className: "inline-flex h-11 items-center rounded-full border border-line px-4 text-sm",
						children: "Próxima"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [
					search.week === 0 ? "Esta semana." : search.week > 0 ? "Semanas à frente." : "Semanas anteriores.",
					" ",
					"Toque num dia para ver o que estreia."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 grid grid-cols-7 gap-1",
				role: "tablist",
				"aria-label": "Dias",
				children: data.days.map((day) => {
					const on = day.key === selected?.key;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": on,
						onClick: () => setPick({
							week: search.week,
							day: day.key
						}),
						className: "flex h-16 flex-col items-center justify-center rounded-xl text-xs capitalize " + (on ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: day.weekday.replace(".", "") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium",
							children: day.day
						})]
					}, day.key);
				})
			}),
			selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl capitalize",
					children: selected.full
				}), selected.items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 divide-y divide-line border-y border-line",
					children: selected.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/anime/$id",
						params: { id: String(item.mediaId) },
						className: "flex items-center gap-3 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
								className: "w-14 shrink-0 text-sm text-muted",
								children: item.time
							}),
							item.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.cover,
								alt: "",
								referrerPolicy: "no-referrer",
								className: "h-16 w-12 rounded-lg object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 w-12 rounded-lg bg-surface-2" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium",
									children: item.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted",
									children: [
										"Episódio ",
										item.episode,
										scoreLabel(item.score) ? ` · ${scoreLabel(item.score)}` : ""
									]
								})]
							})
						]
					}) }, item.key))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "Nenhum episódio catalogado nesse dia."
				})]
			}) : null
		]
	});
}
export { AgendaPage as component };
