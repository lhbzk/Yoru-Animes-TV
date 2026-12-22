import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Settings,
  Subtitles,
  AudioLines,
  Monitor,
  ChevronDown,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

export type YoruSubtitle = {
  url: string;
  language: string;
  format: string;
  default?: boolean;
};

export type YoruStream = {
  sourceUrl: string;
  isHLS: boolean;
  quality: string;
  language: string;
  mimeType?: string;
  subtitles: YoruSubtitle[];
};

type YoruPlayerProps = {
  title: string;
  episodeLabel?: string;
  poster?: string | null;
  sources: YoruStream[];
  resolving?: boolean;
  initialSource?: number;
};

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "00:00";

  const total = Math.floor(value);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function subtitleLabel(track: YoruSubtitle) {
  return track.language || track.format.toUpperCase();
}

export function YoruPlayer({
  title,
  episodeLabel = "Episódio",
  poster,
  sources,
  resolving = false,
  initialSource = 0,
}: YoruPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [sourceIndex, setSourceIndex] = useState(initialSource);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<
    "main" | "quality" | "audio" | "subtitles" | "speed"
  >("main");
  const [quality, setQuality] = useState(-1);
  const [levels, setLevels] = useState<
    { height: number; bitrate: number }[]
  >([]);
  const [audioTracks, setAudioTracks] = useState<
    { name: string; lang: string }[]
  >([]);
  const [audioTrack, setAudioTrack] = useState(-1);
  const [hlsSubtitleTracks, setHlsSubtitleTracks] = useState<
    { name: string; lang: string }[]
  >([]);
  const [hlsSubtitleTrack, setHlsSubtitleTrack] = useState(-1);
  const [externalSubtitle, setExternalSubtitle] = useState(-1);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const source = sources[sourceIndex] ?? null;

  const externalTracks = useMemo(
    () =>
      (source?.subtitles ?? []).filter(
        (track) => track.format.toLowerCase() === "vtt",
      ),
    [source],
  );

  useEffect(() => {
    setSourceIndex(0);
  }, [sources]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let instance: Hls | null = null;

    setError(null);
    setLoading(Boolean(source));
    setCurrentTime(0);
    setDuration(0);
    setQuality(-1);
    setLevels([]);
    setAudioTracks([]);
    setAudioTrack(-1);
    setHlsSubtitleTracks([]);
    setHlsSubtitleTrack(-1);
    setExternalSubtitle(-1);
    setSubtitlesEnabled(false);

    video.pause();
    video.removeAttribute("src");
    video.load();

    if (!source) {
      setLoading(resolving);
      return;
    }

    const onLoaded = () => {
      if (!cancelled) setLoading(false);
    };

    const onError = () => {
      if (!cancelled) {
        setLoading(false);
        setError("A fonte não conseguiu carregar o vídeo.");
      }
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("canplay", onLoaded);
    video.addEventListener("error", onError);

    if (source.isHLS && Hls.isSupported()) {
      instance = new Hls({
        enableWorker: true,
        capLevelToPlayerSize: true,
        backBufferLength: 30,
        startLevel: -1,
      });

      hlsRef.current = instance;
      instance.attachMedia(video);

      instance.on(Hls.Events.MEDIA_ATTACHED, () => {
        if (!cancelled) instance?.loadSource(source.sourceUrl);
      });

      instance.on(Hls.Events.MANIFEST_PARSED, () => {
        if (cancelled || !instance) return;

        setLoading(false);
        setLevels(
          instance.levels.map((level) => ({
            height: level.height,
            bitrate: level.bitrate,
          })),
        );

        setAudioTracks(
          instance.audioTracks.map((track) => ({
            name: track.name || track.lang || "Áudio",
            lang: track.lang || "",
          })),
        );

        setHlsSubtitleTracks(
          instance.subtitleTracks.map((track) => ({
            name: track.name || track.lang || "Legenda",
            lang: track.lang || "",
          })),
        );
      });

      instance.on(Hls.Events.AUDIO_TRACKS_UPDATED, () => {
        if (!instance || cancelled) return;
        setAudioTracks(
          instance.audioTracks.map((track) => ({
            name: track.name || track.lang || "Áudio",
            lang: track.lang || "",
          })),
        );
      });

      instance.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, () => {
        if (!instance || cancelled) return;
        setHlsSubtitleTracks(
          instance.subtitleTracks.map((track) => ({
            name: track.name || track.lang || "Legenda",
            lang: track.lang || "",
          })),
        );
      });

      instance.on(Hls.Events.ERROR, (_event, data) => {
        if (cancelled || !data.fatal || !instance) return;

        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          instance.startLoad();
          return;
        }

        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          instance.recoverMediaError();
          return;
        }

        setLoading(false);
        setError("Não foi possível reproduzir esta fonte HLS.");
        instance.destroy();
        hlsRef.current = null;
      });
    } else if (source.isHLS && video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = source.sourceUrl;
      video.load();
    } else if (!source.isHLS) {
      video.src = source.sourceUrl;
      video.load();
    } else {
      setLoading(false);
      setError("Este dispositivo não oferece suporte a HLS.");
    }

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("canplay", onLoaded);
      video.removeEventListener("error", onError);

      instance?.destroy();

      if (hlsRef.current === instance) {
        hlsRef.current = null;
      }

      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [source?.sourceUrl, source?.isHLS, resolving]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime || 0);
    const updateDuration = () =>
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    const updatePlaying = () => setPlaying(!video.paused);
    const updateVolume = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };

    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("durationchange", updateDuration);
    video.addEventListener("loadedmetadata", updateDuration);
    video.addEventListener("play", updatePlaying);
    video.addEventListener("pause", updatePlaying);
    video.addEventListener("volumechange", updateVolume);

    return () => {
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("durationchange", updateDuration);
      video.removeEventListener("loadedmetadata", updateDuration);
      video.removeEventListener("play", updatePlaying);
      video.removeEventListener("pause", updatePlaying);
      video.removeEventListener("volumechange", updateVolume);
    };
  }, []);

  useEffect(() => {
    const onFullscreen = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.playbackRate = speed;
  }, [speed]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video || !source) return;

    if (video.paused) {
      void video.play().catch(() => {
        setError("O navegador bloqueou a reprodução. Tente novamente.");
      });
    } else {
      video.pause();
    }
  }

  function seek(amount: number) {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;

    video.currentTime = Math.max(
      0,
      Math.min(video.duration, video.currentTime + amount),
    );
  }

  function changeVolume(next: number) {
    const video = videoRef.current;
    if (!video) return;

    video.volume = next;
    video.muted = next === 0;
  }

  async function toggleFullscreen() {
    const frame = frameRef.current;
    if (!frame) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await frame.requestFullscreen();
      }
    } catch {
      setError("Não foi possível ativar a tela cheia neste dispositivo.");
    }
  }

  function selectQuality(index: number) {
    const hls = hlsRef.current;
    if (!hls) return;

    hls.currentLevel = index;
    setQuality(index);
    setSettingsOpen(false);
  }

  function selectAudio(index: number) {
    const hls = hlsRef.current;
    if (!hls) return;

    hls.audioTrack = index;
    setAudioTrack(index);
    setSettingsOpen(false);
  }

  function selectHlsSubtitle(index: number) {
    const hls = hlsRef.current;
    if (!hls) return;

    hls.subtitleTrack = index;
    setHlsSubtitleTrack(index);
    setExternalSubtitle(-1);
    setSubtitlesEnabled(index >= 0);
    setSettingsOpen(false);
  }

  function selectExternalSubtitle(index: number) {
    const hls = hlsRef.current;
    if (hls) hls.subtitleTrack = -1;

    setHlsSubtitleTrack(-1);
    setExternalSubtitle(index);
    setSubtitlesEnabled(index >= 0);
    setSettingsOpen(false);
  }

  function toggleSubtitles() {
    const next = !subtitlesEnabled;
    setSubtitlesEnabled(next);

    const hls = hlsRef.current;
    if (hls && hls.subtitleTracks.length > 0) {
      hls.subtitleTrack = next ? Math.max(0, hlsSubtitleTrack) : -1;
    }

    if (!next) {
      setExternalSubtitle(-1);
    }
  }

  const subtitleTracksAvailable =
    hlsSubtitleTracks.length + externalTracks.length;

  return (
    <div
      ref={frameRef}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
      aria-label={`Yoru Player — ${title} — ${episodeLabel}`}
    >
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          poster={poster ?? undefined}
          playsInline
          preload="metadata"
          className="h-full w-full bg-black object-contain"
          onClick={togglePlayback}
          onDoubleClick={() => void toggleFullscreen()}
        >
          {subtitlesEnabled && externalSubtitle >= 0 && externalTracks[externalSubtitle] ? (
            <track
              key={externalTracks[externalSubtitle].url}
              kind="subtitles"
              src={externalTracks[externalSubtitle].url}
              srcLang="und"
              label={subtitleLabel(externalTracks[externalSubtitle])}
              default
            />
          ) : null}
        </video>

        {!source && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,#292020_0%,#08090b_75%)] px-5 text-center">
            {resolving ? (
              <LoaderCircle className="size-10 animate-spin text-red-400" />
            ) : (
              <Play className="size-10 text-red-400" />
            )}
            <p className="font-display text-xl text-white">
              {resolving ? "CARREGANDO VÍDEO" : "YORU PLAYER"}
            </p>
            <p className="text-sm text-white/55">
              {resolving
                ? "Procurando uma fonte de reprodução"
                : "Selecione um episódio para começar"}
            </p>
          </div>
        )}

        {source && loading && (
          <div className="absolute inset-0 grid place-items-center bg-black/50">
            <LoaderCircle className="size-10 animate-spin text-red-400" />
          </div>
        )}

        {source && error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
            <AlertCircle className="size-9 text-red-400" />
            <p className="max-w-md text-sm text-white">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSourceIndex((value) => value);
              }}
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {source && !loading && !error && (
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
            className="absolute inset-0 z-[1] m-auto grid size-16 place-items-center rounded-full bg-black/45 text-white opacity-0 transition hover:bg-red-700/80 group-hover:opacity-100"
          >
            {playing ? <Pause className="size-8" /> : <Play className="ml-1 size-8" />}
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/90 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 z-10 space-y-2 p-3 sm:p-4">
          <input
            aria-label="Progresso do vídeo"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            disabled={!source || duration <= 0}
            onChange={(event) => {
              const video = videoRef.current;
              if (!video) return;
              video.currentTime = Number(event.currentTarget.value);
            }}
            className="yoru-player-range w-full"
          />

          <div className="flex items-center justify-between gap-2 text-white">
            <div className="flex min-w-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={togglePlayback}
                disabled={!source || loading}
                aria-label={playing ? "Pausar" : "Reproduzir"}
                className="yoru-player-control"
              >
                {playing ? <Pause /> : <Play />}
              </button>

              <button
                type="button"
                onClick={() => seek(-10)}
                disabled={!source}
                aria-label="Voltar 10 segundos"
                className="yoru-player-control hidden sm:inline-flex"
              >
                <RotateCcw />
                <span>10</span>
              </button>

              <button
                type="button"
                onClick={() => seek(10)}
                disabled={!source}
                aria-label="Avançar 10 segundos"
                className="yoru-player-control hidden sm:inline-flex"
              >
                <RotateCw />
                <span>10</span>
              </button>

              <button
                type="button"
                onClick={() => changeVolume(muted ? Math.max(volume, 0.5) : 0)}
                disabled={!source}
                aria-label={muted ? "Ativar som" : "Silenciar"}
                className="yoru-player-control"
              >
                {muted || volume === 0 ? <VolumeX /> : <Volume2 />}
              </button>

              <input
                aria-label="Volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(event) => changeVolume(Number(event.currentTarget.value))}
                disabled={!source}
                className="yoru-player-range hidden w-16 sm:block"
              />

              <span className="ml-1 whitespace-nowrap text-[10px] tabular-nums text-white/75 sm:text-xs">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={toggleSubtitles}
                disabled={!source || subtitleTracksAvailable === 0}
                aria-label={subtitlesEnabled ? "Desativar legendas" : "Ativar legendas"}
                title="Legendas"
                className={`yoru-player-control ${subtitlesEnabled ? "text-red-300" : ""}`}
              >
                <Subtitles />
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSettingsTab("main");
                    setSettingsOpen((value) => !value);
                  }}
                  disabled={!source}
                  aria-label="Configurações do player"
                  className="yoru-player-control"
                >
                  <Settings />
                </button>

                {settingsOpen && (
                  <div className="absolute bottom-12 right-0 z-30 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#171719] p-2 shadow-2xl">
                    {settingsTab === "main" ? (
                      <>
                        <p className="px-3 py-2 text-[10px] font-bold tracking-widest text-white/40">
                          CONFIGURAÇÕES
                        </p>

                        <button className="yoru-player-menu" onClick={() => setSettingsTab("quality")}>
                          <Monitor />
                          <span>Qualidade</span>
                          <span>{quality < 0 ? "Auto" : `${levels[quality]?.height ?? "HD"}p`}</span>
                          <ChevronDown />
                        </button>

                        <button className="yoru-player-menu" onClick={() => setSettingsTab("audio")}>
                          <AudioLines />
                          <span>Áudio</span>
                          <span>{audioTrack < 0 ? "Padrão" : audioTracks[audioTrack]?.lang || "Selecionado"}</span>
                          <ChevronDown />
                        </button>

                        <button className="yoru-player-menu" onClick={() => setSettingsTab("subtitles")}>
                          <Subtitles />
                          <span>Legendas</span>
                          <span>{subtitlesEnabled ? "Ativas" : "Desativadas"}</span>
                          <ChevronDown />
                        </button>

                        <button className="yoru-player-menu" onClick={() => setSettingsTab("speed")}>
                          <span className="w-5 text-center text-xs font-bold">1×</span>
                          <span>Velocidade</span>
                          <span>{speed}×</span>
                          <ChevronDown />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setSettingsTab("main")}
                          className="w-full px-3 py-2 text-left text-xs text-red-300"
                        >
                          ← Configurações
                        </button>

                        {settingsTab === "quality" && (
                          <>
                            <button className="yoru-player-option" onClick={() => selectQuality(-1)}>
                              Automática {quality < 0 ? "✓" : ""}
                            </button>
                            {levels.map((level, index) => (
                              <button
                                key={`${level.height}-${index}`}
                                className="yoru-player-option"
                                onClick={() => selectQuality(index)}
                              >
                                {level.height}p {quality === index ? "✓" : ""}
                              </button>
                            ))}
                            {levels.length === 0 && (
                              <p className="px-3 py-2 text-xs text-white/45">
                                Qualidade automática controlada pela fonte.
                              </p>
                            )}
                          </>
                        )}

                        {settingsTab === "audio" && (
                          <>
                            {audioTracks.map((track, index) => (
                              <button
                                key={`${track.lang}-${index}`}
                                className="yoru-player-option"
                                onClick={() => selectAudio(index)}
                              >
                                {track.name} {audioTrack === index ? "✓" : ""}
                              </button>
                            ))}
                            {audioTracks.length === 0 && (
                              <p className="px-3 py-2 text-xs text-white/45">
                                A fonte não disponibilizou faixas de áudio alternativas.
                              </p>
                            )}
                          </>
                        )}

                        {settingsTab === "subtitles" && (
                          <>
                            <button className="yoru-player-option" onClick={() => selectHlsSubtitle(-1)}>
                              Desativadas {!subtitlesEnabled ? "✓" : ""}
                            </button>
                            {hlsSubtitleTracks.map((track, index) => (
                              <button
                                key={`${track.lang}-${index}`}
                                className="yoru-player-option"
                                onClick={() => selectHlsSubtitle(index)}
                              >
                                {track.name} {hlsSubtitleTrack === index && subtitlesEnabled ? "✓" : ""}
                              </button>
                            ))}
                            {externalTracks.map((track, index) => (
                              <button
                                key={track.url}
                                className="yoru-player-option"
                                onClick={() => selectExternalSubtitle(index)}
                              >
                                {subtitleLabel(track)} {externalSubtitle === index && subtitlesEnabled ? "✓" : ""}
                              </button>
                            ))}
                            {subtitleTracksAvailable === 0 && (
                              <p className="px-3 py-2 text-xs text-white/45">
                                Nenhuma legenda compatível foi encontrada.
                              </p>
                            )}
                          </>
                        )}

                        {settingsTab === "speed" && SPEEDS.map((value) => (
                          <button
                            key={value}
                            className="yoru-player-option"
                            onClick={() => {
                              setSpeed(value);
                              setSettingsOpen(false);
                            }}
                          >
                            {value}× {speed === value ? "✓" : ""}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={fullscreen ? "Sair da tela cheia" : "Tela cheia"}
                className="yoru-player-control"
              >
                {fullscreen ? <Minimize /> : <Maximize />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {sources.length > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#111114] px-3 py-2.5 sm:px-4">
          <span className="text-xs text-white/45">Servidor de vídeo</span>
          <select
            aria-label="Selecionar servidor"
            value={sourceIndex}
            onChange={(event) => setSourceIndex(Number(event.currentTarget.value))}
            className="max-w-[65%] rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white outline-none"
          >
            {sources.map((item, index) => (
              <option key={`${item.sourceUrl}-${index}`} value={index}>
                {item.quality || `Servidor ${index + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      <style>{`
        .yoru-player-range {
          height: 4px;
          accent-color: #b8324b;
          cursor: pointer;
        }
        .yoru-player-range:disabled {
          cursor: not-allowed;
          opacity: .35;
        }
        .yoru-player-control {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          min-width: 34px;
          height: 34px;
          border-radius: 9px;
          color: rgba(255,255,255,.9);
          transition: background .15s, color .15s;
        }
        .yoru-player-control:hover:not(:disabled) {
          background: rgba(255,255,255,.12);
          color: #f3a0ad;
        }
        .yoru-player-control:disabled {
          opacity: .35;
          cursor: not-allowed;
        }
        .yoru-player-control svg {
          width: 18px;
          height: 18px;
        }
        .yoru-player-menu {
          display: flex;
          width: 100%;
          align-items: center;
          gap: 9px;
          border-radius: 8px;
          padding: 10px;
          color: rgba(255,255,255,.85);
          font-size: 12px;
          text-align: left;
        }
        .yoru-player-menu:hover,
        .yoru-player-option:hover {
          background: rgba(255,255,255,.08);
        }
        .yoru-player-menu svg {
          width: 16px;
          height: 16px;
        }
        .yoru-player-menu span:nth-child(2) {
          flex: 1;
        }
        .yoru-player-menu span:nth-child(3) {
          color: rgba(255,255,255,.45);
        }
        .yoru-player-option {
          display: block;
          width: 100%;
          border-radius: 7px;
          padding: 9px 12px;
          color: rgba(255,255,255,.85);
          font-size: 12px;
          text-align: left;
        }
      `}</style>
    </div>
  );
}
