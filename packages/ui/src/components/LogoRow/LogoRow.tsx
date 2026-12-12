"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Heading } from "../Heading/Heading";
import styles from "./LogoRow.module.css";

export type LogoItem = {
  label: string;
  imageSrc?: string;
};

export type LogoRowProps = {
  id?: string;
  heading?: string;
  items: LogoItem[];
  /** Continuous looping strip. Off restores the static row. */
  carousel?: boolean;
};

function applyOpticalHeight(img: HTMLImageElement) {
  const { naturalWidth, naturalHeight } = img;
  if (!naturalWidth || !naturalHeight) return;
  const ratio = naturalWidth / naturalHeight;
  const targetPx = Math.min(76, Math.max(28, Math.round(74 / Math.sqrt(ratio))));
  img.style.setProperty("--logo-h", `${targetPx}px`);
}

function OpticalLogo({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete) applyOpticalHeight(img);
  }, [src]);

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      style={{ "--logo-h": "3rem" } as CSSProperties}
      onLoad={(event) => applyOpticalHeight(event.currentTarget)}
    />
  );
}

function LogoMark({ item }: { item: LogoItem }) {
  return item.imageSrc ? <OpticalLogo src={item.imageSrc} alt={item.label} /> : item.label;
}

function LogoCarousel({ items }: { items: LogoItem[] }) {
  const loop = [...items, ...items];

  return (
    <div className={styles.viewport}>
      <ul className={styles.track}>
        {loop.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            <LogoMark item={item} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LogoRow({ id, heading, items, carousel = false }: LogoRowProps) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  const showCarousel = carousel && items.length > 1 && !reduced;

  return (
    <div id={id} className={styles.wrap}>
      {heading ? (
        <Heading as="h2" size="h3">
          {heading}
        </Heading>
      ) : null}
      {showCarousel ? (
        <LogoCarousel items={items} />
      ) : (
        <ul data-stagger="">
          {items.map((item) => (
            <li key={item.label}>
              <LogoMark item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
