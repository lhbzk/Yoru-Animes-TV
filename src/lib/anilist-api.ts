import { createServerFn } from "@tanstack/react-start";
import {
  type AnimeCard,
  type AnimeDetail,
  type ExploreSearch,
  type PageInfo,
  type SeasonSearch,
  currentSeason,
  parseExplore,
  parseSeason,
  plainText,
  shiftSeason,
} from "@/lib/anime";

const ENDPOINT = "https://graphql.anilist.co";
const TTL = 10 * 60 * 1000;

type CacheEntry = { at: number; data: unknown };
const cache = new Map<string, CacheEntry>();

const CARD_FIELDS = `
  id
  title { romaji english native }
  coverImage { extraLarge large color }
  bannerImage
  description(asHtml: false)
  averageScore
  popularity
  favourites
  episodes
  duration
  status
  season
  seasonYear
  format
  genres
  source
  trailer { id site }
  nextAiringEpisode { airingAt episode }
  studios(isMain: true) { nodes { name } }
`;

type RawMedia = {
  id: number;
  isAdult?: boolean | null;
  type?: string | null;
  title: { romaji: string | null; english: string | null; native: string | null };
  coverImage?: { extraLarge?: string | null; large?: string | null; color?: string | null } | null;
  bannerImage?: string | null;
  description?: string | null;
  averageScore?: number | null;
  popularity?: number | null;
  favourites?: number | null;
  episodes?: number | null;
  duration?: number | null;
  status?: string | null;
  season?: string | null;
  seasonYear?: number | null;
  format?: string | null;
  genres?: string[] | null;
  source?: string | null;
  trailer?: { id?: string | null; site?: string | null } | null;
  nextAiringEpisode?: { airingAt: number; episode: number } | null;
  studios?: { nodes: { name: string }[] } | null;
};

function mapCard(media: RawMedia): AnimeCard {
  const trailer =
    media.trailer?.id && media.trailer.site
      ? { id: media.trailer.id, site: media.trailer.site.toLowerCase() }
      : null;
  return {
    id: media.id,
    title: media.title.english || media.title.romaji || media.title.native || "Sem título",
    romaji: media.title.romaji,
    native: media.title.native,
    cover: media.coverImage?.extraLarge || media.coverImage?.large || null,
    banner: media.bannerImage ?? null,
    score: media.averageScore ?? null,
    episodes: media.episodes ?? null,
    duration: media.duration ?? null,
    format: media.format ?? "TV",
    status: media.status ?? "FINISHED",
    season: media.season ?? null,
    year: media.seasonYear ?? null,
    genres: media.genres ?? [],
    synopsis: plainText(media.description),
    studios: media.studios?.nodes.map((node) => node.name) ?? [],
    nextEpisode: media.nextAiringEpisode
      ? { at: media.nextAiringEpisode.airingAt, episode: media.nextAiringEpisode.episode }
      : null,
    popularity: media.popularity ?? 0,
    favourites: media.favourites ?? 0,
    source: media.source ?? null,
    trailer,
  };
}

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const key = JSON.stringify({ query, variables });
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data as T;

  let last = "A API de animes não respondeu.";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status === 429) {
      last = "A API de animes está no limite. Espere um instante e tente de novo.";
      const retryAfter = Number(res.headers.get("retry-after"));
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 1500) : 700;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }
    const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
    if (json.errors?.some((error) => /not found/i.test(error.message))) {
      throw new Error("NOT_FOUND");
    }
    if (!res.ok || !json.data) {
      throw new Error(json.errors?.[0]?.message ?? `Falha na API (${res.status})`);
    }
    if (cache.size > 80) {
      const oldest = cache.keys().next().value;
      if (oldest) cache.delete(oldest);
    }
    cache.set(key, { at: Date.now(), data: json.data });
    return json.data;
  }
  throw new Error(last);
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

export const getHome = createServerFn({ method: "GET" }).handler(async (): Promise<HomeFeed> => {
  const now = currentSeason();
  const next = shiftSeason(now, 1);
  const data = await gql<{
    airing: { media: RawMedia[] };
    popular: { media: RawMedia[] };
    top: { media: RawMedia[] };
    season: { media: RawMedia[] };
    upcoming: { media: RawMedia[] };
  }>(
    `query ($season: MediaSeason, $year: Int, $nextSeason: MediaSeason, $nextYear: Int) {
      airing: Page(page: 1, perPage: 12) {
        media(type: ANIME, status: RELEASING, sort: TRENDING_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      popular: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      top: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: SCORE_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      season: Page(page: 1, perPage: 12) {
        media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      upcoming: Page(page: 1, perPage: 12) {
        media(type: ANIME, season: $nextSeason, seasonYear: $nextYear, sort: POPULARITY_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
    }`,
    { season: now.season, year: now.year, nextSeason: next.season, nextYear: next.year },
  );
  const airing = data.airing.media.map(mapCard);
  const season = data.season.media.map(mapCard);
  const featured = airing.find((item) => item.banner && item.synopsis) ?? airing[0] ?? season[0] ?? null;
  return {
    featured,
    airing,
    popular: data.popular.media.map(mapCard),
    top: data.top.media.map(mapCard),
    season,
    upcoming: data.upcoming.media.map(mapCard),
    seasonName: now.season,
    seasonYear: now.year,
    nextSeasonName: next.season,
    nextSeasonYear: next.year,
  };
});

export const browseAnime = createServerFn({ method: "GET" })
  .validator((input: unknown) => parseExplore((input ?? {}) as Record<string, unknown>))
  .handler(async ({ data }: { data: ExploreSearch }) => {
    console.log("[yoru] browse", JSON.stringify(data));
    const result = await gql<{
      Page: { pageInfo: PageInfo; media: RawMedia[] };
    }>(
      `query ($page: Int, $search: String, $genre: String, $format: MediaFormat, $status: MediaStatus, $sort: [MediaSort]) {
        Page(page: $page, perPage: 24) {
          pageInfo { total currentPage lastPage hasNextPage }
          media(type: ANIME, search: $search, genre: $genre, format: $format, status: $status, sort: $sort, isAdult: false) {
            ${CARD_FIELDS}
          }
        }
      }`,
      {
        page: data.page,
        search: data.q || null,
        genre: data.genre || null,
        format: data.format === "ALL" ? null : data.format,
        status: data.status === "ALL" ? null : data.status,
        sort: [data.sort],
      },
    );
    return {
      info: result.Page.pageInfo,
      media: result.Page.media.map(mapCard),
    };
  });

export const browseSeason = createServerFn({ method: "GET" })
  .validator((input: unknown) => parseSeason((input ?? {}) as Record<string, unknown>))
  .handler(async ({ data }: { data: SeasonSearch }) => {
    const result = await gql<{
      Page: { pageInfo: PageInfo; media: RawMedia[] };
    }>(
      `query ($page: Int, $season: MediaSeason, $year: Int) {
        Page(page: $page, perPage: 24) {
          pageInfo { total currentPage lastPage hasNextPage }
          media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC, isAdult: false) {
            ${CARD_FIELDS}
          }
        }
      }`,
      { page: data.page, season: data.season, year: data.year },
    );
    return {
      info: result.Page.pageInfo,
      media: result.Page.media.map(mapCard),
    };
  });

export const getAnime = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const id = Number((input as { id?: unknown } | null)?.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2_000_000_000) {
      throw new Error("NOT_FOUND");
    }
    return { id };
  })
  .handler(async ({ data }): Promise<AnimeDetail | null> => {
    let result: { Media: RawDetail | null };
    try {
      result = await gql<{ Media: RawDetail | null }>(
        `query ($id: Int) {
          Media(id: $id, type: ANIME) {
            ${CARD_FIELDS}
            isAdult
            tags { name rank isGeneralSpoiler isMediaSpoiler }
            characters(perPage: 12, sort: [ROLE]) {
              edges {
                role
                node { id name { full } image { large } }
                voiceActors(language: JAPANESE) { id name { full } image { large } }
              }
            }
            relations {
              edges {
                relationType
                node {
                  id
                  type
                  isAdult
                  format
                  title { romaji english }
                  coverImage { large }
                }
              }
            }
            recommendations(perPage: 12, sort: RATING_DESC) {
              nodes {
                mediaRecommendation {
                  id
                  type
                  isAdult
                  format
                  title { romaji english native }
                  coverImage { large }
                  averageScore
                  episodes
                  status
                  season
                  seasonYear
                  genres
                }
              }
            }
            streamingEpisodes { title thumbnail url site }
          }
        }`,
        { id: data.id },
      );
    } catch (error) {
      if (error instanceof Error && error.message === "NOT_FOUND") return null;
      throw error;
    }
    const media = result.Media;
    if (!media || media.isAdult) return null;
    const card = mapCard(media);
    const streams: AnimeDetail["streams"] = [];
    const seenSites = new Set<string>();
    for (const episode of media.streamingEpisodes ?? []) {
      if (!episode?.site || !episode.url || seenSites.has(episode.site)) continue;
      seenSites.add(episode.site);
      streams.push({ site: episode.site, url: episode.url });
      if (streams.length >= 4) break;
    }
    return {
      ...card,
      tags: (media.tags ?? [])
        .filter((tag) => tag.rank >= 60 && !tag.isGeneralSpoiler && !tag.isMediaSpoiler)
        .slice(0, 8)
        .map((tag) => tag.name),
      characters: (media.characters?.edges ?? []).map((edge) => ({
        id: edge.node.id,
        name: edge.node.name.full,
        image: edge.node.image?.large ?? null,
        role: edge.role ?? "SUPPORTING",
        actor: edge.voiceActors?.[0]?.name.full ?? null,
        actorImage: edge.voiceActors?.[0]?.image?.large ?? null,
      })),
      relations: (media.relations?.edges ?? [])
        .flatMap((edge) => {
          const node = edge.node;
          if (!node || node.type !== "ANIME" || node.isAdult) return [];
          return [
            {
              id: node.id,
              title: node.title.english || node.title.romaji || "Sem título",
              cover: node.coverImage?.large ?? null,
              relation: edge.relationType,
              format: node.format ?? "TV",
            },
          ];
        })
        .slice(0, 12),
      recommendations: (media.recommendations?.nodes ?? [])
        .flatMap((node) => {
          const item = node.mediaRecommendation;
          if (!item || item.type !== "ANIME" || item.isAdult) return [];
          return [mapCard(item)];
        })
        .slice(0, 12),
      streams,
    };
  });

type RawDetail = RawMedia & {
  isAdult?: boolean | null;
  tags?: { name: string; rank: number; isGeneralSpoiler: boolean; isMediaSpoiler: boolean }[] | null;
  characters?: {
    edges: {
      role: string | null;
      node: { id: number; name: { full: string }; image: { large: string | null } | null };
      voiceActors: { id: number; name: { full: string }; image: { large: string | null } | null }[];
    }[];
  } | null;
  relations?: {
    edges: {
      relationType: string;
      node: {
        id: number;
        type: string;
        isAdult: boolean;
        format: string | null;
        title: { romaji: string | null; english: string | null };
        coverImage: { large: string | null } | null;
      } | null;
    }[];
  } | null;
  recommendations?: {
    nodes: { mediaRecommendation: (RawMedia & { type?: string; isAdult?: boolean }) | null }[];
  } | null;
  streamingEpisodes?: { title: string | null; thumbnail: string | null; url: string | null; site: string | null }[] | null;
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

export const getSchedule = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const week = Number((input as { week?: unknown } | null)?.week ?? 0);
    const safe = Number.isFinite(week) ? Math.min(8, Math.max(-8, Math.trunc(week))) : 0;
    return { week: safe };
  })
  .handler(async ({ data }) => {
    const window = weekWindow(data.week);
    const rows: {
      airingAt: number;
      episode: number;
      media: {
        id: number;
        type?: string | null;
        isAdult?: boolean | null;
        title: { romaji: string | null; english: string | null };
        coverImage?: { large?: string | null } | null;
        averageScore?: number | null;
      } | null;
    }[] = [];
    for (let page = 1; page <= 3; page += 1) {
      const result = await gql<{
        Page: {
          pageInfo: { hasNextPage: boolean };
          airingSchedules: typeof rows;
        };
      }>(
        `query ($page: Int, $from: Int, $to: Int) {
          Page(page: $page, perPage: 50) {
            pageInfo { hasNextPage }
            airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
              airingAt
              episode
              media {
                id
                type
                isAdult
                title { romaji english }
                coverImage { large }
                averageScore
              }
            }
          }
        }`,
        { page, from: window.from, to: window.to },
      );
      rows.push(...result.Page.airingSchedules);
      if (!result.Page.pageInfo.hasNextPage) break;
    }

    const buckets = new Map<string, ScheduleDay["items"]>();
    for (const day of window.days) buckets.set(day.key, []);
    for (const row of rows) {
      if (!row.media || row.media.isAdult || row.media.type !== "ANIME") continue;
      const key = spDateKey(row.airingAt);
      const bucket = buckets.get(key);
      if (!bucket) continue;
      const itemKey = `${row.media.id}-${row.episode}`;
      if (bucket.some((item) => item.key === itemKey)) continue;
      bucket.push({
        key: itemKey,
        mediaId: row.media.id,
        title: row.media.title.english || row.media.title.romaji || "Sem título",
        cover: row.media.coverImage?.large ?? null,
        score: row.media.averageScore ?? null,
        episode: row.episode,
        time: new Date(row.airingAt * 1000).toLocaleTimeString("pt-BR", {
          timeZone: "America/Sao_Paulo",
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    }
    return {
      week: data.week,
      todayKey: window.todayKey,
      days: window.days.map((day) => ({ ...day, items: buckets.get(day.key) ?? [] })),
    };
  });

export const surpriseAnime = createServerFn({ method: "GET" }).handler(async () => {
  const page = 1 + Math.floor(Math.random() * 25);
  const result = await gql<{ Page: { media: RawMedia[] } }>(
    `query ($page: Int) {
      Page(page: $page, perPage: 20) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false, averageScore_greater: 70) {
          id
          title { romaji english native }
        }
      }
    }`,
    { page },
  );
  const pool = result.Page.media;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (!pick) throw new Error("Não achei um anime agora. Tente de novo.");
  return { id: pick.id };
});

function spParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { y: read("year"), m: read("month"), d: read("day") };
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function dateKey(y: number, m: number, d: number) {
  return `${y}-${pad(m)}-${pad(d)}`;
}

function addCalendarDays(y: number, m: number, d: number, amount: number) {
  const next = new Date(Date.UTC(y, m - 1, d + amount));
  return { y: next.getUTCFullYear(), m: next.getUTCMonth() + 1, d: next.getUTCDate() };
}

function weekdayOf(y: number, m: number, d: number) {
  return new Date(Date.UTC(y, m - 1, d, 15)).getUTCDay();
}

function spDateKey(unix: number) {
  const { y, m, d } = spParts(new Date(unix * 1000));
  return dateKey(y, m, d);
}

function weekWindow(offset: number) {
  const today = spParts(new Date());
  const weekday = weekdayOf(today.y, today.m, today.d);
  const toMonday = weekday === 0 ? -6 : 1 - weekday;
  const monday = addCalendarDays(today.y, today.m, today.d, toMonday + offset * 7);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addCalendarDays(monday.y, monday.m, monday.d, index);
    const stamp = new Date(Date.UTC(date.y, date.m - 1, date.d, 15));
    return {
      key: dateKey(date.y, date.m, date.d),
      weekday: stamp.toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "short" }),
      day: stamp.toLocaleDateString("pt-BR", { timeZone: "UTC", day: "2-digit" }),
      full: stamp.toLocaleDateString("pt-BR", {
        timeZone: "UTC",
        weekday: "long",
        day: "2-digit",
        month: "long",
      }),
    };
  });
  const start = Date.UTC(monday.y, monday.m - 1, monday.d, 3) / 1000;
  const endDate = addCalendarDays(monday.y, monday.m, monday.d, 7);
  const end = Date.UTC(endDate.y, endDate.m - 1, endDate.d, 3) / 1000;
  return {
    from: start - 1,
    to: end,
    todayKey: dateKey(today.y, today.m, today.d),
    days,
  };
}
