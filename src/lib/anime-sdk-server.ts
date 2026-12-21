import { createServerFn } from "@tanstack/react-start";
import type { ContentLanguage } from "anime-sdk";

import { initializeAnimeSdkProviders } from "@/lib/anime-sdk-providers";
import {
  getAnimeSdkEpisodes,
  resolveAnimeSdkStream,
} from "@/lib/anime-sdk";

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
        availableLanguages: episode.availableLanguages ?? [],
      })),
    };
  });

/**
 * Resolve a fonte de vídeo de um episódio.
 *
 * As URLs são resolvidas sob demanda e não ficam em cache.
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

    return {
      id,
      episode,
      language,
    };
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
      throw new Error("Nenhuma fonte de vídeo válida foi encontrada.");
    }

    return {
      providerId: result.providerId,
      streams,
    };
  });
