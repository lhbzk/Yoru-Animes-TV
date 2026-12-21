import {
  HttpClient,
  AllmangaProvider,
  GogoanimeProvider,
  GoyabuProvider,
  AnikotoProvider,
  MegaPlayProvider,
  AnimeParadiseProvider,
  type BaseProvider,
} from "anime-sdk";

import {
  registerAnimeContentProviders,
  getAnimeContentProviders,
} from "@/lib/anime-sdk";

/**
 * Configuração central dos provedores de anime do Yoru.
 */

const http = new HttpClient({
  timeoutMs: 15000,
});

const defaultProviders: BaseProvider[] = [
  new AllmangaProvider(http),
  new GogoanimeProvider(http),
  new GoyabuProvider(http),
  new AnikotoProvider(http),
  new MegaPlayProvider(http),
  new AnimeParadiseProvider(http),
];

let initialized = false;

/**
 * Inicializa os provedores de anime.
 */
export function initializeAnimeSdkProviders(
  providers: BaseProvider[] = defaultProviders,
): string[] {
  const validProviders = providers.filter(
    (provider) =>
      provider &&
      typeof provider.id === "string" &&
      provider.id.trim().length > 0,
  );

  registerAnimeContentProviders(validProviders);

  initialized = true;

  return getAnimeContentProviders();
}

/**
 * Retorna o estado da integração.
 */
export function getAnimeSdkProviderStatus() {
  const registered = getAnimeContentProviders();

  return {
    initialized,
    total: registered.length,
    providers: registered,
    available: registered.length > 0,
  };
}
