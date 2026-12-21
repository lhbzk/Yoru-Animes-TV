
import type { BaseProvider } from "anime-sdk";

import {
  registerAnimeContentProviders,
  getAnimeContentProviders,
} from "@/lib/anime-sdk";

/**
 * Configuração central dos provedores do Yoru.
 *
 * Os provedores são recebidos por injeção para permitir
 * diferentes fontes sem acoplar o restante do aplicativo.
 */

let initialized = false;

export function initializeAnimeSdkProviders(
  providers: BaseProvider[],
): string[] {
  if (initialized) {
    return getAnimeContentProviders();
  }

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

export function getAnimeSdkProviderStatus() {
  const registered = getAnimeContentProviders();

  return {
    initialized,
    total: registered.length,
    providers: registered,
    available: registered.length > 0,
  };
}
