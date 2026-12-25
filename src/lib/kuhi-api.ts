
import { createServerFn } from "@tanstack/react-start";
import {
  type AnimeCard,
  type ExploreSearch,
  type PageInfo,
  type SeasonSearch,
  currentSeason,
  parseExplore,
  parseSeason,
  plainText,
  shiftSeason,
} from "@/lib/anime";

const KUHI_API_URL = (
  process.env.KUHI_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

type KuhiRelatedAnime = {
  id: number;
  title?: {
    romaji?: string | null;
    english?: string | null;
    native?: string | null;
  };
  coverImage?: {
    large?: string | null;
    extraLarge?: string | null;
  };
  bannerImage?: string | null;
  meanScore?: number | null;
  averageScore?: number | null;
  episodes?: number | null;
  duration?: number | null;
  format?: string | null;
  status?: string | null;
  season?: string | null;
  seasonYear?: number | null;
  genres?: string[];
  isAdult?: boolean;
  popularity?: number | null;
  favourites?: number | null;
  source?: string | null;
};

export type KuhiAnime = {
  id: number;
  idMal?: number | null;
  title?: {
    romaji?: string | null;
    english?: string | null;
    native?: string | null;
  };
  description?: string | null;
  coverImage?: {
    large?: string | null;
    extraLarge?: string | null;
  };
  bannerImage?: string | null;
  format?: string | null;
  season?: string | null;
  seasonYear?: number | null;
  episodes?: number | null;
  duration?: number | null;
  status?: string | null;
  averageScore?: number | null;
  meanScore?: number | null;
  popularity?: number | null;
  favourites?: number | null;
  genres?: string[];
  tags?: { name: string; rank?: number }[];
  source?: string | null;
  isAdult?: boolean;
  studios?: {
    nodes?: { id?: number; name: string }[];
  };
  nextAiringEpisode?: {
    episode: number;
    airingAt: number;
  } | null;
  trailer?: {
    id?: string;
    site?: string;
  } | null;
  characters?: {
    edges?: {
      role?: string | null;
      node?: {
        id: number;
        name?: { full?: string | null } | null;
        image?: { large?: string | null } | null;
      } | null;
      voiceActors?: {
        name?: { full?: string | null } | null;
        image?: { large?: string | null } | null;
      }[];
    }[];
  };
  relations?: {
    edges?: {
      relationType?: string | null;
      node?: KuhiRelatedAnime | null;
    }[];
  };
  recommendations?: {
    nodes?: {
      mediaRecommendation?: KuhiRelatedAnime | null;
    }[];
  };
};

export type ScheduleDay = {
  key: string;
  weekday: string;
  day: string;
  full: string;
  items: {
    key: string;
    mediaId: number;
    title: string;
    cover: string | null;
    score: number | null;
    episode: number;
    time: string;
  }[];
};

export type KuhiEpisode = {
  id: string;
  number: number;
  title?: string;
  duration?: number;
  filler?: boolean;
  description?: string;
  image?: string;
  airDate?: string;
  audio?: string;
};

export type KuhiEpisodesResponse = {
  anilistId: number;
  source?: string;
  providers?: Record<
    string,
    {
      meta?: {
        title?: string;
        source?: string;
      };
      episodes?: {
        sub?: KuhiEpisode[];
        dub?: KuhiEpisode[];
      };
    }
  >;
};

export type KuhiStream = {
  url: string;
  type: string;
  server?: string;
  audio?: string;
  subtitles?: {
    url: string;
    language: string;
    format: string;
    default?: boolean;
  }[];
  video_title?: string;
  thumbnails_vtt?: string;
  intro?: {
    start: number;
    end: number;
    title?: string;
  } | null;
  outro?: {
    start: number;
    end: number;
    title?: string;
  } | null;
};

export type KuhiExtractResponse = {
  anilistId: number;
  episode: number;
  type: string;
  provider?: string;
  streams: KuhiStream[];
  subtitles?: KuhiStream["subtitles"];
};

type KuhiCollection = {
  page: number;
  perPage: number;
  total: number;
  hasNextPage: boolean;
  results: KuhiAnime[];
};

function mapAnime(media: KuhiAnime): AnimeCard {
  const trailer =
    media.trailer?.id && media.trailer.site
      ? {
          id: media.trailer.id,
          site: media.trailer.site.toLowerCase(),
        }
      : null;

  return {
    id: media.id,
    title:
      media.title?.english ||
      media.title?.romaji ||
      media.title?.native ||
      "Sem título",
    romaji: media.title?.romaji ?? null,
    native: media.title?.native ?? null,
    cover:
      media.coverImage?.extraLarge ||
      media.coverImage?.large ||
      null,
    banner: media.bannerImage ?? null,
    score: media.averageScore ?? media.meanScore ?? null,
    episodes: media.episodes ?? null,
    duration: media.duration ?? null,
    format: media.format ?? "TV",
    status: media.status ?? "FINISHED",
    season: media.season ?? null,
    year: media.seasonYear ?? null,
    genres: media.genres ?? [],
    synopsis: plainText(media.description),
    studios: media.studios?.nodes?.map((studio) => studio.name) ?? [],
    nextEpisode: media.nextAiringEpisode
      ? {
          at: media.nextAiringEpisode.airingAt,
          episode: media.nextAiringEpisode.episode,
        }
      : null,
    popularity: media.popularity ?? 0,
    favourites: media.favourites ?? 0,
    source: media.source ?? null,
    trailer,
  };
}

export async function kuhiGet<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<T> {
  const url = new URL(`${KUHI_API_URL}${path}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(60000),
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      result?.detail ||
      result?.message ||
      `Erro HTTP ${response.status} na Kuhi API`;

    throw new Error(String(message));
  }

  return result as T;
}

function collectionInfo(data: KuhiCollection): PageInfo {
  const perPage = Math.max(1, data.perPage || 20);
  const total = data.total ?? 0;

  return {
    total,
    currentPage: data.page ?? 1,
    lastPage: Math.max(1, Math.ceil(total / perPage)),
    hasNextPage: Boolean(data.hasNextPage),
  };
}

async function kuhiCollection(
  endpoint: string,
  params: Record<string, string | number | undefined>,
) {
  const result = await kuhiGet<KuhiCollection>(endpoint, params);

  return {
    media: (result.results ?? [])
      .filter((anime) => !anime.isAdult)
      .map(mapAnime),
    info: collectionInfo(result),
  };
}

export type HomeFeed = {
  featured: AnimeCard | null;
  airing: AnimeCard[];
  popular: AnimeCard[];
  top: AnimeCard[];
  season: AnimeCard[];
  upcoming: AnimeCard[];
  seasonName: string;
  seasonYear: number;
  nextSeasonName: string;
  nextSeasonYear: number;
};

export const getHome = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomeFeed> => {
    const now = currentSeason();
    const next = shiftSeason(now, 1);

    const [airing, popular, top, season, upcoming] = await Promise.all([
      kuhiCollection("/anime/filter", {
        status: "RELEASING",
        sort: "TRENDING_DESC",
        page: 1,
        per_page: 12,
      }),
      kuhiCollection("/anime/popular", {
        page: 1,
        per_page: 12,
      }),
      kuhiCollection("/anime/filter", {
        sort: "SCORE_DESC",
        page: 1,
        per_page: 12,
      }),
      kuhiCollection("/anime/filter", {
        season: now.season,
        year: now.year,
        sort: "POPULARITY_DESC",
        page: 1,
        per_page: 12,
      }),
      kuhiCollection("/anime/filter", {
        season: next.season,
        year: next.year,
        sort: "POPULARITY_DESC",
        page: 1,
        per_page: 12,
      }),
    ]);

    const featured =
      airing.media.find((anime) => anime.banner && anime.synopsis) ??
      airing.media[0] ??
      season.media[0] ??
      popular.media[0] ??
      null;

    return {
      featured,
      airing: airing.media,
      popular: popular.media,
      top: top.media,
      season: season.media,
      upcoming: upcoming.media,
      seasonName: now.season,
      seasonYear: now.year,
      nextSeasonName: next.season,
      nextSeasonYear: next.year,
    };
  },
);

export const browseAnime = createServerFn({ method: "GET" })
  .validator((input: unknown) =>
    parseExplore((input ?? {}) as Record<string, unknown>),
  )
  .handler(async ({ data }: { data: ExploreSearch }) => {
    const params = {
      page: data.page,
      per_page: 24,
    };

    const result = data.q
      ? await kuhiCollection("/anime/search", {
          ...params,
          query: data.q,
        })
      : await kuhiCollection("/anime/filter", {
          ...params,
          genre: data.genre || undefined,
          format: data.format === "ALL" ? undefined : data.format,
          status: data.status === "ALL" ? undefined : data.status,
          sort: data.sort,
        });

    return {
      info: result.info,
      media: result.media,
    };
  });

export const browseSeason = createServerFn({ method: "GET" })
  .validator((input: unknown) =>
    parseSeason((input ?? {}) as Record<string, unknown>),
  )
  .handler(async ({ data }: { data: SeasonSearch }) => {
    const result = await kuhiCollection("/anime/filter", {
      season: data.season,
      year: data.year,
      sort: "POPULARITY_DESC",
      page: data.page,
      per_page: 24,
    });

    return {
      info: result.info,
      media: result.media,
    };
  });

export function kuhiAnimeInfo(id: number) {
  return kuhiGet<KuhiAnime>(`/anime/info/${id}`);
}

export function kuhiAnimeEpisodes(id: number) {
  return kuhiGet<KuhiEpisodesResponse>(`/anime/episodes/${id}`);
}

export function kuhiAnimeExtract(
  id: number,
  episode: number,
  type: "sub" | "dub" = "sub",
) {
  return kuhiGet<KuhiExtractResponse>(
    `/anime/extract/${id}`,
    {
      e: episode,
      type,
    },
  );
}

export const surpriseAnime = createServerFn({ method: "GET" }).handler(
  async () => {
    const page = 1 + Math.floor(Math.random() * 10);

    const result = await kuhiGet<KuhiCollection>("/anime/popular", {
      page,
      per_page: 20,
    });

    const pool = (result.results ?? []).filter((anime) => !anime.isAdult);

    const pick = pool[Math.floor(Math.random() * pool.length)];

    if (!pick) {
      throw new Error("Não achei um anime agora. Tente de novo.");
    }

    return { id: pick.id };
  },
);

type KuhiScheduleAnime = KuhiAnime & {
  next_episode?: number | null;
  airingAt?: number | null;
  timeUntilAiring?: number | null;
};

type KuhiScheduleResponse = {
  page: number;
  perPage: number;
  total: number;
  hasNextPage: boolean;
  results: KuhiScheduleAnime[];
};

function scheduleDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const read = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
  };
}

function scheduleDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function scheduleAddDays(
  year: number,
  month: number,
  day: number,
  amount: number,
) {
  const date = new Date(Date.UTC(year, month - 1, day + amount));

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function scheduleWeekWindow(offset: number) {
  const today = scheduleDateParts(new Date());

  const weekday = new Date(
    Date.UTC(today.year, today.month - 1, today.day),
  ).getUTCDay();

  const toMonday = weekday === 0 ? -6 : 1 - weekday;

  const monday = scheduleAddDays(
    today.year,
    today.month,
    today.day,
    toMonday + offset * 7,
  );

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = scheduleAddDays(
      monday.year,
      monday.month,
      monday.day,
      index,
    );

    const stamp = new Date(
      Date.UTC(date.year, date.month - 1, date.day, 15),
    );

    return {
      key: scheduleDateKey(date.year, date.month, date.day),
      weekday: stamp.toLocaleDateString("pt-BR", {
        timeZone: "UTC",
        weekday: "short",
      }),
      day: stamp.toLocaleDateString("pt-BR", {
        timeZone: "UTC",
        day: "2-digit",
      }),
      full: stamp.toLocaleDateString("pt-BR", {
        timeZone: "UTC",
        weekday: "long",
        day: "2-digit",
        month: "long",
      }),
    };
  });

  return {
    days,
    todayKey: scheduleDateKey(today.year, today.month, today.day),
    start: Date.UTC(
      monday.year,
      monday.month - 1,
      monday.day,
      3,
    ) / 1000,
    end: Date.UTC(
      monday.year,
      monday.month - 1,
      monday.day + 7,
      3,
    ) / 1000,
  };
}

export const getSchedule = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const week = Number(
      (input as { week?: unknown } | null)?.week ?? 0,
    );

    return {
      week: Number.isFinite(week)
        ? Math.min(8, Math.max(-8, Math.trunc(week)))
        : 0,
    };
  })
  .handler(async ({ data }) => {
    const window = scheduleWeekWindow(data.week);

    const buckets = new Map<string, ScheduleDay["items"]>();

    for (const day of window.days) {
      buckets.set(day.key, []);
    }

    if (data.week >= 0) {
      for (let page = 1; page <= 20; page += 1) {
        const response = await kuhiGet<KuhiScheduleResponse>(
          "/anime/schedule",
          {
            page,
            per_page: 50,
          },
        );

        for (const anime of response.results ?? []) {
          const airingAt = anime.airingAt;
          const episode = anime.next_episode;

          if (!airingAt || !episode || anime.isAdult) continue;

          if (airingAt < window.start || airingAt >= window.end) {
            continue;
          }

          const date = scheduleDateParts(
            new Date(airingAt * 1000),
          );

          const key = scheduleDateKey(
            date.year,
            date.month,
            date.day,
          );

          const bucket = buckets.get(key);

          if (!bucket) continue;

          const itemKey = `${anime.id}-${episode}`;

          if (bucket.some((item) => item.key === itemKey)) {
            continue;
          }

          bucket.push({
            key: itemKey,
            mediaId: anime.id,
            title:
              anime.title?.english ||
              anime.title?.romaji ||
              anime.title?.native ||
              "Sem título",
            cover:
              anime.coverImage?.large ||
              anime.coverImage?.extraLarge ||
              null,
            score: anime.averageScore ?? anime.meanScore ?? null,
            episode,
            time: new Date(airingAt * 1000).toLocaleTimeString(
              "pt-BR",
              {
                timeZone: "America/Sao_Paulo",
                hour: "2-digit",
                minute: "2-digit",
              },
            ),
          });
        }

        const lastAiring = response.results?.at(-1)?.airingAt;

        if (
          !response.hasNextPage ||
          (lastAiring != null && lastAiring >= window.end)
        ) {
          break;
        }
      }
    }

    return {
      week: data.week,
      todayKey: window.todayKey,
      days: window.days.map((day) => ({
        ...day,
        items: buckets.get(day.key) ?? [],
      })),
    };
  });
