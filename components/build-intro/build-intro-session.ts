import { BUILD_PHASES, BUILD_TIMING as T, SHORT_DURATION, shortCursorCount, buildEnd, clamp, controlPoint, cursorCount, ease, phaseDuration, quadratic, scheduleTasks, totalDuration, type BuildPreset, type Point } from "./build-intro-timeline";
import type { BuildCallbacks } from "./use-build-intro";

type Task = {
  element: HTMLElement; chars: HTMLElement[]; images: HTMLImageElement[];
  visible: boolean; typed: boolean; done: boolean; revealed: number;
  cursor: number; start: number; duration: number;
  from: Point; to: Point; approach?: Point; drag?: Point; origin?: Point;
};
type Phase = { elements: HTMLElement[]; tasks?: Task[]; from?: number; to?: number };
const point = (x = 0, y = 0): Point => ({ x, y });
const set = (element: Element, name: string, value: number | string) => element.setAttribute(name, String(value));

/** One RAF clock drives the actual page. All geometry drawing stays in the SVG. */
export function createBuildSession(page: HTMLElement, overlay: SVGSVGElement, callbacks: BuildCallbacks, preset: BuildPreset = "full") {
  const html = document.documentElement;
  const width = window.innerWidth, height = window.innerHeight;
  const short = preset === "short";
  const count = short ? shortCursorCount(width) : cursorCount(width);
  const elements = Array.from(page.querySelectorAll<HTMLElement>(short ? '.hero [data-build]' : '[data-build]'));
  const phases: Phase[] = (short ? ["hero"] : BUILD_PHASES).map(name => ({
    elements: elements.filter(element => element.dataset.buildPhase === name)
      .sort((a, b) => Number(a.dataset.buildOrder || 0) - Number(b.dataset.buildOrder || 0)),
  }));
  const actors = Array.from(overlay.querySelectorAll<SVGGElement>("[data-build-cursor]")).slice(0, count).map((group, i) => ({
    group, position: point(width * (i + 1) / (count + 1), Math.min(220, height * .28)),
    pointer: group.querySelector<SVGGElement>("[data-pointer]")!,
    tag: group.querySelector<SVGGElement>("[data-tag]")!,
    selection: group.querySelector<SVGGElement>("[data-selection]")!,
    guides: group.querySelector<SVGPathElement>("[data-guides]")!,
    box: group.querySelector<SVGRectElement>("[data-box]")!,
    handles: Array.from(group.querySelectorAll<SVGRectElement>("[data-handle]")),
    dimensions: group.querySelector<SVGTextElement>("[data-dimensions]")!,
    caret: group.querySelector<SVGPathElement>("[data-caret]")!,
    ripple: group.querySelector<SVGCircleElement>("[data-ripple]")!,
  }));
  const priorRestoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  let frame = 0, stopped = false, completed = 0, assigned = 0;
  let returnFrom: number | undefined, hoverPath: Point | undefined, hoverOrigin: Point | undefined;
  let ready = false;
  const cta = page.querySelector<HTMLElement>("[data-build-cta]");
  let started = performance.now(), hiddenAt: number | undefined;

  html.dataset.buildIntro = "running";
  html.dataset.buildPreset = preset;
  elements.forEach(element => { element.dataset.buildState = "pending"; });
  callbacks.onProgress(0);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });

  const hideActors = () => actors.forEach(actor => set(actor.group, "opacity", 0));
  const completeTask = (task: Task) => {
    if (task.done) return;
    task.done = true;
    task.element.dataset.buildState = "complete";
    task.element.style.removeProperty("opacity");
    task.chars.forEach(char => char.style.removeProperty("opacity"));
    task.images.forEach(image => image.style.removeProperty("filter"));
    callbacks.onProgress(Math.round(++completed / Math.max(1, elements.length) * 100));
  };

  function destroy() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    elements.forEach(element => {
      delete element.dataset.buildState;
      element.style.removeProperty("opacity");
      element.querySelectorAll<HTMLElement>("[data-build-char]").forEach(char => char.style.removeProperty("opacity"));
      element.querySelectorAll<HTMLImageElement>("img").forEach(image => image.style.removeProperty("filter"));
    });
    page.style.removeProperty("filter");
    cta?.removeAttribute("data-build-hover");
    hideActors();
    history.scrollRestoration = priorRestoration;
    document.removeEventListener("keydown", blockKeys, true);
    document.removeEventListener("focusin", blockFocus, true);
    for (const type of ["pointerdown", "wheel", "touchmove"]) document.removeEventListener(type, blockInput, true);
    document.removeEventListener("visibilitychange", visibilityChanged);
    window.removeEventListener("resize", viewportChanged);
    window.removeEventListener("pagehide", finish);
    // A teardown must release the page even if it is caused by Fast Refresh.
    if (html.dataset.buildIntro === "running" || html.dataset.buildIntro === "finishing") {
      html.dataset.buildIntro = "complete";
    }
  }

  function finish() {
    if (stopped) return;
    html.dataset.buildIntro = "complete";
    if (!short) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    destroy();
    callbacks.onComplete();
  }
  function isControl(event: Event) { return event.target instanceof Element && !!event.target.closest("[data-build-controls]"); }
  // A real interaction finishes the construction before the native action runs.
  function blockInput(event: Event) { if (!isControl(event)) finish(); }
  function blockKeys(event: KeyboardEvent) {
    if (event.key === "Escape") { event.preventDefault(); finish(); return; }
    if (event.key === "Tab") { finish(); return; }
    if (!isControl(event) && [" ", "Enter", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) blockInput(event);
  }
  function blockFocus(event: FocusEvent) {
    if (!isControl(event)) finish();
  }
  function visibilityChanged() {
    if (stopped) return;
    if (document.hidden) {
      hiddenAt = performance.now();
      cancelAnimationFrame(frame);
    } else if (hiddenAt !== undefined) {
      started += performance.now() - hiddenAt;
      hiddenAt = undefined;
      frame = requestAnimationFrame(tick);
    }
  }
  function viewportChanged() {
    // Browsers can fire resize while mounting dev tools or changing mobile
    // browser chrome. Only a material geometry change invalidates the scene.
    if (Math.abs(window.innerWidth - width) > 1 || Math.abs(window.innerHeight - height) > 100) finish();
  }
  document.addEventListener("keydown", blockKeys, true);
  document.addEventListener("focusin", blockFocus, true);
  for (const type of ["pointerdown", "wheel", "touchmove"]) document.addEventListener(type, blockInput, { capture: true, passive: true });
  document.addEventListener("visibilitychange", visibilityChanged);
  window.addEventListener("resize", viewportChanged);
  window.addEventListener("pagehide", finish);

  function prepare(phase: Phase) {
    const tasks = phase.elements.map(element => {
      const rect = element.getBoundingClientRect();
      const from = point(Math.max(8, rect.left), Math.max(8, rect.top));
      const to = point(Math.min(width - 8, rect.right), Math.min(height - 64, rect.bottom));
      return {
        element, chars: Array.from(element.querySelectorAll<HTMLElement>("[data-build-char]")),
        images: Array.from(element.querySelectorAll<HTMLImageElement>("img")),
        typed: element.dataset.build === "type", done: false, revealed: 0,
        visible: rect.bottom > 80 && rect.top < height - 64 && rect.right > 0 && rect.left < width && to.x > from.x && to.y > from.y,
        from, to,
      };
    });
    const slots = scheduleTasks(tasks, assigned, count);
    assigned += tasks.length;
    phase.tasks = tasks.map((task, i) => ({ ...task, ...slots[i] }));
    phase.tasks.filter(task => !task.visible).forEach(completeTask);
  }

  function drawTask(task: Task, elapsed: number) {
    const actor = actors[task.cursor];
    const p = clamp((elapsed - task.start) / task.duration);
    if (!task.origin) {
      task.origin = { ...actor.position };
      task.approach = controlPoint(task.origin, task.from);
      task.drag = controlPoint(task.from, task.to, Math.random(), true);
    }
    const position = p < .25
      ? quadratic(task.origin, task.approach!, task.from, p / .25)
      : p < .53 ? quadratic(task.from, task.drag!, task.to, (p - .25) / .28) : task.to;
    actor.position = position;
    set(actor.group, "opacity", clamp(p * 15));
    set(actor.pointer, "transform", `translate(${position.x} ${position.y})`);
    // Keep name tags within the viewport, including on narrow phones.
    set(actor.tag, "transform", `translate(${position.x > width - 110 ? -92 : 17} ${position.y > height - 58 ? -28 : 22})`);
    const selecting = p >= .25;
    const selectionOpacity = selecting ? 1 - clamp((p - .88) / .12) : 0;
    set(actor.selection, "opacity", selectionOpacity);
    set(actor.caret, "opacity", 0);
    const ripple = clamp((p - .25) * task.duration / 240);
    set(actor.ripple, "opacity", selecting && ripple < 1 ? 1 - ripple : 0);
    set(actor.ripple, "transform", `translate(${task.from.x} ${task.from.y}) scale(${1 + ripple * 4})`);
    if (selecting) {
      const right = p < .53 ? position.x : task.to.x;
      const bottom = p < .53 ? position.y : task.to.y;
      const w = Math.max(0, right - task.from.x), h = Math.max(0, bottom - task.from.y);
      set(actor.box, "x", task.from.x); set(actor.box, "y", task.from.y);
      set(actor.box, "width", w); set(actor.box, "height", h);
      actor.handles.forEach((handle, i) => {
        set(handle, "x", (i % 2 ? right : task.from.x) - 3);
        set(handle, "y", (i > 1 ? bottom : task.from.y) - 3);
      });
      set(actor.guides, "d", `M0 ${task.from.y}H${width}M${task.from.x} 0V${height}M0 ${bottom}H${width}M${right} 0V${height}`);
      set(actor.dimensions, "x", Math.max(8, Math.min(width - 130, task.from.x + 8)));
      set(actor.dimensions, "y", Math.max(16, task.from.y - 8));
      actor.dimensions.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    }
    if (p >= .53) {
      const reveal = clamp((p - .53) / .35);
      task.element.dataset.buildState = "revealing";
      task.element.style.opacity = String(clamp(reveal * 3));
      if (!short && width >= 700) task.images.forEach(image => { image.style.filter = `blur(${(1 - reveal) * 8}px)`; });
      if (task.typed) {
        const amount = Math.floor(reveal * task.chars.length);
        for (let i = task.revealed; i < amount; i++) task.chars[i].style.opacity = "1";
        task.revealed = amount;
        const char = task.chars[Math.max(0, amount - 1)];
        if (char && reveal < 1) {
          const rect = char.getBoundingClientRect();
          set(actor.caret, "d", `M${amount ? rect.right : rect.left} ${rect.top + 2}V${rect.bottom - 2}`);
          set(actor.caret, "opacity", Math.floor(elapsed / 160) % 2 ? 0 : 1);
        }
      }
    }
  }

  function render(now: number) {
    if (stopped) return;
    const elapsed = now - started;
    hideActors();
    if (short) {
      if (elapsed >= SHORT_DURATION) { finish(); return; }
      if (elapsed >= 4400) {
        phases[0].tasks?.forEach(completeTask);
        html.dataset.buildIntro = "finishing";
        overlay.style.opacity = String(1 - clamp((elapsed - 4400) / 600));
        if (!ready) { ready = true; callbacks.onReady(); }
      } else if (elapsed >= 600) {
        const phase = phases[0];
        if (!phase.tasks) prepare(phase);
        const local = (elapsed - 600) / 3800 * T.build;
        phase.tasks!.forEach(task => {
          if (task.done || !task.visible || local < task.start) return;
          if (local >= task.start + task.duration) completeTask(task);
          else drawTask(task, local);
        });
      }
      frame = requestAnimationFrame(tick);
      return;
    }
    if (elapsed >= totalDuration) { finish(); return; }
    if (elapsed >= buildEnd) {
      phases.forEach(phase => phase.tasks?.forEach(completeTask));
      elements.forEach(element => { element.dataset.buildState = "complete"; });
      returnFrom ??= window.scrollY;
      const finale = elapsed - buildEnd;
      window.scrollTo({ top: returnFrom * (1 - ease(finale / T.return)), behavior: "instant" });
      if (finale >= T.return) {
        html.dataset.buildIntro = "finishing";
        // Images reveal in their original colors; the blueprint grid fades away.
      }
      const hover = finale - T.return - T.color;
      if (hover >= 0 && cta) {
        const actor = actors[1];
        const rect = cta.getBoundingClientRect();
        const destination = point(rect.left + rect.width / 2, rect.top + rect.height / 2);
        hoverOrigin ??= { ...actor.position };
        hoverPath ??= controlPoint(hoverOrigin, destination);
        const location = quadratic(hoverOrigin, hoverPath, destination, hover / T.hoverTravel);
        set(actor.pointer, "transform", `translate(${location.x} ${location.y})`);
        set(actor.tag, "transform", "translate(17 22)");
        set(actor.selection, "opacity", 0); set(actor.caret, "opacity", 0); set(actor.ripple, "opacity", 0);
        set(actor.group, "opacity", 1 - clamp((hover - T.hoverTravel - T.hoverHold - T.ready) / T.fade));
        if (hover >= T.hoverTravel) cta.dataset.buildHover = "true";
      }
      if (hover >= T.hoverTravel + T.hoverHold) {
        cta?.removeAttribute("data-build-hover");
        if (!ready) { ready = true; callbacks.onReady(); }
      }
      overlay.style.opacity = String(1 - clamp((elapsed - totalDuration + T.fade) / T.fade));
    } else if (elapsed >= T.settle) {
      const index = Math.min(BUILD_PHASES.length - 1, Math.floor((elapsed - T.settle) / phaseDuration));
      // Complete any previous phase if a slow frame crossed its boundary.
      phases.slice(0, index).forEach(phase => {
        if (!phase.tasks) prepare(phase);
        phase.tasks!.forEach(completeTask);
      });
      const phase = phases[index];
      const local = elapsed - T.settle - index * phaseDuration;
      if (phase.to === undefined) {
        phase.from = window.scrollY;
        const anchor = phase.elements[0];
        const target = index === 0 || !anchor ? 0 : anchor.getBoundingClientRect().top + window.scrollY - 96;
        phase.to = Math.max(0, Math.min(document.documentElement.scrollHeight - height, target));
      }
      window.scrollTo({ top: phase.from! + (phase.to - phase.from!) * ease(local / T.scroll), behavior: "instant" });
      if (local >= T.scroll) {
        if (!phase.tasks) prepare(phase);
        const taskTime = local - T.scroll;
        phase.tasks!.forEach(task => {
          if (task.done || !task.visible || taskTime < task.start) return;
          if (taskTime >= task.start + task.duration) completeTask(task);
          else drawTask(task, taskTime);
        });
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    try { render(now); } catch (error) { console.error("Live build stopped safely:", error); finish(); }
  }
  if (document.hidden) hiddenAt = performance.now();
  else frame = requestAnimationFrame(tick);
  return { destroy };
}
