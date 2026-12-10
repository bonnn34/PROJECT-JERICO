"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { BUILD_CURSORS, type BuildPreset } from "./build-intro-timeline";
import { useBuildIntro, type BuildCallbacks } from "./use-build-intro";

export default function BuildIntro({ preset, ...callbacks }: BuildCallbacks & { preset: BuildPreset }) {
  const overlay = useRef<SVGSVGElement>(null);
  useBuildIntro(overlay, callbacks, preset);
  return createPortal(<svg ref={overlay} className="build-overlay" aria-hidden="true" focusable="false" data-build-overlay>
    {BUILD_CURSORS.map((cursor, index) => <g key={cursor.name} data-build-cursor={index} color={cursor.color} opacity="0">
      <g data-selection opacity="0">
        <path data-guides className="build-guides" />
        <rect data-box className="build-selection" />
        {[0, 1, 2, 3].map(corner => <rect key={corner} data-handle={corner} width="6" height="6" className="build-handle" />)}
        <text data-dimensions className="build-dimensions" />
      </g>
      <path data-caret className="build-caret" opacity="0" />
      <circle data-ripple r="5" className="build-ripple" opacity="0" />
      <g data-pointer>
        <path d="M0 0 1 20 6 15 11 24 15 22 10 13 19 12Z" fill="currentColor" stroke="var(--paper)" strokeWidth="1.3" />
        <g data-tag transform="translate(17 22)"><rect width={cursor.name === "Frontend" ? 86 : 70} height="23" rx="3" fill="currentColor" /><text x="8" y="16" fill="white">{cursor.name}</text></g>
      </g>
    </g>)}
  </svg>, document.body);
}
