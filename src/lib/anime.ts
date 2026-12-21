export type AnimeCard = {
  id: number;
  title: string;
  romaji: string | null;
  native: string | null;
  cover: string | null;
  banner: string | null;
  score: number | null;
  episodes: number | null;
  duration: number | null;
  format: string;
  status: string;
  season: string | null;
  year: number | null;
  genres: string[];
  synopsis: string;
  studios: string[];
  nextEpisode: { at: number; episode: number } | null;
  popularity: number;
  favourites: number;
  source: string | null;
  trailer: { id: string; site: string } | null;
};

export type CharacterCredit = {
  id: number;
  name: string;
  image: string | null;
  role: string;
  actor: string | null;
  actorImage: string | null;
};

export type RelationCard = {
  id: number;
  title: string;
  cover: string | null;
  relation: string;
  format: string;
};

export type StreamLink = {
  site: string;
  url: string;
};

export type AnimeDetail = AnimeCard & {
  tags: string[];
  characters: CharacterCredit[];
  relations: RelationCard[];
  recommendations: AnimeCard[];
  streams: StreamLink[];
};

export type PageInfo = {
  total: number;
  currentPage: number;
  lastPage: number;
  hasNextPage: boolean;
};

export const FORMATS = ["ALL", "TV", "MOVIE", "OVA", "ONA", "SPECIAL", "TV_SHORT"] as const;
export const STATUSES = ["ALL", "RELEASING", "FINISHED", "NOT_YET_RELEASED", "HIATUS"] as const;
export const SORTS = [
  "TRENDING_DESC",
  "POPULARITY_DESC",
  "SCORE_DESC",
  "FAVOURITES_DESC",
  "START_DATE_DESC",
] as const;

export const GENRES = [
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
  "Thriller",
] as const;

export type FormatFilter = (typeof FORMATS)[number];
export type StatusFilter = (typeof STATUSES)[number];
export type SortKey = (typeof SORTS)[number];

export type ExploreSearch = {
  q: string;
  page: number;
  format: FormatFilter;
  status: StatusFilter;
  sort: SortKey;
  genre: string;
};

export const exploreDefaults: ExploreSearch = {
  q: "",
  page: 1,
  format: "ALL",
  status: "ALL",
  sort: "TRENDING_DESC",
  genre: "",
};

export const SEASONS = ["WINTER", "SPRING", "SUMMER", "FALL"] as const;
export type SeasonName = (typeof SEASONS)[number];

export type SeasonSearch = {
  year: number;
  season: SeasonName;
  page: number;
};

const FORMAT_PT: Record<string, string> = {
  TV: "Série",
  TV_SHORT: "Curta",
  MOVIE: "Filme",
  SPECIAL: "Especial",
  OVA: "OVA",
  ONA: "ONA",
  MUSIC: "Música",
};

const STATUS_PT: Record<string, string> = {
  FINISHED: "Encerrado",
  RELEASING: "No ar",
  NOT_YET_RELEASED: "Em breve",
  CANCELLED: "Cancelado",
  HIATUS: "Em hiato",
};

const SEASON_PT: Record<string, string> = {
  WINTER: "Inverno",
  SPRING: "Primavera",
  SUMMER: "Verão",
  FALL: "Outono",
};

const GENRE_PT: Record<string, string> = {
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
  "Mahou Shoujo": "Garotas mágicas",
};

const SOURCE_PT: Record<string, string> = {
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
  OTHER: "Outro",
};

const RELATION_PT: Record<string, string> = {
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
  CONTAINS: "Contém",
};

const ROLE_PT: Record<string, string> = {
  MAIN: "Principal",
  SUPPORTING: "Coadjuvante",
  BACKGROUND: "Figurante",
};

const SORT_PT: Record<SortKey, string> = {
  TRENDING_DESC: "Em alta",
  POPULARITY_DESC: "Popularidade",
  SCORE_DESC: "Nota",
  FAVOURITES_DESC: "Favoritos",
  START_DATE_DESC: "Mais recentes",
};

export function formatLabel(value: string | null | undefined) {
  if (!value) return "—";
  return FORMAT_PT[value] ?? value;
}

export function statusLabel(value: string | null | undefined) {
  if (!value) return "—";
  return STATUS_PT[value] ?? value;
}

export function seasonLabel(value: string | null | undefined) {
  if (!value) return "";
  return SEASON_PT[value] ?? value;
}

export function genreLabel(value: string) {
  return GENRE_PT[value] ?? value;
}

export function sourceLabel(value: string | null | undefined) {
  if (!value) return "—";
  return SOURCE_PT[value] ?? value;
}

export function relationLabel(value: string) {
  return RELATION_PT[value] ?? "Relacionado";
}

export function roleLabel(value: string) {
  return ROLE_PT[value] ?? value;
}

export function sortLabel(value: SortKey) {
  return SORT_PT[value];
}

export function scoreLabel(score: number | null | undefined) {
  if (score == null) return null;
  return (score / 10).toFixed(1);
}

export function plainText(html: string | null | undefined) {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/"/g, '"')
    .replace(/&#039;|'/g, "'")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function formatAir(at: number) {
  return new Date(at * 1000).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function currentSeason(date = new Date()): { season: SeasonName; year: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    month: "numeric",
    year: "numeric",
  }).formatToParts(date);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const year = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
  if (month <= 3) return { season: "WINTER", year };
  if (month <= 6) return { season: "SPRING", year };
  if (month <= 9) return { season: "SUMMER", year };
  return { season: "FALL", year };
}

export function shiftSeason(base: { season: SeasonName; year: number }, delta: number) {
  const index = SEASONS.indexOf(base.season);
  const absolute = index + delta;
  const year = base.year + Math.floor(absolute / 4);
  const season = SEASONS[((absolute % 4) + 4) % 4] ?? "WINTER";
  return { season, year };
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function parseExplore(search: Record<string, unknown>): ExploreSearch {
  const pageRaw = Number(search.page);
  const page = Number.isFinite(pageRaw) ? Math.min(50, Math.max(1, Math.trunc(pageRaw))) : 1;
  const genre = typeof search.genre === "string" && (GENRES as readonly string[]).includes(search.genre) ? search.genre : "";
  const q = typeof search.q === "string" ? search.q.trim().slice(0, 80) : "";
  return {
    q,
    page,
    format: oneOf(search.format, FORMATS, "ALL"),
    status: oneOf(search.status, STATUSES, "ALL"),
    sort: oneOf(search.sort, SORTS, q ? "POPULARITY_DESC" : "TRENDING_DESC"),
    genre,
  };
}

export function parseSeason(search: Record<string, unknown>): SeasonSearch {
  const now = currentSeason();
  const yearRaw = Number(search.year);
  const year = Number.isFinite(yearRaw) ? Math.min(now.year + 1, Math.max(1970, Math.trunc(yearRaw))) : now.year;
  const pageRaw = Number(search.page);
  const page = Number.isFinite(pageRaw) ? Math.min(40, Math.max(1, Math.trunc(pageRaw))) : 1;
  return {
    year,
    season: oneOf(search.season, SEASONS, now.season),
    page,
  };
}

export function seasonSearch(partial: Partial<SeasonSearch> = {}): SeasonSearch {
  const now = currentSeason();
  return {
    year: partial.year ?? now.year,
    season: partial.season ?? now.season,
    page: partial.page ?? 1,
  };
}
