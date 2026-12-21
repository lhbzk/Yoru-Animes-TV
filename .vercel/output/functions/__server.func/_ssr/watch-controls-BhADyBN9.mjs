import { c as Minus, r as Trash2, s as Plus } from "../_libs/lucide-react.mjs";
import { h as useLibrary, m as WATCH_STATUSES } from "./router-BJw9EV18.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/watch-controls-BhADyBN9.js
var import_jsx_runtime = require_jsx_runtime();
function WatchControls({ anime }) {
	const entry = useLibrary((state) => state.entries[String(anime.id)]);
	const save = useLibrary((state) => state.save);
	const setStatus = useLibrary((state) => state.setStatus);
	const setProgress = useLibrary((state) => state.setProgress);
	const remove = useLibrary((state) => state.remove);
	if (!entry) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => save(anime, "quero"),
		className: "inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg",
		children: "Quero ver"
	});
	const total = entry.episodes;
	const pct = total ? Math.min(100, Math.round(entry.progress / total * 100)) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: WATCH_STATUSES.map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setStatus(anime.id, status.id),
				className: "inline-flex h-10 items-center rounded-full px-3 text-sm " + (entry.status === status.id ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
				children: status.label
			}, status.id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Menos um episódio",
					onClick: () => setProgress(anime.id, entry.progress - 1),
					className: "grid size-11 place-items-center rounded-full border border-line bg-surface",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							entry.progress,
							total ? ` / ${total}` : "",
							" episódios"
						]
					}), total ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 h-1 overflow-hidden rounded-full bg-surface-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-accent",
							style: { width: `${pct}%` }
						})
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Mais um episódio",
					onClick: () => setProgress(anime.id, entry.progress + 1),
					className: "grid size-11 place-items-center rounded-full border border-line bg-surface",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Tirar da lista",
					onClick: () => remove(anime.id),
					className: "grid size-11 place-items-center rounded-full border border-line text-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
				})
			]
		})]
	});
}
export { WatchControls as t };
