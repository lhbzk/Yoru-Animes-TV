
import { createServerFn } from "@tanstack/react-start";
import type { ContentLanguage } from "anime-sdk";

import { initializeAnimeSdkProviders } from "@/lib/anime-sdk-providers";
import {
  getAnimeSdkEpisodes,
  getAnimeSdkInfo,
  resolveAnimeSdkStream,
} from "@/lib/anime-sdk";
import { plainText, type AnimeDetail } from "@/lib/anime";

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

    if (id) {
      return { id, site: "youtube" };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Carrega as informações do anime pelo anime-sdk.
 */
export const getYoruAnimeInfo = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => ({
    id: validateAnimeId(input),
  }))
  .handler(async ({ data }): Promise<AnimeDetail> => {
    const info = await getAnimeSdkInfo(data.id);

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
 * Carrega episódios disponíveis.
 */
export const getYoruAnimeEpisodes = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => ({
    id: validateAnimeId(input),
  }))
  .handler(async ({ data }) => {
    initializeAnimeSdkProviders();

    const result = await getAnimeSdkEpisodes(data.id);

    if (!result) {
      return {
        available: false,
        providerId: null,
        episodes: [],
      };
    }

    return {
      available: true,
      providerId: result.providerId,
      episodes: result.episodes.map((episode) => ({
        id: episode.id,
        title: episode.title,
        number: episode.number,
        thumbnailUrl: episode.thumbnailUrl ?? null,
        description: episode.description ?? null,
        airDate: episode.airDate ?? null,
        isFiller: episode.isFiller ?? false,
        isRecap: episode.isRecap ?? false,
        availableLanguages: episode.availableLanguages ?? [],
      })),
    };
  });

/**
 * Resolve a fonte de vídeo de um episódio.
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
      !Number.isInteger(episode) ||
      episode < 1 ||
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
    initializeAnimeSdkProviders();

    const result = await resolveAnimeSdkStream(
      data.id,
      data.episode,
      data.language,
    );

    if (result.stream.type !== "video") {
      throw new Error("A fonte retornada não é um vídeo.");
    }

    const streams = result.stream.streams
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

    if (streams.length === 0) {
      throw new Error(
        "Nenhuma fonte de vídeo válida foi encontrada.",
      );
    }

    return {
      providerId: result.providerId,
      streams,
    };
  });
