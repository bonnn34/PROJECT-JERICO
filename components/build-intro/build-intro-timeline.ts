// A revised key lets visitors see the corrected intro once after updating.
export const BUILD_SESSION_KEY = "project-jerico-live-build-v2";
// Keep the existing session/preference keys. This additive marker remembers a
// completed/skipped short intro between browser sessions; it never opts motion in.
export const BUILD_VISIT_KEY = "jeriqon-intro-seen-v1";
export type BuildPreset = "short" | "full";
export const SHORT_DURATION = 5_000;
export const shortCursorCount = (width: number) => width < 700 ? 1 : 2;

export const BUILD_CURSORS = [
  { name: "Layout", color: "#414a40" },
  { name: "Frontend", color: "#59654a" },
  { name: "Copy", color: "#665b48" },
  { name: "Visual", color: "#414a40" },
] as const;

// A slower fixed budget gives the approach, drag and typing time to register.
export const BUILD_TIMING = {
  settle: 300,
  scroll: 500,
  build: 2350,
  stagger: 90,
  return: 650,
  color: 1000,
  hoverTravel: 500,
  hoverHold: 600,
  ready: 600,
  fade: 400,
} as const;

export const BUILD_PHASES = ["hero", "work", "work-more", "about", "capabilities", "experience", "contact"] as const;
export type BuildPhase = (typeof BUILD_PHASES)[number];
export type Point = { x: number; y: number };

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const ease = (value: number) => {
  const t = clamp(value);
  return t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
};
export const cursorCount = (width: number) => width < 700 ? 2 : 4;
export const phaseDuration = BUILD_TIMING.scroll + BUILD_TIMING.build;
export const buildEnd = BUILD_TIMING.settle + BUILD_PHASES.length * phaseDuration;
export const totalDuration = buildEnd + BUILD_TIMING.return + BUILD_TIMING.color + BUILD_TIMING.hoverTravel + BUILD_TIMING.hoverHold + BUILD_TIMING.ready + BUILD_TIMING.fade;

/** A nonzero perpendicular bend guarantees a curved quadratic path. */
export function controlPoint(from: Point, to: Point, random = Math.random(), drag = false): Point {
  const dx = to.x - from.x, dy = to.y - from.y;
  const distance = Math.hypot(dx, dy) || 1;
  const bend = (random < .5 ? -1 : 1) * (drag
    ? Math.max(1, Math.min(Math.abs(dx), Math.abs(dy)) * (.12 + random * .08))
    : Math.max(18, Math.min(110, distance * (.18 + random * .12))));
  return { x: (from.x + to.x) / 2 - dy / distance * bend, y: (from.y + to.y) / 2 + dx / distance * bend };
}

export function quadratic(from: Point, control: Point, to: Point, progress: number): Point {
  const t = ease(progress), u = 1 - t;
  return { x: u * u * from.x + 2 * u * t * control.x + t * t * to.x, y: u * u * from.y + 2 * u * t * control.y + t * t * to.y };
}

/** Preserve global round-robin ownership; each lane stays inside the phase. */
export function scheduleTasks(tasks: { typed: boolean; visible: boolean }[], first: number, count: number) {
  const lanes = Array.from({ length: count }, () => [] as number[]);
  tasks.forEach((task, i) => { if (task.visible) lanes[(first + i) % count].push(i); });
  const slots = tasks.map((_, i) => ({ cursor: (first + i) % count, start: 0, duration: 0 }));
  lanes.forEach((lane, cursor) => {
    const weight = lane.reduce((sum, i) => sum + (tasks[i].typed ? 1.8 : 1), 0);
    let start = cursor * BUILD_TIMING.stagger;
    const unit = (BUILD_TIMING.build - start) / (weight || 1);
    lane.forEach(i => {
      const duration = unit * (tasks[i].typed ? 1.8 : 1);
      slots[i] = { cursor, start, duration };
      start += duration;
    });
  });
  return slots;
}
