import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Yt as require_react, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as formatLabel, h as scoreLabel, o as exploreDefaults } from "./anime-sgUVNdyp.mjs";
import { g as watchLabel, h as useLibrary, m as WATCH_STATUSES } from "./router-BJw9EV18.mjs";
// node_modules/.nitro/vite/services/ssr/assets/lista-nsJV95rh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ListPage() {
	const entries = useLibrary((state) => state.entries);
	const [filter, setFilter] = (0, import_react.useState)("todos");
	const all = Object.values(entries).sort((a, b) => b.updatedAt - a.updatedAt);
	const visible = filter === "todos" ? all : all.filter((entry) => entry.status === filter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-accent uppercase",
				children: "Neste aparelho"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl leading-tight sm:text-5xl",
				children: "Minha lista"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: "O que você quer ver, está vendo ou já largou. Não sincroniza com outra conta — fica salvo no navegador."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					on: filter === "todos",
					onClick: () => setFilter("todos"),
					label: `Tudo · ${all.length}`
				}), WATCH_STATUSES.map((status) => {
					const count = all.filter((entry) => entry.status === status.id).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
						on: filter === status.id,
						onClick: () => setFilter(status.id),
						label: `${status.label} · ${count}`
					}, status.id);
				})]
			}),
			visible.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 divide-y divide-line border-y border-line",
				children: visible.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/anime/$id",
						params: { id: String(entry.id) },
						className: "shrink-0",
						children: entry.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: entry.cover,
							alt: "",
							referrerPolicy: "no-referrer",
							className: "h-20 w-14 rounded-lg object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-20 w-14 rounded-lg bg-surface-2" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/anime/$id",
								params: { id: String(entry.id) },
								className: "line-clamp-2 text-sm font-medium",
								children: entry.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted",
								children: [
									watchLabel(entry.status),
									" · ",
									formatLabel(entry.format),
									scoreLabel(entry.score) ? ` · ${scoreLabel(entry.score)}` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted",
								children: [
									"Progresso ",
									entry.progress,
									entry.episodes ? ` / ${entry.episodes}` : ""
								]
							})
						]
					})]
				}, entry.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-2xl border border-line bg-surface px-5 py-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl",
						children: "Lista vazia"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Abra um anime e marque como quero ver."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/explorar",
						search: exploreDefaults,
						className: "mt-5 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg",
						children: "Explorar catálogo"
					})
				]
			})
		]
	});
}
function FilterChip({ on, onClick, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: "inline-flex h-10 items-center rounded-full px-3 text-sm " + (on ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
		children: label
	});
}
export { ListPage as component };
