import { createServerFn } from "@tanstack/react-start";

import { initializeAnimeSdkProviders } from "@/lib/anime-sdk-providers";
import { getAnimeSdkEpisodes } from "@/lib/anime-sdk";

/**
 * Consulta episódios disponíveis para um anime.
 *
 * A integração com os provedores acontece exclusivamente
 * dentro do servidor.
 */
export const getYoruAnimeEpisodes = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => {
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

    return { id };
  })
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
