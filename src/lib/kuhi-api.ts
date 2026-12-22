
const KUHI_API_URL = (
  process.env.KUHI_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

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
      role?: string;
      node?: {
        id: number;
        name?: { full?: string };
        image?: { large?: string };
      };
      voiceActors?: {
        id: number;
        name?: { full?: string };
        image?: { large?: string };
      }[];
    }[];
  };
  relations?: {
    edges?: {
      relationType?: string;
      node?: KuhiAnime;
    }[];
  };
  recommendations?: {
    nodes?: {
      mediaRecommendation?: KuhiAnime;
    }[];
  };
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

export async function kuhiGet<T>(
  path: string,
  params?: Record<string, string | number>,
): Promise<T> {
  const url = new URL(`${KUHI_API_URL}${path}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, String(value));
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
