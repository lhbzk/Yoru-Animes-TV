
import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Maximize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";

type YoruPlayerProps = {
  title: string;
  episodeLabel?: string;
  poster?: string | null;
  src?: string | null;
  mimeType?: string;
  isHLS?: boolean;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";

  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export function YoruPlayer({
  title,
  episodeLabel = "Episódio",
  poster,
  src,
  mimeType,
  isHLS = false,
}: YoruPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const sourceUrl = src;

    if (video === null || typeof sourceUrl !== "string" || !sourceUrl) {
      return;
    }

    let hls: Hls | null = null;
    let cancelled = false;

    setError(false);
    setLoading(true);
    setCurrentTime(0);
    setDuration(0);

    const handleLoaded = () => setLoading(false);

    const handleError = () => {
      setLoading(false);
      setError(true);
    };

    video.addEventListener("loadedmetadata", handleLoaded);
    video.addEventListener("canplay", handleLoaded);
    video.addEventListener("error", handleError);

    function loadSource(
      videoElement: HTMLVideoElement,
      url: string,
    ) {
      if (!isHLS) {
        videoElement.src = url;
        videoElement.load();
        return;
      }

      if (
        videoElement.canPlayType(
          "application/vnd.apple.mpegurl",
        )
      ) {
        videoElement.src = url;
        videoElement.load();
        return;
      }

      if (Hls.isSupported()) {
        const instance = new Hls({
          enableWorker: true,
          backBufferLength: 30,
        });

        hls = instance;
        instance.attachMedia(videoElement);

        instance.on(Hls.Events.MEDIA_ATTACHED, () => {
          if (!cancelled) {
            instance.loadSource(url);
          }
        });

        instance.on(Hls.Events.MANIFEST_PARSED, () => {
          if (!cancelled) {
            setLoading(false);
          }
        });

        instance.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal || cancelled) return;

          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            instance.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            instance.recoverMediaError();
          } else {
            setLoading(false);
            setError(true);
            instance.destroy();
            hls = null;
          }
        });

        return;
      }

      setLoading(false);
      setError(true);
    }

    loadSource(video, sourceUrl);

    return () => {
      cancelled = true;

      video.removeEventListener("loadedmetadata", handleLoaded);
      video.removeEventListener("canplay", handleLoaded);
      video.removeEventListener("error", handleError);

      hls?.destroy();

      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [src, isHLS]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncTime = () => {
      setCurrentTime(video.currentTime || 0);
    };

    const syncDuration = () => {
      setDuration(
        Number.isFinite(video.duration) ? video.duration : 0,
      );
    };

    const syncPlay = () => {
      setPlaying(!video.paused);
    };

    const syncVolume = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };

    video.addEventListener("timeupdate", syncTime);
    video.addEventListener("loadedmetadata", syncDuration);
    video.addEventListener("durationchange", syncDuration);
    video.addEventListener("play", syncPlay);
    video.addEventListener("pause", syncPlay);
    video.addEventListener("volumechange", syncVolume);

    return () => {
      video.removeEventListener("timeupdate", syncTime);
      video.removeEventListener("loadedmetadata", syncDuration);
      video.removeEventListener("durationchange", syncDuration);
      video.removeEventListener("play", syncPlay);
      video.removeEventListener("pause", syncPlay);
      video.removeEventListener("volumechange", syncVolume);
    };
  }, []);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video || !src) return;

    if (video.paused) {
      try {
        await video.play();
        setError(false);
      } catch {
        setError(true);
      }
    } else {
      video.pause();
    }
  }

  function seekBy(amount: number) {
    const video = videoRef.current;

    if (video && Number.isFinite(video.duration)) {
      video.currentTime = Math.min(
        video.duration,
        Math.max(0, video.currentTime + amount),
      );
    }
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
      // A API pode não estar disponível em alguns dispositivos.
    }
  }

  return (
    <div
      ref={frameRef}
      className="overflow-hidden rounded-2xl border border-line bg-black shadow-2xl"
      aria-label={`Player Yoru — ${title} — ${episodeLabel}`}
    >
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          className="h-full w-full bg-black object-contain"
          poster={poster ?? undefined}
          preload="metadata"
          playsInline
          onClick={togglePlayback}
          onEnded={() => setPlaying(false)}
        >
          {src && !isHLS ? (
            <source
              src={src}
              type={mimeType || "video/mp4"}
            />
          ) : null}

          Seu navegador não suporta reprodução de vídeo HTML5.
        </video>

        {!src ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,_#25201f_0%,_#08090b_72%)] px-5 text-center">
            <div className="grid size-16 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent">
              <Play
                className="ml-1 size-7"
                fill="currentColor"
              />
            </div>

            <div>
              <p className="font-display text-2xl">
                YORU PLAYER
              </p>

              <p className="mt-1 text-sm text-white/60">
                Aguardando uma fonte de vídeo
              </p>
            </div>
          </div>
        ) : null}

        {src && loading ? (
          <div className="absolute inset-0 grid place-items-center bg-black/40">
            <div className="size-9 animate-spin rounded-full border-2 border-white/20 border-t-accent" />
          </div>
        ) : null}

        {src && error ? (
          <div className="absolute inset-0 grid place-items-center bg-black/75 px-5 text-center">
            <p className="max-w-sm text-sm text-white">
              Não foi possível reproduzir este vídeo. A fonte pode
              estar indisponível ou bloquear a reprodução.
            </p>
          </div>
        ) : null}
      </div>

      <div className="space-y-3 bg-[#101114] px-3 py-3 sm:px-4">
        <div className="flex items-center gap-3 text-[11px] tabular-nums text-white/55">
          <span>{formatTime(currentTime)}</span>

          <input
            aria-label="Progresso do vídeo"
            className="yoru-player-range min-w-0 flex-1"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            disabled={!src || duration <= 0}
            onChange={(event) => {
              const next = Number(event.currentTarget.value);

              if (videoRef.current) {
                videoRef.current.currentTime = next;
              }

              setCurrentTime(next);
            }}
          />

          <span>{formatTime(duration)}</span>
        </div>

        <div className="flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={togglePlayback}
              disabled={!src || loading}
              aria-label={playing ? "Pausar" : "Reproduzir"}
              className="yoru-player-button"
            >
              {playing ? (
                <Pause />
              ) : (
                <Play className="ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekBy(-10)}
              disabled={!src}
              aria-label="Voltar 10 segundos"
              className="yoru-player-button"
            >
              <RotateCcw />
              <span className="text-[9px]">10</span>
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              disabled={!src}
              aria-label="Avançar 10 segundos"
              className="yoru-player-button"
            >
              <RotateCw />
              <span className="text-[9px]">10</span>
            </button>

            <button
              type="button"
              onClick={() =>
                changeVolume(muted ? Math.max(volume, 0.5) : 0)
              }
              disabled={!src}
              aria-label={muted ? "Ativar som" : "Silenciar"}
              className="yoru-player-button hidden sm:inline-flex"
            >
              {muted || volume === 0 ? (
                <VolumeX />
              ) : (
                <Volume2 />
              )}
            </button>

            <input
              aria-label="Volume"
              className="yoru-player-range hidden w-20 sm:block"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              disabled={!src}
              onChange={(event) =>
                changeVolume(Number(event.currentTarget.value))
              }
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              className="sr-only"
              htmlFor="yoru-playback-rate"
            >
              Velocidade
            </label>

            <select
              id="yoru-playback-rate"
              aria-label="Velocidade de reprodução"
              value={playbackRate}
              disabled={!src}
              onChange={(event) => {
                const next = Number(event.currentTarget.value);
                setPlaybackRate(next);

                if (videoRef.current) {
                  videoRef.current.playbackRate = next;
                }
              }}
              className="h-9 rounded-lg border border-white/10 bg-white/5 px-2 text-xs text-white outline-none disabled:opacity-40"
            >
              <option value={0.75}>0.75×</option>
              <option value={1}>1×</option>
              <option value={1.25}>1.25×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Tela cheia"
              className="yoru-player-button"
            >
              <Maximize />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
