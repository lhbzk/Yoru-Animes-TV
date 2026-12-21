import { r as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Yt as require_react, b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as PageJump, f as PosterGrid, i as Route$3, u as GenreChips } from "./router-BJw9EV18.mjs";
import { c as formatLabel, i as STATUSES, r as SORTS, t as FORMATS, x as statusLabel, y as sortLabel } from "./anime-sgUVNdyp.mjs";
// node_modules/.nitro/vite/services/ssr/assets/explorar-DsIN4skE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExplorePage() {
	const search = Route$3.useSearch();
	const { media, info } = Route$3.useLoaderData();
	const navigate = useNavigate();
	const [draft, setDraft] = (0, import_react.useState)(search.q);
	function go(patch) {
		navigate({
			to: "/explorar",
			search: {
				...search,
				...patch,
				page: patch.page ?? 1
			}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-accent uppercase",
				children: "Catálogo"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl leading-tight sm:text-5xl",
				children: "Explorar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: [
					info.total.toLocaleString("pt-BR"),
					" títulos",
					search.q ? ` para “${search.q}”` : "",
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "mt-6 md:hidden",
				onSubmit: (event) => {
					event.preventDefault();
					go({
						q: draft.trim(),
						sort: draft.trim() ? "SEARCH_MATCH" : search.sort,
						page: 1
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: draft,
					onChange: (event) => setDraft(event.target.value),
					placeholder: "Buscar anime",
					"aria-label": "Buscar anime",
					className: "h-11 w-full rounded-full border border-line bg-surface px-4 text-sm"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenreChips, {
					active: search.genre,
					makeSearch: (genre) => ({
						...search,
						genre,
						page: 1
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: FORMATS.map((format) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => go({ format }),
					className: "inline-flex h-10 items-center rounded-full px-3 text-sm " + (search.format === format ? "bg-fg text-bg" : "bg-surface text-muted"),
					children: format === "ALL" ? "Todos os formatos" : formatLabel(format)
				}, format))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: STATUSES.map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => go({ status }),
					className: "inline-flex h-10 items-center rounded-full px-3 text-sm " + (search.status === status ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
					children: status === "ALL" ? "Qualquer estado" : statusLabel(status)
				}, status))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: SORTS.filter((sort) => sort !== "SEARCH_MATCH" || search.q).map((sort) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => go({ sort }),
					className: "inline-flex h-10 items-center rounded-full px-3 text-sm " + (search.sort === sort ? "border border-accent text-fg" : "border border-line text-muted"),
					children: sortLabel(sort)
				}, sort))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PosterGrid, { anime: media })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageJump, {
				page: info.currentPage,
				lastPage: info.lastPage,
				hasNextPage: info.hasNextPage,
				to: "/explorar",
				search
			})
		]
	});
}
export { ExplorePage as component };
