import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as currentSeason, d as parseSeason, f as plainText, u as parseExplore, v as shiftSeason } from "./anime-sgUVNdyp.mjs";
// node_modules/.nitro/vite/services/ssr/assets/anilist-api-T4SudUnc.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var ENDPOINT = "https://graphql.anilist.co";
var TTL = 6e5;
var cache = /* @__PURE__ */ new Map();
var CARD_FIELDS = `
  id
  title { romaji english native }
  coverImage { extraLarge large color }
  bannerImage
  description(asHtml: false)
  averageScore
  popularity
  favourites
  episodes
  duration
  status
  season
  seasonYear
  format
  genres
  source
  trailer { id site }
  nextAiringEpisode { airingAt episode }
  studios(isMain: true) { nodes { name } }
`;
function mapCard(media) {
	const trailer = media.trailer?.id && media.trailer.site ? {
		id: media.trailer.id,
		site: media.trailer.site.toLowerCase()
	} : null;
	return {
		id: media.id,
		title: media.title.english || media.title.romaji || media.title.native || "Sem título",
		romaji: media.title.romaji,
		native: media.title.native,
		cover: media.coverImage?.extraLarge || media.coverImage?.large || null,
		banner: media.bannerImage ?? null,
		score: media.averageScore ?? null,
		episodes: media.episodes ?? null,
		duration: media.duration ?? null,
		format: media.format ?? "TV",
		status: media.status ?? "FINISHED",
		season: media.season ?? null,
		year: media.seasonYear ?? null,
		genres: media.genres ?? [],
		synopsis: plainText(media.description),
		studios: media.studios?.nodes.map((node) => node.name) ?? [],
		nextEpisode: media.nextAiringEpisode ? {
			at: media.nextAiringEpisode.airingAt,
			episode: media.nextAiringEpisode.episode
		} : null,
		popularity: media.popularity ?? 0,
		favourites: media.favourites ?? 0,
		source: media.source ?? null,
		trailer
	};
}
async function gql(query, variables) {
	const key = JSON.stringify({
		query,
		variables
	});
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < TTL) return hit.data;
	let last = "A API de animes não respondeu.";
	for (let attempt = 0; attempt < 5; attempt += 1) {
		const res = await fetch(ENDPOINT, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify({
				query,
				variables
			})
		});
		if (res.status === 429) {
			last = "A API de animes está no limite. Espere um instante e tente de novo.";
			const retryAfter = Number(res.headers.get("retry-after"));
			const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1e3 : 900 * (attempt + 1);
			await new Promise((resolve) => setTimeout(resolve, waitMs));
			continue;
		}
		const json = await res.json();
		if (json.errors?.some((error) => /not found/i.test(error.message))) throw new Error("NOT_FOUND");
		if (!res.ok || !json.data) throw new Error(json.errors?.[0]?.message ?? `Falha na API (${res.status})`);
		if (cache.size > 80) {
			const oldest = cache.keys().next().value;
			if (oldest) cache.delete(oldest);
		}
		cache.set(key, {
			at: Date.now(),
			data: json.data
		});
		return json.data;
	}
	throw new Error(last);
}
var getHome_createServerFn_handler = createServerRpc({
	id: "87d4d48dadda204be456951041487fd963a14383116b3a4824c962b8bd106770",
	name: "getHome",
	filename: "src/lib/anilist-api.ts"
}, (opts) => getHome.__executeServer(opts));
var getHome = createServerFn({ method: "GET" }).handler(getHome_createServerFn_handler, async () => {
	const now = currentSeason();
	const next = shiftSeason(now, 1);
	const data = await gql(`query ($season: MediaSeason, $year: Int, $nextSeason: MediaSeason, $nextYear: Int) {
      airing: Page(page: 1, perPage: 12) {
        media(type: ANIME, status: RELEASING, sort: TRENDING_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      popular: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      top: Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: SCORE_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      season: Page(page: 1, perPage: 12) {
        media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
      upcoming: Page(page: 1, perPage: 12) {
        media(type: ANIME, season: $nextSeason, seasonYear: $nextYear, sort: POPULARITY_DESC, isAdult: false) { ${CARD_FIELDS} }
      }
    }`, {
		season: now.season,
		year: now.year,
		nextSeason: next.season,
		nextYear: next.year
	});
	const airing = data.airing.media.map(mapCard);
	const season = data.season.media.map(mapCard);
	return {
		featured: airing.find((item) => item.banner && item.synopsis) ?? airing[0] ?? season[0] ?? null,
		airing,
		popular: data.popular.media.map(mapCard),
		top: data.top.media.map(mapCard),
		season,
		upcoming: data.upcoming.media.map(mapCard),
		seasonName: now.season,
		seasonYear: now.year,
		nextSeasonName: next.season,
		nextSeasonYear: next.year
	};
});
var browseAnime_createServerFn_handler = createServerRpc({
	id: "60ee5a063002b6eecc8190ba4491934b45979806c48320314b1d98b45048f83b",
	name: "browseAnime",
	filename: "src/lib/anilist-api.ts"
}, (opts) => browseAnime.__executeServer(opts));
var browseAnime = createServerFn({ method: "GET" }).validator((input) => parseExplore(input ?? {})).handler(browseAnime_createServerFn_handler, async ({ data }) => {
	const sort = data.sort === "SEARCH_MATCH" && !data.q ? "TRENDING_DESC" : data.sort;
	const result = await gql(`query ($page: Int, $search: String, $genre: String, $format: MediaFormat, $status: MediaStatus, $sort: [MediaSort]) {
        Page(page: $page, perPage: 24) {
          pageInfo { total currentPage lastPage hasNextPage }
          media(type: ANIME, search: $search, genre: $genre, format: $format, status: $status, sort: $sort, isAdult: false) {
            ${CARD_FIELDS}
          }
        }
      }`, {
		page: data.page,
		search: data.q || null,
		genre: data.genre || null,
		format: data.format === "ALL" ? null : data.format,
		status: data.status === "ALL" ? null : data.status,
		sort: [sort]
	});
	return {
		info: result.Page.pageInfo,
		media: result.Page.media.map(mapCard)
	};
});
var browseSeason_createServerFn_handler = createServerRpc({
	id: "f55969907bb0e962adeb930349464fe643634e5fe297dc709098eabfb20dce3d",
	name: "browseSeason",
	filename: "src/lib/anilist-api.ts"
}, (opts) => browseSeason.__executeServer(opts));
var browseSeason = createServerFn({ method: "GET" }).validator((input) => parseSeason(input ?? {})).handler(browseSeason_createServerFn_handler, async ({ data }) => {
	const result = await gql(`query ($page: Int, $season: MediaSeason, $year: Int) {
        Page(page: $page, perPage: 24) {
          pageInfo { total currentPage lastPage hasNextPage }
          media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC, isAdult: false) {
            ${CARD_FIELDS}
          }
        }
      }`, {
		page: data.page,
		season: data.season,
		year: data.year
	});
	return {
		info: result.Page.pageInfo,
		media: result.Page.media.map(mapCard)
	};
});
var getAnime_createServerFn_handler = createServerRpc({
	id: "8de893d95fa2c6245192e95bfef5aa94fd1ee1317afb4b6239bd41e9144f11d0",
	name: "getAnime",
	filename: "src/lib/anilist-api.ts"
}, (opts) => getAnime.__executeServer(opts));
var getAnime = createServerFn({ method: "GET" }).validator((input) => {
	const id = Number(input?.id);
	if (!Number.isInteger(id) || id <= 0 || id > 2e9) throw new Error("NOT_FOUND");
	return { id };
}).handler(getAnime_createServerFn_handler, async ({ data }) => {
	let result;
	try {
		result = await gql(`query ($id: Int) {
          Media(id: $id, type: ANIME) {
            ${CARD_FIELDS}
            isAdult
            tags { name rank isGeneralSpoiler isMediaSpoiler }
            characters(perPage: 12, sort: [ROLE]) {
              edges {
                role
                node { id name { full } image { large } }
                voiceActors(language: JAPANESE) { id name { full } image { large } }
              }
            }
            relations {
              edges {
                relationType
                node {
                  id
                  type
                  isAdult
                  format
                  title { romaji english }
                  coverImage { large }
                }
              }
            }
            recommendations(perPage: 12, sort: RATING_DESC) {
              nodes {
                mediaRecommendation {
                  id
                  type
                  isAdult
                  format
                  title { romaji english native }
                  coverImage { large }
                  averageScore
                  episodes
                  status
                  season
                  seasonYear
                  genres
                }
              }
            }
            streamingEpisodes { title thumbnail url site }
          }
        }`, { id: data.id });
	} catch (error) {
		if (error instanceof Error && error.message === "NOT_FOUND") return null;
		throw error;
	}
	const media = result.Media;
	if (!media || media.isAdult) return null;
	const card = mapCard(media);
	const streams = [];
	const seenSites = /* @__PURE__ */ new Set();
	for (const episode of media.streamingEpisodes ?? []) {
		if (!episode?.site || !episode.url || seenSites.has(episode.site)) continue;
		seenSites.add(episode.site);
		streams.push({
			site: episode.site,
			url: episode.url
		});
		if (streams.length >= 4) break;
	}
	return {
		...card,
		tags: (media.tags ?? []).filter((tag) => tag.rank >= 60 && !tag.isGeneralSpoiler && !tag.isMediaSpoiler).slice(0, 8).map((tag) => tag.name),
		characters: (media.characters?.edges ?? []).map((edge) => ({
			id: edge.node.id,
			name: edge.node.name.full,
			image: edge.node.image?.large ?? null,
			role: edge.role ?? "SUPPORTING",
			actor: edge.voiceActors?.[0]?.name.full ?? null,
			actorImage: edge.voiceActors?.[0]?.image?.large ?? null
		})),
		relations: (media.relations?.edges ?? []).flatMap((edge) => {
			const node = edge.node;
			if (!node || node.type !== "ANIME" || node.isAdult) return [];
			return [{
				id: node.id,
				title: node.title.english || node.title.romaji || "Sem título",
				cover: node.coverImage?.large ?? null,
				relation: edge.relationType,
				format: node.format ?? "TV"
			}];
		}).slice(0, 12),
		recommendations: (media.recommendations?.nodes ?? []).flatMap((node) => {
			const item = node.mediaRecommendation;
			if (!item || item.type !== "ANIME" || item.isAdult) return [];
			return [mapCard(item)];
		}).slice(0, 12),
		streams
	};
});
var getSchedule_createServerFn_handler = createServerRpc({
	id: "a9b0a8499ecf3d8ad90f090135738b06020991e839ca4e121a7ebb201ce078c7",
	name: "getSchedule",
	filename: "src/lib/anilist-api.ts"
}, (opts) => getSchedule.__executeServer(opts));
var getSchedule = createServerFn({ method: "GET" }).validator((input) => {
	const week = Number(input?.week ?? 0);
	return { week: Number.isFinite(week) ? Math.min(8, Math.max(-8, Math.trunc(week))) : 0 };
}).handler(getSchedule_createServerFn_handler, async ({ data }) => {
	const window = weekWindow(data.week);
	const rows = [];
	for (let page = 1; page <= 3; page += 1) {
		const result = await gql(`query ($page: Int, $from: Int, $to: Int) {
          Page(page: $page, perPage: 50) {
            pageInfo { hasNextPage }
            airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
              airingAt
              episode
              media {
                id
                type
                isAdult
                title { romaji english }
                coverImage { large }
                averageScore
              }
            }
          }
        }`, {
			page,
			from: window.from,
			to: window.to
		});
		rows.push(...result.Page.airingSchedules);
		if (!result.Page.pageInfo.hasNextPage) break;
	}
	const buckets = /* @__PURE__ */ new Map();
	for (const day of window.days) buckets.set(day.key, []);
	for (const row of rows) {
		if (!row.media || row.media.isAdult || row.media.type !== "ANIME") continue;
		const key = spDateKey(row.airingAt);
		const bucket = buckets.get(key);
		if (!bucket) continue;
		const itemKey = `${row.media.id}-${row.episode}`;
		if (bucket.some((item) => item.key === itemKey)) continue;
		bucket.push({
			key: itemKey,
			mediaId: row.media.id,
			title: row.media.title.english || row.media.title.romaji || "Sem título",
			cover: row.media.coverImage?.large ?? null,
			score: row.media.averageScore ?? null,
			episode: row.episode,
			time: (/* @__PURE__ */ new Date(row.airingAt * 1e3)).toLocaleTimeString("pt-BR", {
				timeZone: "America/Sao_Paulo",
				hour: "2-digit",
				minute: "2-digit"
			})
		});
	}
	return {
		week: data.week,
		todayKey: window.todayKey,
		days: window.days.map((day) => ({
			...day,
			items: buckets.get(day.key) ?? []
		}))
	};
});
var surpriseAnime_createServerFn_handler = createServerRpc({
	id: "e54a380a739d320f9428f2afbfb79172f061513366a708b93592ae11dc972d1a",
	name: "surpriseAnime",
	filename: "src/lib/anilist-api.ts"
}, (opts) => surpriseAnime.__executeServer(opts));
var surpriseAnime = createServerFn({ method: "GET" }).handler(surpriseAnime_createServerFn_handler, async () => {
	const pool = (await gql(`query ($page: Int) {
      Page(page: $page, perPage: 20) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false, averageScore_greater: 70) {
          id
          title { romaji english native }
        }
      }
    }`, { page: 1 + Math.floor(Math.random() * 25) })).Page.media;
	const pick = pool[Math.floor(Math.random() * pool.length)];
	if (!pick) throw new Error("Não achei um anime agora. Tente de novo.");
	return { id: pick.id };
});
function spParts(date) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "America/Sao_Paulo",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(date);
	const read = (type) => Number(parts.find((part) => part.type === type)?.value);
	return {
		y: read("year"),
		m: read("month"),
		d: read("day")
	};
}
function pad(value) {
	return String(value).padStart(2, "0");
}
function dateKey(y, m, d) {
	return `${y}-${pad(m)}-${pad(d)}`;
}
function addCalendarDays(y, m, d, amount) {
	const next = new Date(Date.UTC(y, m - 1, d + amount));
	return {
		y: next.getUTCFullYear(),
		m: next.getUTCMonth() + 1,
		d: next.getUTCDate()
	};
}
function weekdayOf(y, m, d) {
	return new Date(Date.UTC(y, m - 1, d, 15)).getUTCDay();
}
function spDateKey(unix) {
	const { y, m, d } = spParts(/* @__PURE__ */ new Date(unix * 1e3));
	return dateKey(y, m, d);
}
function weekWindow(offset) {
	const today = spParts(/* @__PURE__ */ new Date());
	const weekday = weekdayOf(today.y, today.m, today.d);
	const toMonday = weekday === 0 ? -6 : 1 - weekday;
	const monday = addCalendarDays(today.y, today.m, today.d, toMonday + offset * 7);
	const days = Array.from({ length: 7 }, (_, index) => {
		const date = addCalendarDays(monday.y, monday.m, monday.d, index);
		const stamp = new Date(Date.UTC(date.y, date.m - 1, date.d, 15));
		return {
			key: dateKey(date.y, date.m, date.d),
			weekday: stamp.toLocaleDateString("pt-BR", {
				timeZone: "UTC",
				weekday: "short"
			}),
			day: stamp.toLocaleDateString("pt-BR", {
				timeZone: "UTC",
				day: "2-digit"
			}),
			full: stamp.toLocaleDateString("pt-BR", {
				timeZone: "UTC",
				weekday: "long",
				day: "2-digit",
				month: "long"
			})
		};
	});
	const start = Date.UTC(monday.y, monday.m - 1, monday.d, 3) / 1e3;
	const endDate = addCalendarDays(monday.y, monday.m, monday.d, 7);
	const end = Date.UTC(endDate.y, endDate.m - 1, endDate.d, 3) / 1e3;
	return {
		from: start - 1,
		to: end,
		todayKey: dateKey(today.y, today.m, today.d),
		days
	};
}
export { browseAnime_createServerFn_handler, browseSeason_createServerFn_handler, getAnime_createServerFn_handler, getHome_createServerFn_handler, getSchedule_createServerFn_handler, surpriseAnime_createServerFn_handler };
