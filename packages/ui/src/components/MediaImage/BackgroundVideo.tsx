"use client";

import { useEffect, useRef } from "react";

type BackgroundVideoProps = {
  src: string;
  poster?: string;
  /** Load and play immediately. Offscreen heroes wait until they are near the viewport. */
  priority?: boolean;
  className?: string;
};

function reveal(video: HTMLVideoElement) {
  video.dataset.ready = "true";
}

export function BackgroundVideo({ src, poster, priority = false, className }: BackgroundVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.remove();
      return;
    }

    video.muted = true;

    const start = () => {
      if (!video.paused && video.currentTime > 0) {
        reveal(video);
        return;
      }
      video.play().then(() => reveal(video)).catch(() => {});
    };

    if (priority) {
      start();
      return;
    }

    const nearViewport = () => {
      const rect = video.getBoundingClientRect();
      return rect.width > 0 && rect.bottom > -240 && rect.top < window.innerHeight + 240;
    };

    const onScroll = () => {
      if (!nearViewport()) return;
      start();
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onScroll();
      },
      { rootMargin: "240px", threshold: 0.01 },
    );
    observer.observe(video);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [priority]);

  return (
    <video
      ref={ref}
      className={className}
      data-ready="false"
      autoPlay
      muted
      loop
      playsInline
      preload={priority ? "auto" : "metadata"}
      poster={poster}
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={(event) => reveal(event.currentTarget)}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
