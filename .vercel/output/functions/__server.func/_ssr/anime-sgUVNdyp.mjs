// node_modules/.nitro/vite/services/ssr/assets/anime-sgUVNdyp.js
var FORMATS = [
	"ALL",
	"TV",
	"MOVIE",
	"OVA",
	"ONA",
	"SPECIAL",
	"TV_SHORT"
];
var STATUSES = [
	"ALL",
	"RELEASING",
	"FINISHED",
	"NOT_YET_RELEASED",
	"HIATUS"
];
var SORTS = [
	"TRENDING_DESC",
	"POPULARITY_DESC",
	"SCORE_DESC",
	"FAVOURITES_DESC",
	"START_DATE_DESC",
	"SEARCH_MATCH"
];
var GENRES = [
	"Action",
	"Adventure",
	"Comedy",
	"Drama",
	"Ecchi",
	"Fantasy",
	"Horror",
	"Mahou Shoujo",
	"Mecha",
	"Music",
	"Mystery",
	"Psychological",
	"Romance",
	"Sci-Fi",
	"Slice of Life",
	"Sports",
	"Supernatural",
	"Thriller"
];
var exploreDefaults = {
	q: "",
	page: 1,
	format: "ALL",
	status: "ALL",
	sort: "TRENDING_DESC",
	genre: ""
};
var SEASONS = [
	"WINTER",
	"SPRING",
	"SUMMER",
	"FALL"
];
var FORMAT_PT = {
	TV: "Série",
	TV_SHORT: "Curta",
	MOVIE: "Filme",
	SPECIAL: "Especial",
	OVA: "OVA",
	ONA: "ONA",
	MUSIC: "Música"
};
var STATUS_PT = {
	FINISHED: "Encerrado",
	RELEASING: "No ar",
	NOT_YET_RELEASED: "Em breve",
	CANCELLED: "Cancelado",
	HIATUS: "Em hiato"
};
var SEASON_PT = {
	WINTER: "Inverno",
	SPRING: "Primavera",
	SUMMER: "Verão",
	FALL: "Outono"
};
var GENRE_PT = {
	Action: "Ação",
	Adventure: "Aventura",
	Comedy: "Comédia",
	Drama: "Drama",
	Fantasy: "Fantasia",
	Horror: "Terror",
	Mecha: "Mecha",
	Music: "Música",
	Mystery: "Mistério",
	Psychological: "Psicológico",
	Romance: "Romance",
	"Sci-Fi": "Ficção científica",
	"Slice of Life": "Cotidiano",
	Sports: "Esportes",
	Supernatural: "Sobrenatural",
	Thriller: "Suspense",
	Ecchi: "Ecchi",
	"Mahou Shoujo": "Garotas mágicas"
};
var SOURCE_PT = {
	ORIGINAL: "Original",
	MANGA: "Mangá",
	LIGHT_NOVEL: "Light novel",
	VISUAL_NOVEL: "Visual novel",
	VIDEO_GAME: "Jogo",
	NOVEL: "Romance",
	WEB_NOVEL: "Web novel",
	DOUJINSHI: "Doujinshi",
	ANIME: "Anime",
	GAME: "Jogo",
	COMIC: "Comic",
	MULTIMEDIA_PROJECT: "Projeto multimídia",
	LIVE_ACTION: "Live action",
	PICTURE_BOOK: "Livro ilustrado",
	OTHER: "Outro"
};
var RELATION_PT = {
	SEQUEL: "Sequência",
	PREQUEL: "Prequela",
	SIDE_STORY: "História paralela",
	ADAPTATION: "Adaptação",
	ALTERNATIVE: "Versão alternativa",
	SUMMARY: "Resumo",
	PARENT: "Obra principal",
	CHARACTER: "Personagem",
	OTHER: "Relacionado",
	SOURCE: "Origem",
	SPIN_OFF: "Spin-off",
	COMPILATION: "Compilação",
	CONTAINS: "Contém"
};
var ROLE_PT = {
	MAIN: "Principal",
	SUPPORTING: "Coadjuvante",
	BACKGROUND: "Figurante"
};
var SORT_PT = {
	TRENDING_DESC: "Em alta",
	POPULARITY_DESC: "Popularidade",
	SCORE_DESC: "Nota",
	FAVOURITES_DESC: "Favoritos",
	START_DATE_DESC: "Mais recentes",
	SEARCH_MATCH: "Relevância"
};
function formatLabel(value) {
	if (!value) return "—";
	return FORMAT_PT[value] ?? value;
}
function statusLabel(value) {
	if (!value) return "—";
	return STATUS_PT[value] ?? value;
}
function seasonLabel(value) {
	if (!value) return "";
	return SEASON_PT[value] ?? value;
}
function genreLabel(value) {
	return GENRE_PT[value] ?? value;
}
function sourceLabel(value) {
	if (!value) return "—";
	return SOURCE_PT[value] ?? value;
}
function relationLabel(value) {
	return RELATION_PT[value] ?? "Relacionado";
}
function roleLabel(value) {
	return ROLE_PT[value] ?? value;
}
function sortLabel(value) {
	return SORT_PT[value];
}
function scoreLabel(score) {
	if (score == null) return null;
	return (score / 10).toFixed(1);
}
function plainText(html) {
	if (!html) return "";
	return html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/"/g, "\"").replace(/&#039;|'/g, "'").replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function formatAir(at) {
	return (/* @__PURE__ */ new Date(at * 1e3)).toLocaleString("pt-BR", {
		timeZone: "America/Sao_Paulo",
		weekday: "short",
		day: "2-digit",
		month: "short",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function currentSeason(date = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Sao_Paulo",
		month: "numeric",
		year: "numeric"
	}).formatToParts(date);
	const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
	const year = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
	if (month <= 3) return {
		season: "WINTER",
		year
	};
	if (month <= 6) return {
		season: "SPRING",
		year
	};
	if (month <= 9) return {
		season: "SUMMER",
		year
	};
	return {
		season: "FALL",
		year
	};
}
function shiftSeason(base, delta) {
	const absolute = SEASONS.indexOf(base.season) + delta;
	const year = base.year + Math.floor(absolute / 4);
	return {
		season: SEASONS[(absolute % 4 + 4) % 4] ?? "WINTER",
		year
	};
}
function oneOf(value, allowed, fallback) {
	return typeof value === "string" && allowed.includes(value) ? value : fallback;
}
function parseExplore(search) {
	const pageRaw = Number(search.page);
	const page = Number.isFinite(pageRaw) ? Math.min(50, Math.max(1, Math.trunc(pageRaw))) : 1;
	const genre = typeof search.genre === "string" && GENRES.includes(search.genre) ? search.genre : "";
	const q = typeof search.q === "string" ? search.q.trim().slice(0, 80) : "";
	return {
		q,
		page,
		format: oneOf(search.format, FORMATS, "ALL"),
		status: oneOf(search.status, STATUSES, "ALL"),
		sort: oneOf(search.sort, SORTS, q ? "SEARCH_MATCH" : "TRENDING_DESC"),
		genre
	};
}
function parseSeason(search) {
	const now = currentSeason();
	const yearRaw = Number(search.year);
	const year = Number.isFinite(yearRaw) ? Math.min(now.year + 1, Math.max(1970, Math.trunc(yearRaw))) : now.year;
	const pageRaw = Number(search.page);
	const page = Number.isFinite(pageRaw) ? Math.min(40, Math.max(1, Math.trunc(pageRaw))) : 1;
	return {
		year,
		season: oneOf(search.season, SEASONS, now.season),
		page
	};
}
function seasonSearch(partial = {}) {
	const now = currentSeason();
	return {
		year: partial.year ?? now.year,
		season: partial.season ?? now.season,
		page: partial.page ?? 1
	};
}
export { seasonSearch as _, currentSeason as a, sourceLabel as b, formatLabel as c, parseSeason as d, plainText as f, seasonLabel as g, scoreLabel as h, STATUSES as i, genreLabel as l, roleLabel as m, SEASONS as n, exploreDefaults as o, relationLabel as p, SORTS as r, formatAir as s, FORMATS as t, parseExplore as u, shiftSeason as v, statusLabel as x, sortLabel as y };
