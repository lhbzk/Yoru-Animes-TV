
import {
  AnilistMeta,
  HttpClient,
  type IMediaMetadata,
  type IMetaSearchResult,
  type MediaSeason,
} from "anime-sdk";

/**
 * Integração do anime-sdk com o catálogo do Yoru.
 * Executar somente no servidor.
 */
const http = new HttpClient({
  timeoutMs: 15000,
});

const meta = new AnilistMeta(http);

export type AnimeSdkTitle = IMetaSearchResult;
export type AnimeSdkInfo = IMediaMetadata;

export type AnimeSdkBrowseOptions = {
  page?: number;
  perPage?: number;
  season?: MediaSeason;
  year?: number;
  format?: "TV" | "TV_SHORT" | "MOVIE" | "SPECIAL" | "OVA" | "ONA";
};

export async function browseAnimeSdk(
  kind: "trending" | "popular" | "seasonal" | "top" = "trending",
  options: AnimeSdkBrowseOptions = {},
): Promise<AnimeSdkTitle[]> {
  const results = await meta.browse(kind, {
    catalogType: "ANIME",
    page: options.page ?? 1,
    perPage: Math.min(options.perPage ?? 20, 50),
    ...(options.season ? { season: options.season } : {}),
    ...(options.year ? { year: options.year } : {}),
    ...(options.format ? { format: options.format } : {}),
  });

  return results.filter((anime) => !anime.isAdult);
}

export async function searchAnimeSdk(
  query: string,
): Promise<AnimeSdkTitle[]> {
  const normalized = query.trim().slice(0, 100);

  if (!normalized) return [];

  const results = await meta.search(normalized);

  return results.filter(
    (anime) =>
      anime.catalogType === "ANIME" && !anime.isAdult,
  );
}

export async function getAnimeSdkInfo(
  id: string | number,
): Promise<AnimeSdkInfo> {
  const rawId = String(id).trim();

  if (
    !/^anilist:\d+$/.test(rawId) &&
    !/^\d+$/.test(rawId)
  ) {
    throw new Error("ID de anime inválido.");
  }

  const urn = rawId.startsWith("anilist:")
    ? rawId
    : `anilist:${rawId}`;

  const info = await meta.fetchMediaInfo(urn);

  if (info.catalogType !== "ANIME" || info.isAdult) {
    throw new Error("Anime não encontrado.");
  }

  return info;
}
