
import {
  HttpClient,
  startServer,
  AnilistMeta,
  AllmangaProvider,
  GogoanimeProvider,
  GoyabuProvider,
  AnikotoProvider,
  MegaPlayProvider,
  AnimeParadiseProvider,
} from "anime-sdk";

const port = Number(process.env.ANIME_SDK_PORT || 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("ANIME_SDK_PORT inválida.");
}

const http = new HttpClient({
  timeoutMs: 20000,
});

const providers = [
  new AllmangaProvider(http),
  new GogoanimeProvider(http),
  new GoyabuProvider(http),
  new AnikotoProvider(http),
  new MegaPlayProvider(http),
  new AnimeParadiseProvider(http),
];

const metaProviders = [
  new AnilistMeta(http),
];

const cacheStore = new Map();

const cache = {
  get(key) {
    return cacheStore.get(key);
  },
  set(key, value) {
    cacheStore.set(key, value);
  },
};

const proxySecret = process.env.ANIME_SDK_PROXY_SECRET?.trim();

const server = startServer({
  providers,
  metaProviders,
  port,
  proxy: true,
  ...(proxySecret ? { proxySignSecret: proxySecret } : {}),
  cache,
});

server.on("error", (error) => {
  console.error("[Yoru SDK] Erro no servidor:", error);
  process.exitCode = 1;
});

function shutdown() {
  server.close(() => {
    console.log("[Yoru SDK] Servidor encerrado.");
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log(`[Yoru SDK] ${providers.length} provedores registrados.`);
console.log(`[Yoru SDK] Proxy oficial ativado.`);
console.log(`[Yoru SDK] Endereço local: http://127.0.0.1:${port}`);
