/** All pointer, element and guide motion is derived from one scene clock. */
export const AGENTS = [
  { name: "LAYOUT", color: "#97704d" }, { name: "TYPE", color: "#607c74" },
  { name: "NAV", color: "#82708e" }, { name: "UI", color: "#9a8147" },
  { name: "VISUAL", color: "#56768f" }, { name: "STYLE", color: "#a06b6f" },
  { name: "QA", color: "#718358" },
] as const;
export type SectionId = "hero" | "work" | "about" | "expertise" | "experience" | "contact" | "footer";
export type Device = "desktop" | "tablet" | "phone";
export type ActionKind = "frame" | "type" | "place" | "resize" | "style" | "inspect" | "reveal";
export type ConstructionAction = {
  agent: number; target: string; kind: ActionKind; start: number; travel: number;
  pause: number; press: number; duration: number; hold: number; exit: number;
  offset: readonly [number, number];
  id: string; dependsOn: readonly { task: string; when: "built" | "finished" }[];
  scope: "section" | "page"; cursor: boolean; charMs: number;
  path: { entry: readonly [number, number]; grab: readonly [number, number] };
  completion: "restore";
  linePause?: number;
};
export type SectionPlan = { id: SectionId; trigger: string; duration: number; actions: ConstructionAction[] };
export const action = (agent: number, target: string, kind: ActionKind, start = 0, options: Partial<ConstructionAction> = {}): ConstructionAction => ({
  agent, target, kind, start, duration: 650, exit: 120,
  offset: [18, 12], id: agent + ":" + target + ":" + kind + ":" + start, dependsOn: [],
  scope: "section", cursor: true, charMs: 28, completion: "restore",
  path: { entry: [[-60,-32],[-45,22],[35,-20],[40,30],[65,-24],[-35,25],[35,22]][agent] as [number,number], grab: [.76,.12] },
  ...options,
  travel: Math.min(550, options.travel ?? 400), pause: Math.min(120, options.pause ?? 90),
  press: Math.min(140, options.press ?? 110), hold: Math.min(300, options.hold ?? 220),
});
export const editAt = (a: ConstructionAction) => a.start + a.travel + a.pause + a.press;
export const endAt = (a: ConstructionAction) => editAt(a) + a.duration + a.hold + a.exit;
export const sequence = (id: SectionId, trigger: string, actions: ConstructionAction[]): SectionPlan => ({ id, trigger, actions, duration: Math.max(...actions.map(endAt)) });
export function openingPlan(device: Device): SectionPlan {
  const after = (task: string, when: "built" | "finished" = "built") => [{ task, when }];
  const page = { scope: "page" as const };
  if (device === "phone") {
    const fast = { travel: 300, pause: 80, press: 100, hold: 120, exit: 0 };
    return sequence("hero", ".hero-title-viewport", [
      action(0, ".header-inner", "frame", 0, { ...fast, ...page, id: "mobile-nav", duration: 240 }),
      action(0, ".hero-title", "type", 840, { ...fast, id: "mobile-title", duration: 600, linePause: 120, dependsOn: after("mobile-nav","finished") }),
      action(0, ".hero-media", "place", 2000, { ...fast, id: "mobile-portrait", duration: 550, offset: [0,8], dependsOn: after("mobile-title","finished"), path: { entry:[18,-20],grab:[.76,.12] } }),
      action(2, ".wordmark", "reveal", 250, { ...page, cursor: false, id: "mobile-brand", travel:0,pause:0,press:0,duration:500,hold:100,exit:0 }),
      action(3, ".hero-tags", "reveal", 2700, { cursor:false,id:"mobile-labels",travel:0,pause:0,press:0,duration:550,hold:100,exit:0 }),
      action(0, ".hero-role-block", "inspect", 3250, { ...fast,id:"mobile-qa",duration:200,hold:150,exit:150,dependsOn:after("mobile-portrait","finished"),path:{entry:[20,20],grab:[.9,.12]} }),
    ]);
  }
  const tasks = [
    action(0, ".header-inner", "frame", 0, { ...page,id:"nav-frame",travel:350,duration:500,hold:200,exit:0,path:{entry:[-60,10],grab:[.45,.65]} }),
    action(1, ".hero-title-viewport", "frame", 400, { id:"text-prepare",travel:350,duration:300,hold:200,exit:100,path:{entry:[-50,20],grab:[.08,.18]} }),
    action(4, ".hero-media", "frame", 750, { id:"image-prepare",travel:350,duration:300,hold:200,exit:100,path:{entry:[55,-25],grab:[.76,.12]} }),
    action(2, ".wordmark", "reveal", 650, { ...page,id:"nav-brand",cursor:false,travel:0,pause:0,press:0,duration:500,hold:150,exit:0,dependsOn:after("nav-frame") }),
    action(0, ".header-utilities", "reveal", 1250, { ...page,id:"nav-controls",travel:300,pause:80,press:100,duration:350,hold:150,exit:0,dependsOn:after("nav-frame","finished"),path:{entry:[-40,10],grab:[.28,.65]} }),
    action(1, ".hero-title", "type", 2100, { id:"headline",travel:350,pause:80,press:100,duration:764,charMs:32,linePause:220,hold:220,exit:0,dependsOn:after("text-prepare","finished") }),
    action(4, ".hero-media", "place", 2120, { id:"portrait",travel:400,pause:80,press:100,duration:750,hold:220,exit:0,offset:[24,10],dependsOn:after("image-prepare","finished"),path:{entry:[60,-30],grab:[.76,.12]} }),
    action(0, ".hero-role-block", "frame", 2230, { id:"columns",travel:350,pause:80,press:100,duration:1150,hold:220,exit:0,dependsOn:after("nav-controls","finished"),path:{entry:[-35,-15],grab:[.96,.18]} }),
    action(1, ".hero-intro", "reveal", 3614, { id:"supporting-text",travel:350,pause:80,press:100,duration:700,hold:220,exit:100,dependsOn:after("headline","finished"),path:{entry:[-45,20],grab:[.2,.25]} }),
    action(4, ".hero-media", "resize", 3670, { id:"portrait-frame",travel:300,pause:80,press:100,duration:500,hold:220,exit:100,dependsOn:after("portrait","finished") }),
    action(0, ".hero-title-controls", "frame", 4130, { id:"spacing",travel:350,pause:80,press:100,duration:600,hold:220,exit:100,dependsOn:after("columns","finished"),path:{entry:[-20,20],grab:[.65,.55]} }),
    action(3, ".hero-index .pill-link", "place", 4970, { id:"cta",travel:350,pause:80,press:100,duration:600,hold:220,exit:100,offset:[10,8],dependsOn:after("portrait-frame","finished") }),
    action(5, ".hero-tags", "style", 5200, { id:"details",travel:350,pause:80,press:100,duration:500,hold:200,exit:100,path:{entry:[40,30],grab:[.8,.5]} }),
    action(6, ".hero-role-block", "inspect", 6500, { id:"opening-qa",travel:350,pause:80,press:100,duration:200,hold:150,exit:120,dependsOn:["headline","portrait-frame","spacing","cta","details","supporting-text"].map(task=>({task,when:"built" as const})),path:{entry:[30,25],grab:[.94,.15]} }),
  ];
  // Tablet retains the same narrative with two cursor owners.
  return sequence("hero", ".hero-title-viewport", device === "tablet" ? tasks.filter(a => !["text-prepare","image-prepare"].includes(a.id)).map(a => a.id === "columns" || a.id === "spacing" ? {...a,cursor:false} : a) : tasks);
}
export const REFERENCE_CARD = sequence("work", ":scope", [
  action(0, ":scope", "place", 0, { id: "card-drag", duration: 650, hold: 200, exit: 0, offset: [0,20] }),
  action(4, ".project-visual", "place", 850, { id: "card-image", duration: 600, hold: 200, exit: 0, offset: [18,10], dependsOn: [{ task: "card-drag", when: "built" }] }),
  action(1, ".project-meta h3", "type", 1300, { id: "card-title", duration: 900, dependsOn: [{ task: "card-drag", when: "built" }] }),
  action(3, ".project-card-tag", "place", 2100, { id: "card-controls", duration: 500, offset: [0,8] }),
  action(4, ".project-visual", "resize", 2250, { id: "card-resize", duration: 450, dependsOn: [{ task: "card-image", when: "finished" }] }),
  action(6, ":scope", "inspect", 3700, { id: "card-qa", duration: 220, hold: 180, dependsOn: ["card-drag","card-image","card-title","card-controls","card-resize"].map(task => ({ task, when: "built" as const })) }),
]);
export const SECTION_PLANS: readonly SectionPlan[] = [
  openingPlan("desktop"),
  REFERENCE_CARD,
  sequence("about", ".about-statement", [action(1, ".about-statement h2", "type", 0, { duration: 650 }), action(0, ".about-details", "frame", 180, { duration: 600 })]),
  sequence("expertise", ".section-masthead", [action(1, "#expertise-heading", "type", 0, { duration: 650 }), action(5, ".expertise-item", "style", 100, { duration: 600 })]),
  sequence("experience", ".experience-title", [action(0, ".experience-list", "frame", 0, { duration: 550 }), action(3, ".experience-entry", "place", 180, { duration: 600, offset: [0,12] })]),
  sequence("contact", ".contact-heading-wrap", [action(1, "#contact-heading", "type", 0, { duration: 700 }), action(2, ".contact-email", "place", 100, { duration: 600, offset: [0, 8] })]),
  sequence("footer", ".footer-main", [action(2, ".footer-brand-group", "frame", 0, { travel: 400, pause: 150, press: 150, duration: 100, hold: 150, exit: 100 })]),
];
export const deviceFor = (width: number): Device => width <= 600 ? "phone" : width <= 1100 ? "tablet" : "desktop";
export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const progressAt = (time: number, start: number, duration: number) => clamp((time - start) / Math.max(1, duration));
export const smooth = (p: number) => p * p * (3 - 2 * p);
export function cardPlan(plan: SectionPlan, index: number, featured: boolean): SectionPlan {
  const source = plan;
  return { ...source, actions: source.actions.map(a => ({
    ...a,
    target: a.agent === 3 ? (featured ? ".project-proof strong" : ".project-open") : a.target,
    offset: a.id === "card-drag" ? ([[0,20],[10,14],[-10,14]][index % 3] as [number,number]) : a.kind === "place" ? [a.offset[0] * (index % 2 ? -1 : 1), a.offset[1]] : a.offset,
  })) };
}
/** Text length changes edit duration. Re-fit ownership after measuring real text. */
export function scheduleForContent(actions: ConstructionAction[], device: Device, section: SectionId) {
  const limit = device === "phone" ? 1 : device === "tablet" ? 2 : section === "hero" ? 3 : 4;
  const scheduled: ConstructionAction[] = [];
  for (const original of actions) {
    const current = { ...original };
    for (const dependency of current.dependsOn) {
      const prerequisite = scheduled.find(a => a.id === dependency.task);
      if (!prerequisite) continue; // A responsive/hidden target may be absent.
      const earliest = dependency.when === "finished" ? endAt(prerequisite) : editAt(prerequisite) + prerequisite.duration - current.travel - current.pause - current.press;
      current.start = Math.max(current.start, earliest);
    }
    if (current.kind === "inspect" && section === "work") {
      const builtAt = Math.max(0, ...scheduled.map(a => editAt(a) + a.duration));
      current.start = Math.max(current.start, builtAt - current.travel - current.pause - current.press);
    }
    for (;;) {
      const points = [current.start, ...scheduled.map(a => a.start).filter(t => t > current.start && t < endAt(current))];
      const conflict = points.map(time => scheduled.filter(a => a.start <= time && endAt(a) > time))
        .find(owners => (current.cursor && owners.filter(a => a.cursor).length >= limit) || owners.some(a => (a.cursor && current.cursor && a.agent === current.agent) || (a.target === current.target && a.scope === current.scope)));
      if (!conflict) break;
      current.start = Math.min(...conflict.map(endAt));
    }
    scheduled.push(current);
  }
  return scheduled;
}
export function planFor(plan: SectionPlan, device: Device): SectionPlan {
  if (plan.id === "hero") return openingPlan(device);
  if (device === "desktop") return plan;
  if (plan.id === "work" && device === "phone") {
    if (plan.actions[0].id === "card-drag") {
      const timing = { travel: 300, pause: 80, press: 100, duration: 500, hold: 180, exit: 100, offset: [0,8] as const };
      return sequence("work", ":scope", [
        action(0, ":scope", "place", 0, { ...timing, id: "card-drag" }),
        action(4, ".project-visual", "place", 1260, { ...timing, id: "card-image" }),
        action(1, ".project-meta h3", "type", 2520, { ...timing, id: "card-title", duration: 1400 }),
        action(6, ":scope", "inspect", 4700, { ...timing, id: "card-qa", duration: 200 }),
      ]);
    }

  }
  if (plan.id === "work" && device === "tablet") {
    return sequence("work", ":scope", plan.actions.filter(a => a.kind !== "resize").map((a,i) => ({ ...a, start: [0,1100,2550,3900,5500][i] })));
  }
  const actions = plan.actions.filter(a => a.kind !== "frame").slice(0, device === "phone" ? 1 : 2);
  return actions.length ? sequence(plan.id, plan.trigger, actions.map(a => ({ ...a, start: 0, offset: device === "phone" ? [0, 8] : a.offset }))) : plan;
}
export function actionAt(a: ConstructionAction, time: number, device: Device) {
  const edit = editAt(a), done = edit + a.duration;
  const raw = progressAt(time, edit, a.duration);
  const progress = smooth(raw);
  // Pick up only after pressing. Both pointer and element follow this exact lift.
  const lift = smooth(progressAt(time, edit - a.press, a.press)) * (1 - progress);
  const moving = a.kind === "place";
  const clickStart = edit - a.press;
  return {
    active: time >= a.start && time < endAt(a), progress, raw,
    approach: smooth(progressAt(time, a.start, a.travel)), editing: time >= edit,
    selected: time >= clickStart, aligning: time >= done,
    x: moving ? a.offset[0] * lift : 0, y: moving ? a.offset[1] * lift : 0,
    scale: a.kind === "resize" ? 1 - (device === "phone" ? .025 : .065) * lift : 1,
    cursorOpacity: a.cursor && time >= a.start && time < endAt(a) ? progressAt(time, a.start, 100) * (1 - progressAt(time, done + a.hold, a.exit)) : 0,
    click: time >= clickStart && time < edit ? progressAt(time, clickStart, a.press) : 0,
    departure: smooth(progressAt(time, done + a.hold, a.exit)),
  };
}
