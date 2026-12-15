"use client";

import { useEffect, useId, useRef, useState, type SyntheticEvent } from "react";
import styles from "./YouTubeEmbed.module.css";

const THUMB_SIZES = ["maxresdefault", "sddefault", "hqdefault"] as const;

function youtubeThumbnail(videoId: string, size: (typeof THUMB_SIZES)[number]) {
  return `https://i.ytimg.com/vi/${videoId}/${size}.jpg`;
}

type YouTubeEmbedProps = {
  videoId: string;
  title?: string;
  start?: number;
  className?: string;
};

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  getPlayerState: () => number;
  destroy: () => void;
};

type YTNamespace = {
  Player: new (
    element: HTMLElement,
    config: {
      host?: string;
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number; CUED: number };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;

function loadYouTubeApi() {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

export function YouTubeEmbed({
  videoId,
  title = "Video",
  start = 0,
  className,
}: YouTubeEmbedProps) {
  const reactId = useId().replace(/:/g, "");
  const hostId = `yt-${reactId}`;
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [thumbIndex, setThumbIndex] = useState(0);

  useEffect(() => {
    setThumbIndex(0);
  }, [videoId]);

  useEffect(() => {
    let cancelled = false;

    loadYouTubeApi().then(() => {
      if (cancelled || !hostRef.current || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player(hostRef.current, {
        host: "https://www.youtube-nocookie.com",
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          cc_load_policy: 0,
          showinfo: 0,
          start,
        },
        events: {
          onReady: () => {
            if (!cancelled) setReady(true);
          },
          onStateChange: (event) => {
            if (cancelled || !window.YT) return;
            const { PLAYING, PAUSED, ENDED, CUED } = window.YT.PlayerState;
            if (event.data === PLAYING) setPlaying(true);
            if (event.data === PAUSED || event.data === ENDED || event.data === CUED) {
              setPlaying(false);
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [videoId, start]);

  function togglePlayback() {
    const player = playerRef.current;
    if (!player || !ready || !window.YT) return;
    const state = player.getPlayerState();
    if (state === window.YT.PlayerState.PLAYING) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }

  return (
    <div className={[styles.wrap, className].filter(Boolean).join(" ")}>
      <div className={styles.frame} id={hostId} ref={hostRef} title={title} />
      {!playing ? (
        <img
          className={styles.poster}
          src={youtubeThumbnail(videoId, THUMB_SIZES[thumbIndex])}
          alt=""
          aria-hidden
          onLoad={(event: SyntheticEvent<HTMLImageElement>) => {
            // YouTube returns a 120px placeholder when the larger size is missing.
            if (event.currentTarget.naturalWidth > 120) return;
            setThumbIndex((index) => Math.min(index + 1, THUMB_SIZES.length - 1));
          }}
        />
      ) : null}
      <button
        type="button"
        className={styles.hit}
        onClick={togglePlayback}
        aria-label={playing ? "Pausar video" : "Reproducir video"}
      >
        {!playing ? (
          <span className={styles.play} aria-hidden>
            <svg viewBox="0 0 24 24">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
        ) : null}
      </button>
    </div>
  );
}
