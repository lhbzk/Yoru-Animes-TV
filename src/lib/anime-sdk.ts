
import {
  AnilistMeta,
  HttpClient,
  type IMediaMetadata,
  type IMetaSearchResult,
  type IContentUnit,
  type ContentLanguage,
  type ResolvedMediaStream,
  type MediaSeason,
  type BaseProvider,
} from "anime-sdk";

/**
 * Integração central do anime-sdk com o Yoru.
 * Este módulo deve ser utilizado somente no servidor.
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

export type AnimeProviderResult = {
  providerId: string;
  episodes: IContentUnit[];
};

type ProviderAvailability = {
  provider: BaseProvider;
  episodes: IContentUnit[];
};

const providers: BaseProvider[] = [];

const episodeCache = new Map<
  string,
  {
    expiresAt: number;
    result: ProviderAvailability;
  }
>();

const CACHE_TIME = 5 * 60 * 1000;

/**
 * Registra provedores de conteúdo.
 * Somente registre fontes autorizadas para reprodução.
 */
export function registerAnimeContentProviders(
  contentProviders: BaseProvider[],
): void {
  for (const provider of contentProviders) {
    const alreadyRegistered = providers.some(
      (item) => item.id === provider.id,
    );

    if (!alreadyRegistered) {
      providers.push(provider);
    }
  }
}

/**
 * Retorna os provedores registrados.
 */
export function getAnimeContentProviders(): string[] {
  return providers.map((provider) => provider.id);
}

/**
 * Consulta o catálogo.
 */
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

  return results.filter(
    (anime) =>
      anime.catalogType === "ANIME" &&
      !anime.isAdult,
  );
}

/**
 * Pesquisa animes.
 */
export async function searchAnimeSdk(
  query: string,
): Promise<AnimeSdkTitle[]> {
  const normalized = query.trim().slice(0, 100);

  if (!normalized) return [];

  const results = await meta.search(normalized);

  return results.filter(
    (anime) =>
      anime.catalogType === "ANIME" &&
      !anime.isAdult,
  );
}

/**
 * Obtém informações completas de um anime.
 */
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

/**
 * Procura episódios em todos os provedores registrados.
 *
 * Se um provedor falhar ou não possuir episódios,
 * tenta automaticamente o próximo.
 */
export async function getAnimeSdkEpisodes(
  id: string | number,
): Promise<AnimeProviderResult | null> {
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

  const cached = episodeCache.get(urn);

  if (cached && cached.expiresAt > Date.now()) {
    return {
      providerId: cached.result.provider.id,
      episodes: cached.result.episodes,
    };
  }

  for (const provider of providers) {
    try {
      const episodes = await meta.fetchContentUnits(
        urn,
        provider,
      );

      if (!Array.isArray(episodes) || episodes.length === 0) {
        continue;
      }

      const sortedEpisodes = [...episodes].sort(
        (a, b) => a.number - b.number,
      );

      episodeCache.set(urn, {
        expiresAt: Date.now() + CACHE_TIME,
        result: {
          provider,
          episodes: sortedEpisodes,
        },
      });

      return {
        providerId: provider.id,
        episodes: sortedEpisodes,
      };
    } catch {
      // Este provedor falhou.
      // Continua tentando o próximo.
      continue;
    }
  }

  return null;
}

/**
 * Resolve a reprodução de um episódio.
 *
 * Se o provedor escolhido falhar,
 * tenta os demais provedores disponíveis.
 */
export async function resolveAnimeSdkStream(
  id: string | number,
  episodeNumber: number,
  language: ContentLanguage = "sub",
): Promise<{
  providerId: string;
  stream: ResolvedMediaStream;
}> {
  if (
    !Number.isInteger(episodeNumber) ||
    episodeNumber < 1
  ) {
    throw new Error("Número de episódio inválido.");
  }

  const urn = String(id).startsWith("anilist:")
    ? String(id)
    : `anilist:${String(id)}`;

  const availability = await getAnimeSdkEpisodes(urn);

  if (!availability) {
    throw new Error("Nenhum provedor possui episódios disponíveis.");
  }

  const orderedProviders = [
    providers.find(
      (provider) => provider.id === availability.providerId,
    ),
    ...providers.filter(
      (provider) => provider.id !== availability.providerId,
    ),
  ].filter((provider): provider is BaseProvider => Boolean(provider));

  for (const provider of orderedProviders) {
    try {
      const episodes = await meta.fetchContentUnits(
        urn,
        provider,
      );

      const episodeExists = episodes.some(
        (episode) => episode.number === episodeNumber,
      );

      if (!episodeExists) continue;

      const stream = await meta.resolveStream(
        urn,
        episodeNumber,
        provider,
        language,
      );

      if (stream.type === "video" && stream.streams.length > 0) {
        return {
          providerId: provider.id,
          stream,
        };
      }
    } catch {
      // Falha neste provedor.
      // Tenta o próximo.
      continue;
    }
  }

  throw new Error(
    `Episódio ${episodeNumber} indisponível nos provedores registrados.`,
  );
}

/**
 * Limpa o cache de episódios.
 */
export function clearAnimeSdkCache(
  id?: string | number,
): void {
  if (id === undefined) {
    episodeCache.clear();
    return;
  }

  const urn = String(id).startsWith("anilist:")
    ? String(id)
    : `anilist:${String(id)}`;

  episodeCache.delete(urn);
}
