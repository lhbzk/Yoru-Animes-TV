
import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Maximize, Minimize, Pause, Play, RotateCcw, RotateCw,
  Volume2, VolumeX, Settings, Subtitles, AudioLines,
  Monitor, ChevronDown, LoaderCircle, AlertCircle,
  Lock, Unlock, PictureInPicture2, Cast, Sun, SkipForward,
} from "lucide-react";

export type YoruSubtitle = {
  url: string;
  language: string;
  format: string;
  default?: boolean;
};

export type YoruSegment = {
  start: number;
  end: number;
  title?: string;
} | null;

export type YoruStream = {
  sourceUrl: string;
  isHLS: boolean;
  quality: string;
  language: string;
  mimeType?: string;
  subtitles: YoruSubtitle[];
  intro?: YoruSegment;
  outro?: YoruSegment;
};

type YoruPlayerProps = {
  title: string;
  episodeLabel?: string;
  poster?: string | null;
  sources: YoruStream[];
  resolving?: boolean;
  initialSource?: number;
  progressKey?: string;
  onNextEpisode?: () => void;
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
  progressKey,
  onNextEpisode,
}: YoruPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTap = useRef(0);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const lastProgressSave = useRef(0);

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
  const [levels, setLevels] = useState<{ height: number; bitrate: number }[]>([]);
  const [audioTracks, setAudioTracks] = useState<{ name: string; lang: string }[]>([]);
  const [audioTrack, setAudioTrack] = useState(-1);
  const [hlsSubtitleTracks, setHlsSubtitleTracks] = useState<{ name: string; lang: string }[]>([]);
  const [hlsSubtitleTrack, setHlsSubtitleTrack] = useState(-1);
  const [externalSubtitle, setExternalSubtitle] = useState(-1);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(false);
  const [subtitleSize, setSubtitleSize] = useState(22);
  const [fullscreen, setFullscreen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [brightness, setBrightness] = useState(1);
  const [gestureMessage, setGestureMessage] = useState("");
  const [gestureVisible, setGestureVisible] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const source = sources[sourceIndex] ?? null;

  const externalTracks = useMemo(
    () => (source?.subtitles ?? []).filter(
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
    setShowNext(false);

    video.pause();
    video.removeAttribute("src");
    video.load();

    if (!source) {
      setLoading(resolving);
      return;
    }

    const onLoaded = () => {
      if (cancelled) return;

      setLoading(false);

      if (progressKey) {
        try {
          const saved = Number(localStorage.getItem(progressKey));
          if (Number.isFinite(saved) && saved > 5) {
            video.currentTime = Math.min(
              saved,
              Math.max(0, (video.duration || saved) - 5),
            );
          }
        } catch {
          // O armazenamento pode estar indisponível.
        }
      }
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
        setLevels(instance.levels.map((level) => ({
          height: level.height,
          bitrate: level.bitrate,
        })));

        setAudioTracks(instance.audioTracks.map((track) => ({
          name: track.name || track.lang || "Áudio",
          lang: track.lang || "",
        })));

        setHlsSubtitleTracks(instance.subtitleTracks.map((track) => ({
          name: track.name || track.lang || "Legenda",
          lang: track.lang || "",
        })));
      });

      instance.on(Hls.Events.AUDIO_TRACKS_UPDATED, () => {
        if (!instance || cancelled) return;
        setAudioTracks(instance.audioTracks.map((track) => ({
          name: track.name || track.lang || "Áudio",
          lang: track.lang || "",
        })));
      });

      instance.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, () => {
        if (!instance || cancelled) return;
        setHlsSubtitleTracks(instance.subtitleTracks.map((track) => ({
          name: track.name || track.lang || "Legenda",
          lang: track.lang || "",
        })));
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
    } else if (
      source.isHLS &&
      video.canPlayType("application/vnd.apple.mpegurl")
    ) {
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

      if (hlsRef.current === instance) hlsRef.current = null;

      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [source?.sourceUrl, source?.isHLS, resolving, progressKey]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => {
      const time = video.currentTime || 0;
      setCurrentTime(time);

      if (progressKey && Date.now() - lastProgressSave.current > 3000) {
        lastProgressSave.current = Date.now();
        try {
          if (video.duration && time >= video.duration - 5) {
            localStorage.removeItem(progressKey);
          } else if (time > 5) {
            localStorage.setItem(progressKey, String(time));
          }
        } catch {
          // O armazenamento pode estar indisponível.
        }
      }

      const intro = source?.intro;
      const outro = source?.outro;

      if (intro && time >= intro.start && time < intro.end) {
        setShowNext(false);
      } else if (outro && time >= outro.start && time < outro.end) {
        setShowNext(true);
      } else {
        setShowNext(false);
      }
    };

    const updateDuration = () =>
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    const updatePlaying = () => setPlaying(!video.paused);
    const updateVolume = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };
    const onEnded = () => {
      if (progressKey) {
        try {
          localStorage.removeItem(progressKey);
        } catch {
          // Ignora falha do armazenamento.
        }
      }
      onNextEpisode?.();
    };

    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("durationchange", updateDuration);
    video.addEventListener("loadedmetadata", updateDuration);
    video.addEventListener("play", updatePlaying);
    video.addEventListener("pause", updatePlaying);
    video.addEventListener("volumechange", updateVolume);
    video.addEventListener("ended", onEnded);

    return () => {
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("durationchange", updateDuration);
      video.removeEventListener("loadedmetadata", updateDuration);
      video.removeEventListener("play", updatePlaying);
      video.removeEventListener("pause", updatePlaying);
      video.removeEventListener("volumechange", updateVolume);
      video.removeEventListener("ended", onEnded);
    };
  }, [progressKey, onNextEpisode, source]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) video.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    return () => {
      if (tapTimer.current) clearTimeout(tapTimer.current);
    };
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video || !source || locked) return;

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

    video.volume = Math.max(0, Math.min(1, next));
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
      setError("Não foi possível ativar a tela cheia.");
    }
  }

  async function togglePiP() {
    const video = videoRef.current as
      | (HTMLVideoElement & { requestPictureInPicture?: () => Promise<PictureInPictureWindow> })
      | null;

    if (!video?.requestPictureInPicture) {
      setError("Picture-in-Picture não está disponível neste navegador.");
      return;
    }

    try {
      await video.requestPictureInPicture();
    } catch {
      setError("Não foi possível abrir o Picture-in-Picture.");
    }
  }

  async function startCasting() {
    const video = videoRef.current as
      | (HTMLVideoElement & {
          remote?: { prompt?: () => Promise<void> };
        })
      | null;

    if (!video?.remote?.prompt) {
      setError("Transmissão não disponível neste navegador. Será integrada ao APK.");
      return;
    }

    try {
      await video.remote.prompt();
    } catch {
      setError("Não foi possível iniciar a transmissão.");
    }
  }

  function selectQuality(index: number) {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = index;
    setQuality(index);
    setSettingsOpen(false);
  }

  function selectAudio(index: number) {
    if (!hlsRef.current) return;
    hlsRef.current.audioTrack = index;
    setAudioTrack(index);
    setSettingsOpen(false);
  }

  function selectHlsSubtitle(index: number) {
    if (!hlsRef.current) return;

    hlsRef.current.subtitleTrack = index;
    setHlsSubtitleTrack(index);
    setExternalSubtitle(-1);
    setSubtitlesEnabled(index >= 0);
    setSettingsOpen(false);
  }

  function selectExternalSubtitle(index: number) {
    if (hlsRef.current) hlsRef.current.subtitleTrack = -1;

    setHlsSubtitleTrack(-1);
    setExternalSubtitle(index);
    setSubtitlesEnabled(index >= 0);
    setSettingsOpen(false);
  }

  function toggleSubtitles() {
    const next = !subtitlesEnabled;
    setSubtitlesEnabled(next);

    if (hlsRef.current?.subtitleTracks.length) {
      hlsRef.current.subtitleTrack = next ? Math.max(0, hlsSubtitleTrack) : -1;
    }

    if (!next) setExternalSubtitle(-1);
  }

  function skipSegment(segment: YoruSegment) {
    const video = videoRef.current;
    if (!video || !segment) return;
    video.currentTime = Math.min(
      video.duration || segment.end,
      segment.end + 0.2,
    );
    setShowNext(false);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLVideoElement>) {
    if (locked || event.pointerType === "mouse") return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: React.PointerEvent<HTMLVideoElement>) {
    if (locked || event.pointerType === "mouse" || !pointerStart.current) return;

    const start = pointerStart.current;
    pointerStart.current = null;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dy) > 25 && Math.abs(dy) > Math.abs(dx)) {
      if (start.x < (frameRef.current?.clientWidth ?? 0) / 2) {
        const next = Math.max(0.25, Math.min(1, brightness - dy / 250));
        setBrightness(next);
        setGestureMessage(`Brilho ${Math.round(next * 100)}%`);
        setGestureVisible(true);
      } else {
        const next = Math.max(0, Math.min(1, volume - dy / 250));
        changeVolume(next);
        setGestureMessage(`Volume ${Math.round(next * 100)}%`);
        setGestureVisible(true);
      }

      return;
    }

    if (Math.abs(dx) > 50) {
      seek(dx > 0 ? 10 : -10);
      setGestureMessage(dx > 0 ? "+10 segundos" : "-10 segundos");
      setGestureVisible(true);
      return;
    }

    const now = Date.now();

    if (now - lastTap.current < 280) {
      if (tapTimer.current) clearTimeout(tapTimer.current);
      lastTap.current = 0;
      const forward = start.x > (frameRef.current?.clientWidth ?? 0) / 2;
      seek(forward ? 10 : -10);
      setGestureMessage(forward ? "+10 segundos" : "-10 segundos");
      setGestureVisible(true);
    } else {
      lastTap.current = now;
      tapTimer.current = setTimeout(() => {
        togglePlayback();
      }, 280);
    }
  }

  const subtitleTracksAvailable = hlsSubtitleTracks.length + externalTracks.length;

  return (
    <div
      ref={frameRef}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
      aria-label={`Yoru Player — ${title} — ${episodeLabel}`}
      style={{ touchAction: "pan-y" }}
    >
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          poster={poster ?? undefined}
          playsInline
          preload="metadata"
          className="h-full w-full bg-black object-contain"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {subtitlesEnabled && externalSubtitle >= 0 && externalTracks[externalSubtitle] && (
            <track
              key={externalTracks[externalSubtitle].url}
              kind="subtitles"
              src={externalTracks[externalSubtitle].url}
              srcLang="und"
              label={subtitleLabel(externalTracks[externalSubtitle])}
              default
            />
          )}
        </video>

        {!source && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden bg-[#08090b] px-5 text-center"
            style={poster ? {
              backgroundImage: `linear-gradient(0deg, rgba(5,5,7,.96), rgba(8,8,11,.65), rgba(20,7,11,.5)), url("${poster}")`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            } : undefined}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
            <div className="relative z-[1] flex flex-col items-center gap-3">
              {resolving
                ? <LoaderCircle className="size-10 animate-spin text-red-400" />
                : <Play className="size-10 text-red-400" />}
              <p className="font-display text-xl text-white">
                {resolving ? "CARREGANDO VÍDEO" : "YORU PLAYER"}
              </p>
              <p className="text-sm text-white/65">
                {resolving ? "Procurando uma fonte de reprodução" : "Selecione um episódio"}
              </p>
            </div>
          </div>
        )}

        {source && loading && (
          <div className="absolute inset-0 grid place-items-center bg-black/50">
            <LoaderCircle className="size-10 animate-spin text-red-400" />
          </div>
        )}

        {source && error && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
            <AlertCircle className="size-9 text-red-400" />
            <p className="max-w-md text-sm text-white">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSourceIndex((value) => value);
              }}
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Fechar aviso
            </button>
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{ backgroundColor: `rgba(0,0,0,${1 - brightness})` }}
        />

        {gestureVisible && (
          <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
            <div className="rounded-xl bg-black/75 px-5 py-3 text-sm font-semibold text-white">
              {gestureMessage}
            </div>
          </div>
        )}

        {source && showNext && source.outro && (
          <button
            type="button"
            onClick={() => skipSegment(source.outro!)}
            className="absolute bottom-24 right-4 z-20 flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-black shadow-xl"
          >
            <SkipForward className="size-4" />
            Pular encerramento
          </button>
        )}

        {source && source.intro &&
          currentTime >= source.intro.start &&
          currentTime < source.intro.end && (
            <button
              type="button"
              onClick={() => skipSegment(source.intro!)}
              className="absolute bottom-24 right-4 z-20 flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-black shadow-xl"
            >
              <SkipForward className="size-4" />
              Pular abertura
            </button>
          )}

        {source && !locked && !loading && !error && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between bg-gradient-to-b from-black/80 to-transparent p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{title}</p>
              <p className="text-xs text-white/60">{episodeLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => setLocked(true)}
              className="pointer-events-auto rounded-lg bg-black/50 p-2 text-white"
              title="Bloquear controles"
            >
              <Lock className="size-5" />
            </button>
          </div>
        )}

        {locked && (
          <button
            type="button"
            onClick={() => setLocked(false)}
            className="absolute right-4 top-4 z-30 rounded-full bg-black/70 p-3 text-white"
            aria-label="Desbloquear controles"
          >
            <Unlock className="size-5" />
          </button>
        )}

        {!locked && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-32 bg-gradient-to-t from-black/95 to-transparent" />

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
                  if (videoRef.current) {
                    videoRef.current.currentTime = Number(event.currentTarget.value);
                  }
                }}
                className="yoru-player-range w-full"
              />

              <div className="flex items-center justify-between gap-2 text-white">
                <div className="flex min-w-0 items-center gap-1 sm:gap-2">
                  <button
                    type="button"
                    onClick={togglePlayback}
                    disabled={!source || loading}
                    className="yoru-player-control"
                    aria-label={playing ? "Pausar" : "Reproduzir"}
                  >
                    {playing ? <Pause /> : <Play />}
                  </button>

                  <button
                    type="button"
                    onClick={() => seek(-10)}
                    disabled={!source}
                    className="yoru-player-control"
                    aria-label="Voltar 10 segundos"
                  >
                    <RotateCcw />
                    <span className="text-[10px]">10</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => seek(10)}
                    disabled={!source}
                    className="yoru-player-control"
                    aria-label="Avançar 10 segundos"
                  >
                    <RotateCw />
                    <span className="text-[10px]">10</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => changeVolume(muted ? Math.max(volume, 0.5) : 0)}
                    className="yoru-player-control"
                    aria-label={muted ? "Ativar som" : "Silenciar"}
                  >
                    {muted || volume === 0 ? <VolumeX /> : <Volume2 />}
                  </button>

                  <span className="whitespace-nowrap text-[10px] tabular-nums text-white/75 sm:text-xs">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleSubtitles}
                    disabled={!source || subtitleTracksAvailable === 0}
                    className={`yoru-player-control ${subtitlesEnabled ? "text-red-300" : ""}`}
                    aria-label="Alternar legendas"
                  >
                    <Subtitles />
                  </button>

                  <button
                    type="button"
                    onClick={() => void togglePiP()}
                    className="yoru-player-control"
                    title="Picture-in-Picture"
                  >
                    <PictureInPicture2 />
                  </button>

                  <button
                    type="button"
                    onClick={() => void startCasting()}
                    className="yoru-player-control"
                    title="Transmitir"
                  >
                    <Cast />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsTab("main");
                        setSettingsOpen((value) => !value);
                      }}
                      className="yoru-player-control"
                      aria-label="Configurações"
                    >
                      <Settings />
                    </button>

                    {settingsOpen && (
                      <div className="absolute bottom-12 right-0 z-30 max-h-[70vh] w-64 overflow-y-auto rounded-xl border border-white/10 bg-[#171719] p-2 shadow-2xl">
                        {settingsTab === "main" ? (
                          <>
                            <p className="px-3 py-2 text-[10px] font-bold tracking-widest text-white/40">
                              CONFIGURAÇÕES
                            </p>
                            {[
                              ["quality", "Qualidade", quality < 0 ? "Auto" : `${levels[quality]?.height ?? "HD"}p`],
                              ["audio", "Áudio", audioTrack < 0 ? "Padrão" : audioTracks[audioTrack]?.lang || "Selecionado"],
                              ["subtitles", "Legendas", subtitlesEnabled ? "Ativas" : "Desativadas"],
                              ["speed", "Velocidade", `${speed}×`],
                            ].map(([tab, label, value]) => (
                              <button
                                key={tab}
                                className="yoru-player-menu"
                                onClick={() => setSettingsTab(tab as typeof settingsTab)}
                              >
                                <span className="flex-1">{label}</span>
                                <span>{value}</span>
                                <ChevronDown />
                              </button>
                            ))}
                            <div className="mt-2 border-t border-white/10 px-3 py-3">
                              <div className="mb-2 flex justify-between text-xs text-white/75">
                                <span>Tamanho da legenda</span>
                                <span>{subtitleSize}px</span>
                              </div>
                              <input
                                type="range"
                                min={14}
                                max={34}
                                value={subtitleSize}
                                onChange={(event) => setSubtitleSize(Number(event.currentTarget.value))}
                                className="yoru-player-range w-full"
                              />
                            </div>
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
                                    Qualidade controlada pela fonte.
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
                                    A fonte não oferece faixas alternativas.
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
                    className="yoru-player-control"
                    aria-label="Tela cheia"
                  >
                    {fullscreen ? <Minimize /> : <Maximize />}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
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
        video::cue {
          font-size: ${subtitleSize}px;
          background: rgba(0,0,0,.72);
          color: white;
        }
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
          min-width: 32px;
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
        .yoru-player-menu span:last-child {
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
