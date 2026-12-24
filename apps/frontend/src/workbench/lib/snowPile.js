// Snow lying on the chat box and the snowballs rolled from it. No drawing here, only the shapes.
// Everything is counted in snow pixels: x from the left end of the box, height upwards from its top edge.

/** Height the snow grows to; a little uneven along the box. */
const DEPTH = 9;
const DEPTH_VARIES = 3;
/** Snow (in pixels) that one landing flake adds per pixel of its own size. */
const FLAKE_SNOW = 5;
/** Left behind where a ball has rolled. */
const TRACK = 1;
const START_RADIUS = 3;
const MAX_RADIUS = 11;
const MAX_BALLS = 3;
/** Loose snow is pressed together in a ball. */
const PACKING = 0.45;
const FRICTION = 2.2;
const MAX_SPEED = 260;
const GRAVITY = 320;

export function createSnowPile() {
  let heights = new Float32Array(0);
  let balls = [];
  let tilt = Math.random() * 10;

  const limit = x => {
    // Rounded off towards both ends, like snow on a ledge.
    const end = Math.min(x, heights.length - 1 - x) / 10;
    const depth = DEPTH + DEPTH_VARIES * Math.sin(x / 47 + tilt) * Math.cos(x / 19 + tilt * 2);
    return end >= 1 ? depth : depth * Math.sqrt(Math.max(0, 1 - (1 - end) ** 2));
  };
  const at = x => heights[Math.round(x)] ?? 0;

  /** The box became wider or narrower: the snow stretches with it. */
  function resize(width) {
    if (width === heights.length) return;
    const old = heights;
    heights = Float32Array.from({ length: width }, (_, x) => old[Math.floor(x * old.length / width)] ?? 0);
    for (const ball of balls) if (!ball.falling && old.length) ball.x *= width / old.length;
  }

  /** A flake of `size` pixels lands at x. */
  function land(x, size) {
    const spread = 5;
    for (let dx = -spread; dx <= spread; dx++) {
      const column = Math.round(x) + dx;
      if (column < 0 || column >= heights.length) continue;
      const share = (spread + 1 - Math.abs(dx)) / (spread + 1) ** 2;
      heights[column] = Math.min(Math.max(heights[column], limit(column)), heights[column] + size * FLAKE_SNOW * share);
    }
  }

  /** Steep edges slide until they are gentle. */
  function settle() {
    for (let x = 1; x < heights.length; x++) {
      const step = heights[x] - heights[x - 1];
      if (Math.abs(step) <= 1.2) continue;
      const moved = (step - Math.sign(step) * 1.2) * 0.25;
      heights[x] -= moved;
      heights[x - 1] += moved;
    }
  }

  function roll(ball, distance) {
    const from = ball.x;
    ball.x += distance;
    ball.angle += distance / ball.radius;
    // It takes up the snow it rolls over, until it is as big as it gets.
    let taken = 0;
    const first = Math.max(0, Math.floor(Math.min(from, ball.x) - ball.radius * 0.4));
    const last = Math.min(heights.length - 1, Math.ceil(Math.max(from, ball.x) + ball.radius * 0.4));
    for (let x = first; x <= last; x++) {
      if (heights[x] <= TRACK) continue;
      taken += heights[x] - TRACK;
      heights[x] = TRACK;
    }
    ball.radius = Math.min(MAX_RADIUS, Math.sqrt(ball.radius ** 2 + taken * PACKING / Math.PI));
    if (ball.x < 0 || ball.x > heights.length) ball.falling = true;
  }

  function mergeBalls() {
    for (const ball of balls) {
      const other = balls.find(entry => entry !== ball && !entry.falling && !ball.falling && entry.radius <= ball.radius && Math.abs(entry.x - ball.x) < (entry.radius + ball.radius) * 0.8);
      if (!other) continue;
      ball.radius = Math.min(MAX_RADIUS, Math.hypot(ball.radius, other.radius));
      ball.speed = Math.abs(other.speed) > Math.abs(ball.speed) ? other.speed : ball.speed;
      balls = balls.filter(entry => entry !== other);
      return;
    }
  }

  /**
   * The mouse moved from `from` to `to` at `height` above the box, within `seconds`. It pushes a ball it
   * runs into; without one it rolls a new ball out of snow that is deep enough.
   */
  function push(from, to, height, seconds) {
    const distance = to - from;
    const direction = Math.sign(distance);
    if (!direction || height < -4) return;
    const speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, distance / Math.max(seconds, 0.008)));
    let touched = false;
    for (const ball of balls) {
      if (ball.falling || height > ball.radius * 2 + 4) continue;
      // Reached from behind: the mouse started on the near side and has come up to the ball's edge.
      const gap = (ball.x - to) * direction;
      if ((ball.x - from) * direction < -ball.radius * 0.5 || gap > ball.radius) continue;
      touched = true;
      roll(ball, direction * Math.min(ball.radius - gap, Math.abs(distance) * 1.5 + 1));
      ball.speed = speed;
    }
    if (touched || balls.length >= MAX_BALLS || Math.abs(distance) < 1) return;
    if (to < 4 || to > heights.length - 4 || at(to) < START_RADIUS || height > at(to) + 2) return;
    if (balls.some(ball => !ball.falling && Math.abs(ball.x - to) < ball.radius + START_RADIUS)) return;
    const ball = { x: to, radius: START_RADIUS, speed, angle: 0, falling: false, drop: 0, dropSpeed: 0 };
    balls.push(ball);
    roll(ball, direction * START_RADIUS);
  }

  /** Moves the balls on; those that fell further than `depth` below the box are gone. */
  function step(seconds, depth) {
    settle();
    for (const ball of balls) {
      if (ball.falling) {
        ball.dropSpeed += GRAVITY * seconds;
        ball.drop += ball.dropSpeed * seconds;
        // Clears the corner of the box even when it was only nudged over the edge.
        const out = ball.x < heights.length / 2 ? -1 : 1;
        ball.speed = out * Math.max(30, Math.abs(ball.speed));
        ball.x += ball.speed * seconds;
        ball.angle += ball.speed * seconds / ball.radius;
      } else if (ball.speed) {
        roll(ball, ball.speed * seconds);
        ball.speed *= Math.exp(-FRICTION * seconds);
        if (Math.abs(ball.speed) < 2) ball.speed = 0;
      }
    }
    mergeBalls();
    balls = balls.filter(ball => ball.drop < depth);
  }

  return {
    resize,
    land,
    push,
    step,
    heightAt: at,
    get balls() {
      return balls;
    },
    get moving() {
      return balls.some(ball => ball.falling || ball.speed !== 0);
    }
  };
}
