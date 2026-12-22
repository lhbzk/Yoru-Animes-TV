
import { createServerFn } from "@tanstack/react-start";
import type { ContentLanguage } from "anime-sdk";

import { plainText, type AnimeDetail } from "@/lib/anime";

const SDK_URL = (
  process.env.ANIME_SDK_URL || "http://127.0.0.1:3001"
).replace(/\/+$/, "");

const META_PROVIDER = "anilist";

const CONTENT_PROVIDERS = [
  "allmanga",
  "gogoanime",
  "goyabu",
  "anikoto",
  "megaplay",
  "animeparadise",
] as const;

type SdkEpisode = {
  id: string;
  title: string;
  number: number;
  thumbnailUrl?: string;
  description?: string;
  airDate?: string;
  isFiller?: boolean;
  isRecap?: boolean;
  availableLanguages?: string[];
};

type SdkVideo = {
  sourceUrl: string;
  isHLS: boolean;
  quality: string;
  language?: string;
  subtitles?: {
    url: string;
    language: string;
    label: string;
    format?: string;
  }[];
};

type SdkInfo = {
  catalogType?: string;
  isAdult?: boolean;
  title: {
    english?: string;
    romaji?: string;
    native?: string;
    userPreferred?: string;
  };
  cover?: {
    large?: string;
    medium?: string;
    small?: string;
  };
  banner?: string;
  score?: number;
  episodeCount?: number;
  durationMinutes?: number;
  format?: string;
  status?: string;
  season?: string;
  year?: number;
  genres?: string[];
  description?: string;
  studios?: string[];
  trailer?: string;
  tags?: string[];
};

async function sdkGet<T>(
  path: string,
  params: Record<string, string | number>,
): Promise<T> {
  const url = new URL(path, `${SDK_URL}/`);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(60000),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      result &&
      typeof result === "object" &&
      "error" in result &&
      typeof result.error === "string"
        ? result.error
        : `Erro HTTP ${response.status} no Anime SDK.`;

    throw new Error(message);
  }

  return result as T;
}

function validateAnimeId(input: unknown) {
  const id = Number(
    (input as { id?: unknown } | null)?.id,
  );

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    id > 2_000_000_000
  ) {
    throw new Error("ID de anime inválido.");
  }

  return id;
}

function normalizeTrailer(value: string | null | undefined) {
  if (!value || typeof value !== "string") return null;

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();

    let id: string | null = null;

    if (hostname.includes("youtu.be")) {
      id = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (
      hostname.includes("youtube.com") ||
      hostname.includes("youtube-nocookie.com")
    ) {
      id =
        url.searchParams.get("v") ??
        url.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] ??
        null;
    }

    return id ? { id, site: "youtube" } : null;
  } catch {
    return null;
  }
}

function isValidEpisode(episode: SdkEpisode) {
  return (
    typeof episode.id === "string" &&
    typeof episode.number === "number" &&
    Number.isFinite(episode.number) &&
    episode.number > 0
  );
}

/**
 * Carrega informações do anime pelo AniList através do Anime SDK.
 */
export const getYoruAnimeInfo = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => ({
    id: validateAnimeId(input),
  }))
  .handler(async ({ data }): Promise<AnimeDetail> => {
    const info = await sdkGet<SdkInfo>("/meta/info", {
      provider: META_PROVIDER,
      id: `${META_PROVIDER}:${data.id}`,
    });

    if (info.catalogType !== "ANIME" || info.isAdult) {
      throw new Error("Este conteúdo não está disponível.");
    }

    const title =
      info.title.english ||
      info.title.romaji ||
      info.title.native ||
      info.title.userPreferred ||
      "Sem título";

    return {
      id: data.id,
      title,
      romaji: info.title.romaji ?? null,
      native: info.title.native ?? null,
      cover:
        info.cover?.large ??
        info.cover?.medium ??
        info.cover?.small ??
        null,
      banner: info.banner ?? null,
      score: info.score ?? null,
      episodes: info.episodeCount ?? null,
      duration: info.durationMinutes ?? null,
      format: info.format ?? "TV",
      status: info.status ?? "FINISHED",
      season: info.season ?? null,
      year: info.year ?? null,
      genres: info.genres ?? [],
      synopsis: plainText(info.description),
      studios: info.studios ?? [],
      nextEpisode: null,
      popularity: 0,
      favourites: 0,
      source: null,
      trailer: normalizeTrailer(info.trailer),
      tags: info.tags ?? [],
      characters: [],
      relations: [],
      recommendations: [],
      streams: [],
    };
  });

/**
 * Procura episódios nos provedores registrados.
 * Mantém o ID original de cada episódio fornecido pelo SDK.
 */
export const getYoruAnimeEpisodes = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => ({
    id: validateAnimeId(input),
  }))
  .handler(async ({ data }) => {
    const animeId = `${META_PROVIDER}:${data.id}`;

    for (const providerId of CONTENT_PROVIDERS) {
      try {
        const episodes = await sdkGet<SdkEpisode[]>(
          "/meta/content",
          {
            provider: META_PROVIDER,
            id: animeId,
            contentProvider: providerId,
          },
        );

        if (!Array.isArray(episodes)) continue;

        const validEpisodes = episodes
          .filter(isValidEpisode)
          .sort((a, b) => a.number - b.number);

        if (validEpisodes.length === 0) continue;

        return {
          available: true,
          providerId,
          episodes: validEpisodes.map((episode) => ({
            id: episode.id,
            title: episode.title ?? "",
            number: episode.number,
            thumbnailUrl: episode.thumbnailUrl ?? null,
            description: episode.description ?? null,
            airDate: episode.airDate ?? null,
            isFiller: episode.isFiller ?? false,
            isRecap: episode.isRecap ?? false,
            availableLanguages:
              episode.availableLanguages ?? [],
          })),
        };
      } catch (error) {
        console.warn(
          `[Yoru SDK] Falha no provedor ${providerId}:`,
          error instanceof Error ? error.message : error,
        );
      }
    }

    return {
      available: false,
      providerId: null,
      episodes: [],
    };
  });

/**
 * Resolve o vídeo usando o endpoint oficial do SDK.
 * As URLs do proxy e das legendas são mantidas sem alterações.
 */
export const getYoruAnimeStream = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => {
    const value = input as {
      id?: unknown;
      episode?: unknown;
      language?: unknown;
    } | null;

    const id = validateAnimeId(value);
    const episode = Number(value?.episode);

    if (
      !Number.isFinite(episode) ||
      episode <= 0 ||
      episode > 10000
    ) {
      throw new Error("Número de episódio inválido.");
    }

    const allowedLanguages: ContentLanguage[] = [
      "sub",
      "dub",
      "raw",
    ];

    const language = allowedLanguages.includes(
      value?.language as ContentLanguage,
    )
      ? (value?.language as ContentLanguage)
      : "sub";

    return { id, episode, language };
  })
  .handler(async ({ data }) => {
    const animeId = `${META_PROVIDER}:${data.id}`;

    for (const providerId of CONTENT_PROVIDERS) {
      try {
        const result = await sdkGet<{
          type: string;
          streams?: SdkVideo[];
        }>("/meta/stream", {
          provider: META_PROVIDER,
          id: animeId,
          episode: data.episode,
          contentProvider: providerId,
          language: data.language,
        });

        if (result.type !== "video" || !Array.isArray(result.streams)) {
          continue;
        }

        const streams = result.streams
          .filter(
            (stream) =>
              typeof stream.sourceUrl === "string" &&
              /^https?:\/\//i.test(stream.sourceUrl),
          )
          .map((stream) => ({
            sourceUrl: stream.sourceUrl,
            isHLS: stream.isHLS,
            quality: stream.quality,
            language: stream.language ?? data.language,
            subtitles: stream.subtitles ?? [],
          }));

        if (streams.length === 0) continue;

        return {
          providerId,
          streams,
        };
      } catch (error) {
        console.warn(
          `[Yoru SDK] Falha ao resolver ${providerId}:`,
          error instanceof Error ? error.message : error,
        );
      }
    }

    throw new Error(
      "Nenhum provedor conseguiu resolver o vídeo deste episódio.",
    );
  });
