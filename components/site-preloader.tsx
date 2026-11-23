"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ProjectJericoMark } from "@/components/project-jerico-logo";

/** The original PJ drawing now shares the live opening, inside the real brand. */
export function SitePreloader() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => { setHost(document.querySelector<HTMLElement>(".wordmark")); }, []);
  const isReady = false;
  if (!host) return null;
  return createPortal(
    <div
      className="site-preloader preloader-signature"
      aria-hidden="true"
    >
      <div className="preloader-rail preloader-rail-top" aria-hidden="true">
        <span>PROJECT JERICO / 2026</span>
        <span>INDEPENDENT DIGITAL PRACTICE</span>
      </div>

      <div className="preloader-stage" aria-hidden="true">
        <svg className="preloader-target" viewBox="0 0 240 240" focusable="false">
          <path className="preloader-diamond" d="M120 16 224 120 120 224 16 120Z" pathLength="1" />
          <circle className="preloader-target-ring" cx="120" cy="120" r="88" pathLength="1" />
          <g className="preloader-alignment-guides">
            <path className="preloader-guide preloader-guide-horizontal" d="M26 120H214" pathLength="1" />
            <path className="preloader-guide preloader-guide-vertical" d="M120 26V214" pathLength="1" />
          </g>
          <g className="preloader-target-ticks">
            <path d="M120 24V39" />
            <path d="M120 201V216" />
            <path d="M24 120H39" />
            <path d="M201 120H216" />
            <path className="preloader-tick-diagonal" d="M55 53 64 62" />
            <path className="preloader-tick-diagonal" d="m176 62 9-9" />
            <path className="preloader-tick-diagonal" d="m55 187 9-9" />
            <path className="preloader-tick-diagonal" d="m176 178 9 9" />
          </g>
          <g className="preloader-center-mark">
            <circle cx="120" cy="120" r="2.4" />
            <path d="M112 120h16M120 112v16" />
          </g>
        </svg>
        <ProjectJericoMark className="preloader-monogram" />
        <span className="preloader-stage-code">PJ / 001</span>
      </div>

      <div className="preloader-status-panel">
        <div className="preloader-status-line">
          <span>{isReady ? "COMPOSITION COMPLETE" : "COMPOSITION IN PROGRESS"}</span>
          <span className="preloader-status-value" data-ready={isReady} aria-hidden="true"><span>â€”</span><span>100%</span></span>
        </div>
        <div className={`preloader-progress ${isReady ? "is-complete" : ""}`} aria-hidden="true">
          <i />
        </div>
        <div className="preloader-status-meta" aria-hidden="true">
          <span>WEB / DESIGN / SYSTEMS</span>
          <span className="preloader-status-value" data-ready={isReady}><span>SYNCHRONIZING</span><span>READY</span></span>
        </div>
      </div>
    </div>
  , host);
}
