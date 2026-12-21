import { l as ErrorState } from "./router-BJw9EV18.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/temporada-Dtk245C9.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "mx-auto max-w-6xl px-4 py-10",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, { message: error instanceof Error ? error.message : "Não deu para carregar a temporada." })
});
export { SplitErrorComponent as errorComponent };
