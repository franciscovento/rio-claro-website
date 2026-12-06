"use client";

import { useEffect, useRef, type CSSProperties } from "react";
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

export function LogoRow({ id, heading, items }: LogoRowProps) {
  return (
    <div id={id} className={styles.wrap}>
      {heading ? (
        <Heading as="h2" size="h3">
          {heading}
        </Heading>
      ) : null}
      <ul>
        {items.map((item) => (
          <li key={item.label}>
            {item.imageSrc ? (
              <OpticalLogo src={item.imageSrc} alt={item.label} />
            ) : (
              item.label
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
