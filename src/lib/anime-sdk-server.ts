
import { createServerFn } from "@tanstack/react-start";

import {
  plainText,
  type AnimeDetail,
} from "@/lib/anime";

import {
  kuhiAnimeEpisodes,
  kuhiAnimeExtract,
  kuhiAnimeInfo,
} from "@/lib/kuhi-api";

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

function normalizeTrailer(
  trailer?: { id?: string; site?: string } | null,
) {
  if (
    trailer?.id &&
    trailer.site?.toLowerCase() === "youtube"
  ) {
    return {
      id: trailer.id,
      site: "youtube",
    };
  }

  return null;
}

function animeTitle(info: {
  title?: {
    english?: string | null;
    romaji?: string | null;
    native?: string | null;
  };
}) {
  return (
    info.title?.english ||
    info.title?.romaji ||
    info.title?.native ||
    "Sem título"
  );
}

export const getYoruAnimeInfo = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => ({
    id: validateAnimeId(input),
  }))
  .handler(async ({ data }): Promise<AnimeDetail> => {
    const info = await kuhiAnimeInfo(data.id);

    if (info.isAdult) {
      throw new Error("Este conteúdo não está disponível.");
    }

    const characters = (info.characters?.edges ?? [])
      .filter((edge) => edge.node)
      .map((edge) => ({
        id: edge.node!.id,
        name:
          edge.node!.name?.full ||
          "Personagem desconhecido",
        image: edge.node!.image?.large ?? null,
        role: edge.role ?? "BACKGROUND",
        actor: edge.voiceActors?.[0]?.name?.full ?? null,
        actorImage:
          edge.voiceActors?.[0]?.image?.large ?? null,
      }));

    const relations = (info.relations?.edges ?? [])
      .filter((edge) => edge.node)
      .map((edge) => ({
        id: edge.node!.id,
        title: animeTitle(edge.node!),
        cover:
          edge.node!.coverImage?.extraLarge ??
          edge.node!.coverImage?.large ??
          null,
        relation: edge.relationType ?? "OTHER",
        format: edge.node!.format ?? "TV",
      }));

    const recommendations = (
      info.recommendations?.nodes ?? []
    )
      .map((item) => item.mediaRecommendation)
      .filter((item): item is NonNullable<typeof item> =>
        Boolean(item && !item.isAdult),
      )
      .map((item) => ({
        id: item.id,
        title: animeTitle(item),
        romaji: item.title?.romaji ?? null,
        native: item.title?.native ?? null,
        cover:
          item.coverImage?.extraLarge ??
          item.coverImage?.large ??
          null,
        banner: item.bannerImage ?? null,
        score:
          item.meanScore ??
          item.averageScore ??
          null,
        episodes: item.episodes ?? null,
        duration: item.duration ?? null,
        format: item.format ?? "TV",
        status: item.status ?? "UNKNOWN",
        season: item.season ?? null,
        year: item.seasonYear ?? null,
        genres: item.genres ?? [],
        synopsis: "",
        studios: [],
        nextEpisode: null,
        popularity: item.popularity ?? 0,
        favourites: item.favourites ?? 0,
        source: item.source ?? null,
        trailer: null,
      }));

    return {
      id: info.id,
      title: animeTitle(info),
      romaji: info.title?.romaji ?? null,
      native: info.title?.native ?? null,
      cover:
        info.coverImage?.extraLarge ??
        info.coverImage?.large ??
        null,
      banner: info.bannerImage ?? null,
      score:
        info.meanScore ??
        info.averageScore ??
        null,
      episodes: info.episodes ?? null,
      duration: info.duration ?? null,
      format: info.format ?? "TV",
      status: info.status ?? "UNKNOWN",
      season: info.season ?? null,
      year: info.seasonYear ?? null,
      genres: info.genres ?? [],
      synopsis: plainText(info.description),
      studios: (info.studios?.nodes ?? []).map(
        (studio) => studio.name,
      ),
      nextEpisode: info.nextAiringEpisode
        ? {
            at: info.nextAiringEpisode.airingAt,
            episode: info.nextAiringEpisode.episode,
          }
        : null,
      popularity: info.popularity ?? 0,
      favourites: info.favourites ?? 0,
      source: info.source ?? null,
      trailer: normalizeTrailer(info.trailer),
      tags: (info.tags ?? [])
        .filter((tag) => tag.rank === undefined || tag.rank >= 60)
        .map((tag) => tag.name),
      characters,
      relations,
      recommendations,
      streams: [],
    };
  });

export const getYoruAnimeEpisodes = createServerFn({
  method: "GET",
})
  .validator((input: unknown) => ({
    id: validateAnimeId(input),
  }))
  .handler(async ({ data }) => {
    const result = await kuhiAnimeEpisodes(data.id);
    const providers = result.providers ?? {};
    const providerNames = Object.keys(providers);

    const byNumber = new Map<
      number,
      {
        id: string;
        title: string;
        number: number;
        thumbnailUrl: string | null;
        description: string | null;
        airDate: string | null;
        isFiller: boolean;
        isRecap: boolean;
        availableLanguages: string[];
      }
    >();

    for (const providerName of providerNames) {
      const provider = providers[providerName];

      // Prioriza a identificação dos episódios dublados.
      for (const language of ["dub", "sub"] as const) {
        const episodes = provider?.episodes?.[language] ?? [];

        for (const episode of episodes) {
          if (
            !Number.isFinite(episode.number) ||
            episode.number <= 0
          ) {
            continue;
          }

          const existing = byNumber.get(episode.number);

          if (existing) {
            if (!existing.availableLanguages.includes(language)) {
              existing.availableLanguages.push(language);
            }
            continue;
          }

          byNumber.set(episode.number, {
            id: episode.id,
            title: episode.title ?? "",
            number: episode.number,
            thumbnailUrl: episode.image ?? null,
            description: episode.description ?? null,
            airDate: episode.airDate ?? null,
            isFiller: episode.filler ?? false,
            isRecap: false,
            availableLanguages: [language],
          });
        }
      }
    }

    const episodes = [...byNumber.values()].sort(
      (a, b) => a.number - b.number,
    );

    return {
      available: episodes.length > 0,
      providerId:
        providerNames.length > 0
          ? `Kuhi · ${providerNames.join(", ")}`
          : null,
      episodes,
    };
  });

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
      episode <= 0 ||
      episode > 10000
    ) {
      throw new Error("Número de episódio inválido.");
    }

    const language: "sub" | "dub" =
      value?.language === "sub" ? "sub" : "dub";

    return { id, episode, language };
  })
  .handler(async ({ data }) => {
    const result = await kuhiAnimeExtract(
      data.id,
      data.episode,
      data.language,
    );

    const streams = (result.streams ?? [])
      .filter(
        (stream) =>
          typeof stream.url === "string" &&
          /^https?:\/\//i.test(stream.url) &&
          typeof stream.type === "string",
      )
      .map((stream, index) => {
        const streamType = stream.type.toLowerCase();
        const subtitles = (stream.subtitles ?? [])
          .filter(
            (track) =>
              typeof track.url === "string" &&
              /^https?:\/\//i.test(track.url),
          )
          .map((track) => ({
            url: track.url,
            language: track.language || "Legenda",
            format: (track.format || "unknown").toLowerCase(),
            default: Boolean(track.default),
          }));

        return {
          sourceUrl: stream.url,
          isHLS: streamType === "hls",
          quality:
            stream.server?.trim() ||
            `Servidor ${index + 1}`,
          language: stream.audio ?? data.language,
          mimeType:
            streamType === "hls"
              ? "application/vnd.apple.mpegurl"
              : streamType === "mp4"
                ? "video/mp4"
                : undefined,
          subtitles,
          intro: stream.intro ?? null,
          outro: stream.outro ?? null,
          thumbnailsVtt: stream.thumbnails_vtt ?? null,
          videoTitle: stream.video_title ?? null,
        };
      });

    if (streams.length === 0) {
      throw new Error(
        data.language === "dub"
          ? "A Kuhi não encontrou uma fonte dublada para este episódio."
          : "A Kuhi não encontrou uma fonte de vídeo para este episódio.",
      );
    }

    return {
      providerId: result.provider ?? "Kuhi",
      streams,
    };
  });
