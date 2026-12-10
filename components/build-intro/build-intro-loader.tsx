"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useConstructionPreferences } from "@/components/construction/construction-preferences";
import { BUILD_SESSION_KEY, BUILD_VISIT_KEY, type BuildPreset } from "./build-intro-timeline";
import type { BuildCallbacks } from "./use-build-intro";

// Only the small controls/bootstrap enter the initial client bundle.
const BuildIntro = dynamic(() => import("./build-intro").catch(() => ({ default: UnavailableIntro })), { ssr: false });

function UnavailableIntro({ onComplete }: BuildCallbacks) {
  useEffect(onComplete, [onComplete]);
  return null;
}

export function BuildIntroLoader() {
  const { ready, enabled, reducedMotion } = useConstructionPreferences();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isReady, setReady] = useState(false);
  const [preset, setPreset] = useState<BuildPreset>("short");
  const generation = useRef(0);

  const complete = useCallback(() => {
    const state = document.documentElement.dataset.buildIntro;
    document.documentElement.dataset.buildIntro = "complete";
    delete document.documentElement.dataset.buildRequested;
    document.querySelector<HTMLElement>("[data-build-page]")?.style.removeProperty("filter");
    if ((state === "running" || state === "finishing") && document.documentElement.dataset.buildPreset === "full") window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    try { sessionStorage.setItem(BUILD_SESSION_KEY, "done"); } catch { /* Optional storage. */ }
    try { localStorage.setItem(BUILD_VISIT_KEY, "done"); } catch { /* Optional storage. */ }
    setRunning(false);
    setProgress(100);
    setReady(true);
  }, []);

  // Client-side navigation can reach Home without running the head bootstrap.
  useLayoutEffect(() => {
    if (!ready || running) return;
    const html = document.documentElement;
    if (html.dataset.buildIntro && html.dataset.buildRequested !== "true") return;
    let seen = false;
    try { seen = sessionStorage.getItem(BUILD_SESSION_KEY) === "done"; } catch { /* Optional storage. */ }
    try { seen ||= localStorage.getItem(BUILD_VISIT_KEY) === "done"; } catch { /* Optional storage. */ }
    document.documentElement.dataset.buildIntro = enabled && !seen && !location.hash ? "pending" : "complete";
  }, [ready, enabled, running]);

  useEffect(() => {
    if (!ready) return;
    if (!enabled) {
      if (document.documentElement.dataset.buildIntro === "pending" || running) complete();
      return;
    }
    if (running || document.documentElement.dataset.buildIntro !== "pending") return;
    delete document.documentElement.dataset.buildRequested;
    // Let the real HTML and preloaded hero image paint before fetching the engine.
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => {
      if (document.documentElement.dataset.buildIntro === "pending") setRunning(true);
    }); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [ready, enabled, running, complete]);

  useEffect(() => {
    const current = ++generation.current;
    return () => queueMicrotask(() => {
      if (generation.current === current) {
        delete document.documentElement.dataset.buildIntro;
        delete document.documentElement.dataset.buildRequested;
      }
    });
  }, []);

  const activate = (nextPreset: BuildPreset = "short") => {
    const state = document.documentElement.dataset.buildIntro;
    if (running || state === "pending" || state === "running" || state === "finishing") {
      complete();
    } else if (enabled) {
      document.querySelector<HTMLButtonElement>(".menu-toggle[aria-expanded='true']")?.click();
      document.querySelector<HTMLButtonElement>(".project-filters button:first-child[aria-pressed='false']")?.click();
      document.documentElement.dataset.buildIntro = "pending";
      document.documentElement.dataset.buildPreset = nextPreset;
      setPreset(nextPreset);
      setProgress(0);
      setReady(false);
      setRunning(true);
    }
  };

  return <>
    <div className="build-controls" data-build-controls>
      <div className="build-status" data-ready={isReady} aria-hidden="true">
        <span>COMPOSITION IN PROGRESS — {progress}%</span>
        <span className="build-status-sync">{isReady ? "READY" : "SYNCHRONIZING"}</span>
      </div>
      <span className="build-sr-status" role="status" aria-live="polite">{running ? "Building the portfolio. You can skip the animation." : isReady ? "Portfolio ready." : ""}</span>
      <span className="build-replay-context">See how this page comes together.</span>
      <button type="button" className="build-control-button" onClick={() => activate()} disabled={ready && (!enabled || reducedMotion)}>
        <span className="build-skip-label">Skip animation</span><span className="build-replay-label">Replay opening · 5s</span>
      </button>
      <button type="button" className="build-full-replay" onClick={() => activate("full")} disabled={!ready || !enabled || reducedMotion}>Full construction replay · 24s</button>
      {reducedMotion && <span>Animation is off for reduced motion.</span>}
    </div>
    {running && <BuildIntro preset={preset} onProgress={setProgress} onReady={() => setReady(true)} onComplete={complete} />}
  </>;
}
