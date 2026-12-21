import { S as require_jsx_runtime, y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/_id-DPcUFgkv.js
var import_jsx_runtime = require_jsx_runtime();
function AnimeMissing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-20 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl",
				children: "Esse anime não está no catálogo"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "O título não existe ou não entra na seleção do Yoru."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-6 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg",
				children: "Voltar ao início"
			})
		]
	});
}
export { AnimeMissing as notFoundComponent };
