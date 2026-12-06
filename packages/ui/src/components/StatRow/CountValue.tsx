"use client";

import { useEffect, useRef, useState } from "react";

type Parts = {
  prefix: string;
  target: number | null;
  suffix: string;
  grouped: boolean;
};

function parseValue(value: string): Parts {
  const match = value.trim().match(/^([^\d]*?)(\d+(?:\.\d{3})*|\d+)([\s\S]*)$/);
  if (!match) return { prefix: "", target: null, suffix: value, grouped: false };
  const digits = match[2];
  const target = Number(digits.replace(/\./g, ""));
  if (!Number.isFinite(target)) return { prefix: "", target: null, suffix: value, grouped: false };
  return {
    prefix: match[1],
    target,
    suffix: match[3],
    grouped: digits.includes("."),
  };
}

function format(value: number, grouped: boolean) {
  const rounded = Math.round(value);
  if (!grouped) return String(rounded);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function CountValue({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const parts = parseValue(value);
  const [text, setText] = useState(value);

  useEffect(() => {
    const target = parts.target;
    const node = ref.current;
    if (target === null || !node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let started = false;

    const run = () => {
      const start = performance.now();
      const duration = 1300;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - progress) ** 3;
        setText(`${parts.prefix}${format(target * eased, parts.grouped)}${parts.suffix}`);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        setText(`${parts.prefix}${format(0, parts.grouped)}${parts.suffix}`);
        run();
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [parts.grouped, parts.prefix, parts.suffix, parts.target, value]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {text}
    </span>
  );
}
