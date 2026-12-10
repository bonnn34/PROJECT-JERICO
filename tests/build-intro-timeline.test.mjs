import assert from "node:assert/strict";
import test from "node:test";
import { BUILD_CURSORS, BUILD_PHASES, BUILD_TIMING, SHORT_DURATION, shortCursorCount, controlPoint, cursorCount, quadratic, scheduleTasks, totalDuration } from "../components/build-intro/build-intro-timeline.ts";

test("all seven phases use the slower 24s budget on either viewport", () => {
  assert.equal(BUILD_PHASES.length, 7);
  assert.equal(totalDuration, 24_000);
  assert.equal(cursorCount(699), 2);
  assert.equal(cursorCount(700), 4);
  assert.equal(BUILD_CURSORS.length, 4);
  assert.equal(SHORT_DURATION, 5000);
  assert.equal(shortCursorCount(390), 1);
  assert.equal(shortCursorCount(1440), 2);
});

test("round-robin lanes never overlap or exceed their budget, including long copy and silent tasks", () => {
  const tasks = Array.from({ length: 13 }, (_, index) => ({ typed: index % 3 === 0, visible: index % 4 !== 0 }));
  for (const count of [2, 4]) {
    const slots = scheduleTasks(tasks, 7, count);
    slots.forEach((slot, index) => {
      assert.equal(slot.cursor, (7 + index) % count);
      if (!tasks[index].visible) assert.equal(slot.duration, 0);
    });
    for (let cursor = 0; cursor < count; cursor++) {
      const lane = slots.filter(slot => slot.cursor === cursor && slot.duration > 0);
      if (lane.length) assert.equal(lane[0].start, cursor * 90);
      lane.forEach((slot, index) => {
        if (index) assert.ok(slot.start >= lane[index - 1].start + lane[index - 1].duration - .001);
        assert.ok(slot.start + slot.duration <= BUILD_TIMING.build + .001);
      });
    }
  }
});

test("quadratic approaches and drags have a nonzero bend even at the middle random value", () => {
  for (const drag of [false, true]) for (const random of [0, .5, 1]) {
    const from = { x: 10, y: 20 }, to = { x: 610, y: 420 };
    const control = controlPoint(from, to, random, drag);
    assert.deepEqual(quadratic(from, control, to, 0), from);
    assert.deepEqual(quadratic(from, control, to, 1), to);
    const middle = quadratic(from, control, to, .5);
    assert.ok(Math.abs((middle.x - from.x) * (to.y - from.y) - (middle.y - from.y) * (to.x - from.x)) > 1);
    if (drag) {
      assert.ok(control.x > from.x && control.x < to.x);
      assert.ok(control.y > from.y && control.y < to.y);
    }
  }
});
