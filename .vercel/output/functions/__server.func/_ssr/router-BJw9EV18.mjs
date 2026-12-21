import { r as __toESM } from "../_runtime.mjs";
import { Jt as notFound, S as require_jsx_runtime, Yt as require_react, _ as createFileRoute, b as useNavigate, d as HeadContent, f as useRouterState, g as lazyRouteComponent, h as Outlet, m as createRouter, u as Scripts, v as createRootRoute, x as useRouter, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as CalendarDays, f as Bookmark, i as SunMedium, l as Compass, n as TriangleAlert, o as Search, t as Tv, u as Clapperboard } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { _ as seasonSearch, c as formatLabel, d as parseSeason, h as scoreLabel, l as genreLabel, o as exploreDefaults, u as parseExplore } from "./anime-sgUVNdyp.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-BJw9EV18.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var FALLBACK_MESSAGE = "Algo inesperado aconteceu. Recarregue a página.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-6 text-center text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-accent",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Algo deu errado"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-muted",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var WATCH_STATUSES = [
	{
		id: "quero",
		label: "Quero ver"
	},
	{
		id: "vendo",
		label: "Assistindo"
	},
	{
		id: "visto",
		label: "Concluído"
	},
	{
		id: "pausado",
		label: "Pausado"
	},
	{
		id: "dropado",
		label: "Dropado"
	}
];
var useLibrary = create()(persist((set, get) => ({
	entries: {},
	save: (seed, status = "quero") => {
		const key = String(seed.id);
		const prev = get().entries[key];
		const episodes = seed.episodes;
		let progress = prev?.progress ?? 0;
		if (status === "visto" && episodes) progress = episodes;
		if (status === "quero") progress = prev?.status === "quero" ? progress : prev ? progress : 0;
		set({ entries: {
			...get().entries,
			[key]: {
				...seed,
				status,
				progress,
				updatedAt: Date.now()
			}
		} });
	},
	setStatus: (id, status) => {
		const key = String(id);
		const prev = get().entries[key];
		if (!prev) return;
		const progress = status === "visto" && prev.episodes ? prev.episodes : prev.progress;
		set({ entries: {
			...get().entries,
			[key]: {
				...prev,
				status,
				progress,
				updatedAt: Date.now()
			}
		} });
	},
	setProgress: (id, progress) => {
		const key = String(id);
		const prev = get().entries[key];
		if (!prev) return;
		const max = prev.episodes ?? 2e3;
		const next = Math.max(0, Math.min(max, Math.trunc(progress)));
		let status = prev.status;
		if (prev.episodes && next >= prev.episodes) status = "visto";
		else if (status === "quero" && next > 0) status = "vendo";
		else if (status === "visto" && prev.episodes && next < prev.episodes) status = "vendo";
		set({ entries: {
			...get().entries,
			[key]: {
				...prev,
				progress: next,
				status,
				updatedAt: Date.now()
			}
		} });
	},
	remove: (id) => {
		const entries = { ...get().entries };
		delete entries[String(id)];
		set({ entries });
	}
}), {
	name: "yoru-library",
	skipHydration: true
}));
function watchLabel(status) {
	return WATCH_STATUSES.find((item) => item.id === status)?.label ?? status;
}
var NAV = [
	{
		to: "/",
		label: "Início",
		icon: Tv
	},
	{
		to: "/explorar",
		label: "Explorar",
		icon: Compass
	},
	{
		to: "/temporada",
		label: "Temporada",
		icon: SunMedium
	},
	{
		to: "/agenda",
		label: "Agenda",
		icon: CalendarDays
	},
	{
		to: "/lista",
		label: "Lista",
		icon: Bookmark
	}
];
function Shell({ children }) {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	(0, import_react.useEffect)(() => {
		useLibrary.persist.rehydrate();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-dvh flex-col pb-16 md:pb-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex h-16 max-w-6xl items-center gap-4 px-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex shrink-0 items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-9 place-items-center rounded-full bg-accent text-accent-fg",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, {
									className: "size-4",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-2xl leading-none",
								children: "Yoru"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "hidden items-center gap-1 md:flex",
							"aria-label": "Principal",
							children: NAV.slice(1).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
								to: item.to,
								label: item.label,
								active: isActive(pathname, item.to)
							}, item.to))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ml-auto hidden w-full max-w-xs md:block",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchForm, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/explorar",
							search: exploreDefaults,
							className: "ml-auto grid size-11 place-items-center rounded-full text-fg md:hidden",
							"aria-label": "Buscar",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-5" })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "mt-16 border-t border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-lg text-fg",
						children: "Yoru"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Catálogo via AniList. A lista fica só neste aparelho." })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-bg/95 backdrop-blur md:hidden",
				"aria-label": "Principal",
				children: NAV.map((item) => {
					const Icon = item.icon;
					const active = isActive(pathname, item.to);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: item.to,
						search: item.to === "/explorar" ? exploreDefaults : item.to === "/temporada" ? seasonSearch() : item.to === "/agenda" ? { week: 0 } : void 0,
						className: "flex h-16 flex-col items-center justify-center gap-1 text-xs " + (active ? "text-accent" : "text-muted"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "size-5",
							"aria-hidden": "true"
						}), item.label]
					}, item.to);
				})
			})
		]
	});
}
function NavLink({ to, label, active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		search: to === "/explorar" ? exploreDefaults : to === "/temporada" ? seasonSearch() : to === "/agenda" ? { week: 0 } : void 0,
		className: "rounded-full px-3 py-2 text-sm " + (active ? "bg-surface text-fg" : "text-muted"),
		children: label
	});
}
function isActive(pathname, to) {
	if (to === "/") return pathname === "/";
	return pathname === to || pathname.startsWith(`${to}/`);
}
function SearchForm() {
	const navigate = useNavigate();
	const [q, setQ] = (0, import_react.useState)("");
	function onSubmit(event) {
		event.preventDefault();
		const search = {
			...exploreDefaults,
			q: q.trim(),
			sort: q.trim() ? "SEARCH_MATCH" : "TRENDING_DESC"
		};
		navigate({
			to: "/explorar",
			search
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit,
		className: "relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value: q,
			onChange: (event) => setQ(event.target.value),
			placeholder: "Buscar anime",
			"aria-label": "Buscar anime",
			className: "h-11 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-sm text-fg outline-none placeholder:text-muted"
		})]
	});
}
var styles_default = "/assets/styles-DGiKH9lo.css";
var APP_NAME = "Yoru";
var Route$6 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "Yoru é um catálogo de animes: temporada, agenda, notas e a sua lista."
			},
			{
				name: "theme-color",
				content: "#0c0f12"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,650&family=Outfit:wght@400;500;600&display=swap"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "pt-BR",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
function AnimeCard({ anime }) {
	const score = scoreLabel(anime.score);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/anime/$id",
		params: { id: String(anime.id) },
		className: "group block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-xl bg-surface-2",
				children: [anime.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: anime.cover,
					alt: "",
					loading: "lazy",
					referrerPolicy: "no-referrer",
					className: "poster-ratio w-full object-cover transition duration-200 group-hover:scale-105"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "poster-ratio w-full bg-surface-2" }), score ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-2 left-2 rounded-full bg-bg/90 px-2 py-1 text-xs font-medium text-fg",
					children: score
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-2 line-clamp-2 text-sm leading-snug font-medium",
				children: anime.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted",
				children: [formatLabel(anime.format), anime.year ? ` · ${anime.year}` : ""]
			})
		]
	});
}
function Rail({ kicker, title, action, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-accent uppercase",
				children: kicker
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl leading-tight",
				children: title
			})] }), action]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2",
			children
		})]
	});
}
function PosterGrid({ anime }) {
	if (!anime.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Nada por aqui",
		body: "Tente outro filtro ou um nome diferente."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6",
		children: anime.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimeCard, { anime: item }) }, item.id))
	});
}
function EmptyState({ title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-surface px-5 py-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-3xl",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: body
		})]
	});
}
function ErrorState({ message }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-surface px-5 py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-3xl",
			children: "Não deu para carregar"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: message
		})]
	});
}
function CardSkeleton({ count = 6 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6",
		children: Array.from({ length: count }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "animate-pulse",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "poster-ratio rounded-xl bg-surface-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-2 h-3 w-3/4 rounded-full bg-surface-2" })]
		}, index))
	});
}
function PageJump({ page, lastPage, hasNextPage, search, to }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-8 flex items-center justify-between gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to,
				search: {
					...search,
					page: Math.max(1, page - 1)
				},
				"aria-disabled": page <= 1,
				className: "inline-flex h-11 items-center rounded-full border border-line px-4 text-sm " + (page <= 1 ? "pointer-events-none text-muted" : "text-fg"),
				children: "Anterior"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Página ",
					page,
					lastPage > 1 ? ` de ${lastPage}` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to,
				search: {
					...search,
					page: page + 1
				},
				"aria-disabled": !hasNextPage,
				className: "inline-flex h-11 items-center rounded-full border border-line px-4 text-sm " + (!hasNextPage ? "pointer-events-none text-muted" : "text-fg"),
				children: "Próxima"
			})
		]
	});
}
function GenreChips({ active, makeSearch }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/explorar",
			search: makeSearch(""),
			className: "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm " + (active === "" ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
			children: "Todos"
		}), [
			"Action",
			"Comedy",
			"Drama",
			"Fantasy",
			"Romance",
			"Slice of Life",
			"Sports",
			"Mystery"
		].map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/explorar",
			search: makeSearch(genre),
			className: "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm " + (active === genre ? "bg-accent text-accent-fg" : "bg-surface text-muted"),
			children: genreLabel(genre)
		}, genre))]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var getHome = createServerFn({ method: "GET" }).handler(createSsrRpc("87d4d48dadda204be456951041487fd963a14383116b3a4824c962b8bd106770"));
var browseAnime = createServerFn({ method: "GET" }).validator((input) => parseExplore(input ?? {})).handler(createSsrRpc("60ee5a063002b6eecc8190ba4491934b45979806c48320314b1d98b45048f83b"));
var browseSeason = createServerFn({ method: "GET" }).validator((input) => parseSeason(input ?? {})).handler(createSsrRpc("f55969907bb0e962adeb930349464fe643634e5fe297dc709098eabfb20dce3d"));
var getAnime = createServerFn({ method: "GET" }).validator((input) => {
	const id = Number(input?.id);
	if (!Number.isInteger(id) || id <= 0 || id > 2e9) throw new Error("NOT_FOUND");
	return { id };
}).handler(createSsrRpc("8de893d95fa2c6245192e95bfef5aa94fd1ee1317afb4b6239bd41e9144f11d0"));
var getSchedule = createServerFn({ method: "GET" }).validator((input) => {
	const week = Number(input?.week ?? 0);
	return { week: Number.isFinite(week) ? Math.min(8, Math.max(-8, Math.trunc(week))) : 0 };
}).handler(createSsrRpc("a9b0a8499ecf3d8ad90f090135738b06020991e839ca4e121a7ebb201ce078c7"));
var surpriseAnime = createServerFn({ method: "GET" }).handler(createSsrRpc("e54a380a739d320f9428f2afbfb79172f061513366a708b93592ae11dc972d1a"));
var $$splitComponentImporter$5 = () => import("./routes-DjNw0frt.mjs");
var $$splitErrorComponentImporter$4 = () => import("./routes-BfYp6NnI.mjs");
var Route$5 = createFileRoute("/")({
	loader: () => getHome(),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardSkeleton, { count: 6 })
	}),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$4, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./agenda-BYoj3k1G.mjs");
var $$splitErrorComponentImporter$3 = () => import("./agenda-CSDNpfNE.mjs");
var Route$4 = createFileRoute("/agenda")({
	validateSearch: (search) => {
		const week = Number(search.week ?? 0);
		return { week: Number.isFinite(week) ? Math.min(8, Math.max(-8, Math.trunc(week))) : 0 };
	},
	loaderDeps: ({ search }) => search,
	loader: ({ deps }) => getSchedule({ data: deps }),
	head: () => ({ meta: [{ title: "Agenda · Yoru" }] }),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$3, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./explorar-DsIN4skE.mjs");
var $$splitErrorComponentImporter$2 = () => import("./explorar-D0lyxs_O.mjs");
var Route$3 = createFileRoute("/explorar")({
	validateSearch: (search) => parseExplore(search),
	loaderDeps: ({ search }) => search,
	loader: ({ deps }) => browseAnime({ data: deps }),
	head: ({ match }) => ({ meta: [{ title: match.search.q ? `Busca: ${match.search.q} · Yoru` : "Explorar · Yoru" }] }),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardSkeleton, {})
	}),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$2, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./lista-nsJV95rh.mjs");
var Route$2 = createFileRoute("/lista")({
	head: () => ({ meta: [{ title: "Minha lista · Yoru" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./temporada-C-DxlyVy.mjs");
var $$splitErrorComponentImporter$1 = () => import("./temporada-Dtk245C9.mjs");
var Route$1 = createFileRoute("/temporada")({
	validateSearch: (search) => parseSeason(search),
	loaderDeps: ({ search }) => search,
	loader: ({ deps }) => browseSeason({ data: deps }),
	head: () => ({ meta: [{ title: "Temporada · Yoru" }] }),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardSkeleton, {})
	}),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$1, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("../_id-Da5m20Ac.mjs");
var $$splitNotFoundComponentImporter = () => import("../_id-DPcUFgkv.mjs");
var $$splitErrorComponentImporter = () => import("../_id-DXmfeVoT.mjs");
var Route = createFileRoute("/anime/$id")({
	loader: async ({ params }) => {
		const id = Number(params.id);
		if (!Number.isInteger(id) || id <= 0) throw notFound();
		const anime = await getAnime({ data: { id } });
		if (!anime) throw notFound();
		return anime;
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.title} · Yoru` : "Anime · Yoru" }] }),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var rootRouteChildren = {
	IndexRoute: Route$5.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$6
	}),
	AgendaRoute: Route$4.update({
		id: "/agenda",
		path: "/agenda",
		getParentRoute: () => Route$6
	}),
	ExplorarRoute: Route$3.update({
		id: "/explorar",
		path: "/explorar",
		getParentRoute: () => Route$6
	}),
	ListaRoute: Route$2.update({
		id: "/lista",
		path: "/lista",
		getParentRoute: () => Route$6
	}),
	TemporadaRoute: Route$1.update({
		id: "/temporada",
		path: "/temporada",
		getParentRoute: () => Route$6
	}),
	AnimeIdRoute: Route.update({
		id: "/anime/$id",
		path: "/anime/$id",
		getParentRoute: () => Route$6
	})
};
var routeTree = Route$6._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent,
		defaultPreload: "intent",
		scrollRestoration: true
	});
}
export { Route$4 as a, AnimeCard as c, PageJump as d, PosterGrid as f, watchLabel as g, useLibrary as h, Route$3 as i, ErrorState as l, WATCH_STATUSES as m, Route as n, Route$5 as o, Rail as p, Route$1 as r, surpriseAnime as s, router_exports as t, GenreChips as u };
