"use client";

import { useEffect, useState } from "react";
import { CmsImage } from "@/components/CmsImage";
import { GlasswareScene } from "@/components/visuals/GlasswareScene";
import type { HeroSlide } from "@/lib/site-content";

interface HeroCarouselLabels {
  label: string;
  prev: string;
  next: string;
  goTo: string;
}

interface HeroCarouselProps {
  slides: HeroSlide[];
  fallbackAlt: string;
  fallbackCaption: string;
  labels: HeroCarouselLabels;
}

const AUTOPLAY_INTERVAL_MS = 5000;

export function HeroCarousel({
  slides,
  fallbackAlt,
  fallbackCaption,
  labels,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % count);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, count, paused, reducedMotion]);

  if (count === 0) {
    return (
      <>
        <div className="hero-stage">
          <GlasswareScene label={fallbackAlt} />
        </div>
        <p className="visual-caption visual-caption-dark">{fallbackCaption}</p>
      </>
    );
  }

  const safeIndex = activeIndex % count;
  const current = slides[safeIndex];
  const caption = current.caption || fallbackCaption;
  const goTo = (index: number) => setActiveIndex(((index % count) + count) % count);

  if (count === 1) {
    return (
      <>
        <div className="hero-stage">
          <CmsImage
            className="hero-photo"
            image={current.image}
            alt={current.alt || fallbackAlt}
            priority
          />
        </div>
        <p className="visual-caption visual-caption-dark">{caption}</p>
      </>
    );
  }

  return (
    <>
      <div
        className="hero-stage"
        role="region"
        aria-roledescription="carousel"
        aria-label={labels.label}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
            setPaused(false);
          }
        }}
      >
        <div className="hero-slides">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`hero-slide${index === safeIndex ? " is-active" : ""}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${count}`}
              aria-hidden={index === safeIndex ? undefined : true}
            >
              <CmsImage
                className="hero-photo"
                image={slide.image}
                alt={slide.alt || fallbackAlt}
                priority={index === 0}
              />
            </div>
          ))}
        </div>

        <div className="hero-carousel-controls">
          <button
            type="button"
            className="hero-carousel-button"
            onClick={() => goTo(safeIndex - 1)}
            aria-label={labels.prev}
          >
            <span aria-hidden="true">←</span>
          </button>
          <div className="hero-carousel-dots">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`hero-carousel-dot${index === safeIndex ? " is-active" : ""}`}
                onClick={() => goTo(index)}
                aria-label={`${labels.goTo} ${index + 1}`}
                aria-current={index === safeIndex ? "true" : undefined}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-carousel-button"
            onClick={() => goTo(safeIndex + 1)}
            aria-label={labels.next}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <p className="visual-caption visual-caption-dark">{caption}</p>
    </>
  );
}
