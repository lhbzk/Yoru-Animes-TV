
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

type EpisodeCacheEntry = {
  expiresAt: number;
  result: ProviderAvailability | null;
};

const providers: BaseProvider[] = [];

const episodeCache = new Map<string, EpisodeCacheEntry>();

const pendingRequests = new Map<
  string,
  Promise<AnimeProviderResult | null>
>();

const CACHE_TIME = 5 * 60 * 1000;
const EMPTY_CACHE_TIME = 60 * 1000;
const MAX_CONCURRENT_CHECKS = 4;

/**
 * Normaliza e valida IDs do AniList.
 */
function normalizeAnimeId(id: string | number): string {
  const rawId = String(id).trim();

  if (!/^anilist:\d+$/.test(rawId) && !/^\d+$/.test(rawId)) {
    throw new Error("ID de anime inválido.");
  }

  const numericId = Number(rawId.replace("anilist:", ""));

  if (
    !Number.isSafeInteger(numericId) ||
    numericId <= 0 ||
    numericId > 2_000_000_000
  ) {
    throw new Error("ID de anime inválido.");
  }

  return `anilist:${numericId}`;
}

/**
 * Registra provedores de conteúdo.
 */
export function registerAnimeContentProviders(
  contentProviders: BaseProvider[],
): void {
  for (const provider of contentProviders) {
    if (
      !provider ||
      typeof provider.id !== "string" ||
      !provider.id.trim()
    ) {
      continue;
    }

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
 * Verifica se o anime é válido para o catálogo.
 */
function isValidAnime(anime: AnimeSdkTitle): boolean {
  return (
    anime.catalogType === "ANIME" &&
    !anime.isAdult
  );
}

/**
 * Verifica a disponibilidade de vários animes
 * com um limite de consultas simultâneas.
 */
async function filterAvailableAnime(
  animeList: AnimeSdkTitle[],
): Promise<AnimeSdkTitle[]> {
  const uniqueAnime = Array.from(
    new Map(
      animeList
        .filter(isValidAnime)
        .map((anime) => [String(anime.id), anime]),
    ).values(),
  );

  const available: AnimeSdkTitle[] = [];
  let currentIndex = 0;

  async function worker(): Promise<void> {
    while (true) {
      const index = currentIndex++;

      if (index >= uniqueAnime.length) {
        return;
      }

      const anime = uniqueAnime[index];

      try {
        const result = await getAnimeSdkEpisodes(anime.id);

        if (result && result.episodes.length > 0) {
          available.push(anime);
        }
      } catch {
        // Falha individual não interrompe o catálogo.
      }
    }
  }

  const workerCount = Math.min(
    MAX_CONCURRENT_CHECKS,
    uniqueAnime.length,
  );

  await Promise.all(
    Array.from({ length: workerCount }, () => worker()),
  );

  // Mantém a ordem original do catálogo.
  const availableIds = new Set(
    available.map((anime) => String(anime.id)),
  );

  return uniqueAnime.filter(
    (anime) => availableIds.has(String(anime.id)),
  );
}

/**
 * Consulta o catálogo.
 *
 * Somente retorna animes com episódios disponíveis.
 */
export async function browseAnimeSdk(
  kind: "trending" | "popular" | "seasonal" | "top" = "trending",
  options: AnimeSdkBrowseOptions = {},
): Promise<AnimeSdkTitle[]> {
  const page = Math.max(1, Math.floor(options.page ?? 1));

  const perPage = Math.min(
    Math.max(1, Math.floor(options.perPage ?? 20)),
    50,
  );

  const results = await meta.browse(kind, {
    catalogType: "ANIME",
    page,
    perPage,
    ...(options.season ? { season: options.season } : {}),
    ...(options.year ? { year: options.year } : {}),
    ...(options.format ? { format: options.format } : {}),
  });

  return filterAvailableAnime(results);
}

/**
 * Pesquisa animes disponíveis.
 */
export async function searchAnimeSdk(
  query: string,
): Promise<AnimeSdkTitle[]> {
  const normalized = query.trim().slice(0, 100);

  if (!normalized) return [];

  const results = await meta.search(normalized);

  return filterAvailableAnime(results);
}

/**
 * Obtém informações completas de um anime.
 */
export async function getAnimeSdkInfo(
  id: string | number,
): Promise<AnimeSdkInfo> {
  const urn = normalizeAnimeId(id);

  const info = await meta.fetchMediaInfo(urn);

  if (info.catalogType !== "ANIME" || info.isAdult) {
    throw new Error("Anime não encontrado.");
  }

  return info;
}

/**
 * Busca episódios em todos os provedores registrados.
 *
 * Utiliza cache e evita requisições simultâneas duplicadas.
 */
export async function getAnimeSdkEpisodes(
  id: string | number,
): Promise<AnimeProviderResult | null> {
  const urn = normalizeAnimeId(id);

  const cached = episodeCache.get(urn);

  if (cached && cached.expiresAt > Date.now()) {
    if (!cached.result) return null;

    return {
      providerId: cached.result.provider.id,
      episodes: cached.result.episodes,
    };
  }

  const pending = pendingRequests.get(urn);

  if (pending) {
    return pending;
  }

  const request = (async (): Promise<AnimeProviderResult | null> => {
    let availability: ProviderAvailability | null = null;

    for (const provider of providers) {
      try {
        const episodes = await meta.fetchContentUnits(
          urn,
          provider,
        );

        if (!Array.isArray(episodes) || episodes.length === 0) {
          continue;
        }

        const validEpisodes = episodes
          .filter(
            (episode) =>
              Number.isFinite(episode.number) &&
              episode.number > 0,
          )
          .sort((a, b) => a.number - b.number);

        if (validEpisodes.length === 0) {
          continue;
        }

        availability = {
          provider,
          episodes: validEpisodes,
        };

        break;
      } catch {
        // Continua tentando o próximo provedor.
      }
    }

    episodeCache.set(urn, {
      expiresAt:
        Date.now() +
        (availability ? CACHE_TIME : EMPTY_CACHE_TIME),
      result: availability,
    });

    if (!availability) return null;

    return {
      providerId: availability.provider.id,
      episodes: availability.episodes,
    };
  })();

  pendingRequests.set(urn, request);

  try {
    return await request;
  } finally {
    pendingRequests.delete(urn);
  }
}

/**
 * Resolve a reprodução de um episódio.
 *
 * Tenta primeiro o provedor que encontrou os episódios
 * e depois os demais provedores registrados.
 */
export async function resolveAnimeSdkStream(
  id: string | number,
  episodeNumber: number,
  language: ContentLanguage = "sub",
): Promise<{
  providerId: string;
  stream: ResolvedMediaStream;
}> {
  const urn = normalizeAnimeId(id);

  if (
    !Number.isInteger(episodeNumber) ||
    episodeNumber < 1 ||
    episodeNumber > 10000
  ) {
    throw new Error("Número de episódio inválido.");
  }

  const availability = await getAnimeSdkEpisodes(urn);

  if (!availability) {
    throw new Error(
      "Nenhum provedor possui episódios disponíveis.",
    );
  }

  const orderedProviders = [
    providers.find(
      (provider) => provider.id === availability.providerId,
    ),
    ...providers.filter(
      (provider) => provider.id !== availability.providerId,
    ),
  ].filter(
    (provider): provider is BaseProvider => Boolean(provider),
  );

  for (const provider of orderedProviders) {
    try {
      let episodes: IContentUnit[];

      if (provider.id === availability.providerId) {
        episodes = availability.episodes;
      } else {
        episodes = await meta.fetchContentUnits(
          urn,
          provider,
        );
      }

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

      if (
        stream.type === "video" &&
        stream.streams.length > 0
      ) {
        return {
          providerId: provider.id,
          stream,
        };
      }
    } catch {
      // Tenta o próximo provedor.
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

  const urn = normalizeAnimeId(id);

  episodeCache.delete(urn);
}
