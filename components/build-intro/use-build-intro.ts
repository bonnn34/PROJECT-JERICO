"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createBuildSession } from "./build-intro-session";
import type { BuildPreset } from "./build-intro-timeline";

export type BuildCallbacks = { onProgress: (percentage: number) => void; onReady: () => void; onComplete: () => void };

export function useBuildIntro(overlay: RefObject<SVGSVGElement | null>, callbacks: BuildCallbacks, preset: BuildPreset) {
  const latest = useRef(callbacks);
  latest.current = callbacks;
  useEffect(() => {
    let session: ReturnType<typeof createBuildSession> | undefined;
    // Wait out Strict Mode's effect replay. Eligibility belongs to the loader;
    // its bootstrap timeout must not discard a requested, late-loading run.
    const frame = requestAnimationFrame(() => {
      // Skip/keyboard/fallback may have released the page while the dynamic
      // engine chunk was loading. Never conceal content again after that.
      if (document.documentElement.dataset.buildIntro !== "pending") { latest.current.onComplete(); return; }
      const page = document.querySelector<HTMLElement>("[data-build-page]");
      if (!page || !overlay.current) { latest.current.onComplete(); return; }
      session = createBuildSession(page, overlay.current, {
        onProgress: value => latest.current.onProgress(value),
        onReady: () => latest.current.onReady(),
        onComplete: () => latest.current.onComplete(),
      }, preset);
    });
    return () => { cancelAnimationFrame(frame); session?.destroy(); };
  }, [overlay, preset]);
}
