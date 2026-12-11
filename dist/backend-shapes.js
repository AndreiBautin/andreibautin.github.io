// Backend project presentation targets: architecture sculptures, not live data.
// Each scene is authored in local coordinates, then given a fixed oblique pose
// so its depth reads without dragging. hero.js inverts the same pose in the
// shader to move parts along their local paths; tests pin the two together.
const TAU = Math.PI * 2;
export const BACKEND_POSES = Object.freeze([Object.freeze([-0.3, 0.28]), Object.freeze([-0.42, 0.42]), Object.freeze([-0.26, 0.16])]);
export const BACKEND_LIMITS = Object.freeze([4.8, 3.1, 3.2]);

function hash(value, salt) {
  const n = Math.sin(value * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
const lerp = (a, b, t) => a + (b - a) * t;
const shade = (color, light) => [color[0] * light, color[1] * light, color[2] * light].map(v => Math.min(1, v));
// Radius scale that turns a disc sample into a regular hexagon.
const hex = a => Math.cos(Math.PI / 6) / Math.cos(((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6);
// A point on one of a box's twelve edges, or on one of its six faces.
function boxEdge(u, v, sx, sy, sz) {
  const edge = Math.floor(u * 12) % 12, axis = edge >> 2, a = edge & 1 ? .5 : -.5, b = edge & 2 ? .5 : -.5, t = v - .5;
  return axis === 0 ? [t * sx, a * sy, b * sz] : axis === 1 ? [a * sx, t * sy, b * sz] : [a * sx, b * sy, t * sz];
}
function boxFace(u, v, w, sx, sy, sz) {
  const face = Math.floor(u * 6) % 6, axis = face % 3, side = face < 3 ? -.5 : .5, a = v - .5, b = w - .5;
  return axis === 0 ? [side * sx, a * sy, b * sz] : axis === 1 ? [a * sx, side * sy, b * sz] : [a * sx, b * sy, side * sz];
}
const along = (from, to, t, jitter, r) => [0, 1, 2].map(k => lerp(from[k], to[k], t) + (r[k] - .5) * jitter);

// SaaS Core: two tenant islands, a policy boundary only the permission gate
// pierces, and a receipt path down to the ledger.
const GATE = [0, .3, 0], LEDGER = [0, -1.78, .55];
function saas(r) {
  const pick = r(0);
  if (pick < .41) {
    const side = r(1) < .5 ? -1 : 1, cx = side * 2.75, tint = side < 0 ? [.22, .8, .62] : [.52, .86, .34], part = r(2);
    if (part < .38) {
      const a = r(3) * TAU, face = r(4), edge = 1.15 * hex(a);
      const radius = face < .86 && face >= .62 ? edge : edge * Math.sqrt(r(5));
      const y = face < .62 ? -.85 : face < .86 ? -.85 - r(5) * .22 : -1.07;
      return [cx + Math.cos(a) * radius, y, Math.sin(a) * radius, 0, shade(tint, face < .62 ? .5 + .25 * r(6) : face < .86 ? .85 : .3)];
    }
    if (part < .84) {
      const tower = Math.floor(r(3) * 7), angle = tower ? (tower - 1) / 6 * TAU + (side < 0 ? 0 : TAU / 12) : 0, ring = tower ? .68 : 0;
      const height = .45 + hash(tower + (side < 0 ? 0 : 11), 41) * 1.15;
      const local = r(4) < .55 ? boxEdge(r(5), r(6), .26, height, .26) : boxFace(r(5), r(6), r(7), .26, height, .26);
      const top = local[1] > height * .5 - .02;
      return [cx + Math.cos(angle) * ring + local[0], -.85 + height / 2 + local[1], Math.sin(angle) * ring + local[2], 0, shade(tint, top ? 1.15 : .62 + .3 * r(8))];
    }
    const a = r(3) * TAU, node = Math.abs(Math.sin(a * 6)) > .96;
    return [cx + Math.cos(a) * (.62 + (r(4) - .5) * .04), .95 + (r(5) - .5) * .04, Math.sin(a) * (.62 + (r(6) - .5) * .04), 0, shade(tint, node ? 1.2 : .7)];
  }
  if (pick < .58) {
    const part = r(1), amber = [.98, .72, .32];
    if (part < .45) {
      const a = r(2) * TAU, b = r(3) * TAU, major = 1, minor = .085;
      const radial = [0, Math.cos(a), Math.sin(a)];
      return [Math.sin(b) * minor, GATE[1] + radial[1] * (major + Math.cos(b) * minor), radial[2] * (major + Math.cos(b) * minor), 0, shade(amber, .55 + .4 * Math.max(0, Math.cos(b)))];
    }
    if (part < .8) {
      if (r(2) < .55) { const a = r(3) * TAU; return [(r(4) - .5) * .05, GATE[1] + Math.cos(a) * .7, Math.sin(a) * .7, 0, shade(amber, .75)]; }
      const tooth = Math.floor(r(3) * 8) / 8 * TAU + TAU / 16, depth = lerp(.5, .7, r(4)), spread = (r(5) - .5) * .09;
      return [(r(6) - .5) * .08, GATE[1] + Math.cos(tooth) * depth - Math.sin(tooth) * spread, Math.sin(tooth) * depth + Math.cos(tooth) * spread, 0, shade(amber, .95)];
    }
    const v = [r(2) - .5, r(3) - .5, r(4) - .5], l1 = Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) || 1;
    return [v[0] / l1 * .26, GATE[1] + v[1] / l1 * .26, v[2] / l1 * .26, 0, [1, .86, .5]];
  }
  if (pick < .66) {
    const slab = Math.floor(r(1) * 5), local = r(2) < .45 ? boxEdge(r(3), r(4), 1.05, .045, .66) : boxFace(r(3) < .5 ? .75 : .25, r(4), r(5), 1.05, .045, .66);
    return [local[0], -2.4 + slab * .15 + local[1], LEDGER[2] + local[2], 0, shade([.68, .96, .8], .5 + slab * .1)];
  }
  if (pick < .86) {
    const vertical = r(1) < .5;
    let z = vertical ? -1.8 + Math.floor(r(2) * 11) * .36 : -1.9 + r(3) * 3.8;
    let y = vertical ? -1.7 + r(3) * 4 : -1.7 + Math.floor(r(2) * 12) * .36;
    const dy = y - GATE[1], gap = Math.hypot(dy, z), rim = gap < 1.16;
    if (rim) { const a = gap > .01 ? Math.atan2(z, dy) : r(4) * TAU; y = GATE[1] + Math.cos(a) * 1.16; z = Math.sin(a) * 1.16; }
    return [(r(5) - .5) * .05, y, z, 2, rim ? [.3, .62, .52] : shade([.12, .36, .32], .7 + .3 * r(6))];
  }
  const lane = r(1), jitter = [r(3), r(4), r(5)];
  const at = lane < .38 ? along([-2.75, .95, 0], GATE, r(2), .06, jitter) : lane < .76 ? along([2.75, .95, 0], GATE, r(2), .06, jitter) : along(GATE, LEDGER, r(2) * .97 + .03, .06, jitter);
  return [...at, 1, [.65, 1, .78]];
}

// Feature Flags: a 48-beacon rollout field. The published layer carries tall
// enabled and flat disabled user pillars; the draft lattice above marks the
// cells a release would change; the release gate feeds restrained paths.
const COLS = 8, ROWS = 6, GROUND = -1.3, DRAFT = 1.2;
const cell = b => [((b % COLS) - (COLS - 1) / 2) * .7, (Math.floor(b / COLS) - (ROWS - 1) / 2) * .62];
const enabled = b => hash(b, 71) < .6;
const height = b => .75 + hash(b, 72) * 1.05;
const drafted = b => hash(b, 73) < .27;
const CHANGES = Array.from({ length: COLS * ROWS }, (_, b) => b).filter(drafted);
function flags(r) {
  const pick = r(0);
  if (pick < .45) {
    const b = Math.floor(r(1) * COLS * ROWS), [cx, cz] = cell(b);
    if (enabled(b)) {
      const h = height(b), part = r(2);
      if (part < .17) { const local = boxFace(r(3), r(4), r(5), .26, .26, .26); return [cx + local[0], GROUND + h + .13 + local[1], cz + local[2], 0, [.78, 1, .82]]; }
      const local = part < .62 ? boxEdge(r(3), r(4), .2, h, .2) : boxFace(r(3), r(4), r(5), .2, h, .2);
      return [cx + local[0], GROUND + h / 2 + local[1], cz + local[2], 0, shade([.35, .9, .52], .55 + .45 * (local[1] / h + .5))];
    }
    const a = r(2) * TAU, outer = r(3) < .45, radius = outer ? .16 : .16 * Math.sqrt(r(4));
    return [cx + Math.cos(a) * radius, GROUND + .03 + (outer ? .02 : 0), cz + Math.sin(a) * radius, 0, outer ? [.24, .5, .42] : [.13, .32, .28]];
  }
  if (pick < .58) {
    const rowLine = r(1) < .5, lines = rowLine ? ROWS + 1 : COLS + 1, line = Math.floor(r(2) * lines), edge = line === 0 || line === lines - 1;
    const x = rowLine ? lerp(-2.8, 2.8, r(3)) : -2.8 + line * .7, z = rowLine ? -1.86 + line * .62 : lerp(-1.86, 1.86, r(3));
    return [x, GROUND + (r(5) - .5) * .02, z, 2, edge ? [.2, .48, .4] : [.08, .26, .22]];
  }
  if (pick < .7) {
    const rowLine = r(1) < .5, t = r(2), dash = (t * 24) % 1 < .55 ? t : Math.floor(t * 24) / 24;
    const x = rowLine ? lerp(-2.8, 2.8, dash) : -2.8 + Math.floor(r(3) * 9) * .7;
    const z = rowLine ? -1.86 + Math.floor(r(3) * 7) * .62 : lerp(-1.86, 1.86, dash);
    return [x, DRAFT + (r(4) - .5) * .02, z, 2, shade([.2, .44, .52], .6 + .3 * r(5))];
  }
  if (pick < .81) {
    const b = CHANGES[Math.floor(r(1) * CHANGES.length)], [cx, cz] = cell(b), amber = [.98, .7, .3];
    if (r(2) < .62) { const local = boxEdge(r(3), r(4), .34, .02, .34); return [cx + local[0], DRAFT + .08 + local[1], cz + local[2], 0, shade(amber, .95)]; }
    const top = enabled(b) ? GROUND + height(b) + .3 : GROUND + .1, t = r(3), y = lerp(top, DRAFT, (t * 9) % 1 < .5 ? t : Math.floor(t * 9) / 9);
    return [cx, y, cz, 0, shade(amber, .55)];
  }
  if (pick < .91) {
    const part = r(1), z = r(2) < .5 ? -1.72 : 1.72, glow = [.52, .96, .72];
    if (part < .44) return [-3.15 + (r(3) - .5) * .12, lerp(GROUND, DRAFT + .15, r(4)), z + (r(5) - .5) * .12, 0, shade(glow, .8 + .2 * r(6))];
    const beam = [GROUND, -.5, .35, DRAFT + .15][Math.floor(r(3) * 4)];
    return [-3.15 + (r(4) - .5) * .1, beam + (r(5) - .5) * .06, lerp(-1.72, 1.72, r(6)), 0, shade(glow, beam > DRAFT ? 1 : .7)];
  }
  const lane = [1, 2, 4][Math.floor(r(1) * 3)], z = (lane - (ROWS - 1) / 2) * .62;
  return [lerp(-3.05, 2.45, r(2)), GROUND + .12 + (r(3) - .5) * .05, z + (r(4) - .5) * .05, 1, [.7, 1, .8]];
}

// Incident Intelligence: depth-layered timeline trails converge into a faceted
// incident crystal, which branches out to evidence records.
const TRAIL_Y = [2, 1, 0, -1, -2], TRAIL_Z = [-1.2, .6, -.3, 1.1, -.7];
const trail = (k, t) => {
  const e = t * t * (3 - 2 * t);
  return [-3.75 + t * 2.85, TRAIL_Y[k] * (1 - e * .85) + Math.sin(t * Math.PI * 1.5 + k) * .12 * (1 - t), TRAIL_Z[k] * (1 - e * .9)];
};
const CARD_Y = [2.05, 1.25, .42, -.42, -1.25, -2.05], CARD_Z = [-.9, .55, -.25, .85, -.5, .3];
const card = j => [3 + (j % 2) * .4, CARD_Y[j], CARD_Z[j]];
function crystal(r, radius, apex, turn) {
  const facet = Math.floor(r(1) * 12), upper = facet < 6, j = facet % 6, a0 = j / 6 * TAU + turn, a1 = (j + 1) / 6 * TAU + turn;
  const top = [0, upper ? apex : -apex, 0], b = [Math.cos(a0) * radius, 0, Math.sin(a0) * radius], c = [Math.cos(a1) * radius, 0, Math.sin(a1) * radius];
  if (r(2) < .36) {
    const t = r(3);
    return r(4) < .66 ? along(top, b, t, .015, [r(5), r(6), r(7)]) : along(b, c, t, .015, [r(5), r(6), r(7)]);
  }
  let u = r(3), v = r(4);
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  return [0, 1, 2].map(k => top[k] + (b[k] - top[k]) * u + (c[k] - top[k]) * v);
}
function incident(r) {
  const pick = r(0);
  if (pick < .2) { const k = Math.floor(r(1) * 5), t = r(2); return [...along(trail(k, t), trail(k, t), 0, .04, [r(3), r(4), r(5)]), 2, shade([.12, .38, .42], .6 + .6 * t)]; }
  if (pick < .32) {
    const k = Math.floor(r(1) * 5), j = Math.floor(r(2) * 8), severe = hash(k * 8 + j, 81) < .2, size = severe ? .16 : .11;
    const at = trail(k, .06 + j * .11), local = boxFace(r(3), r(4), r(5), size, size, size);
    return [at[0] + local[0], at[1] + local[1], at[2] + local[2], 0, severe ? [1, .62, .3] : [.4, .88, .74]];
  }
  if (pick < .41) { const k = Math.floor(r(1) * 5); return [...along(trail(k, r(2)), trail(k, r(2)), 0, .05, [r(3), r(4), r(5)]), 1, [.7, 1, .82]]; }
  if (pick < .71) {
    const inner = r(8) < .2, at = inner ? crystal(r, .4, .62, TAU / 12) : crystal(r, .9, 1.35, 0);
    const edge = Math.abs(at[1]) < .02 || r(2) < .36;
    return [...at, 0, inner ? [1, .5, .28] : edge ? [.85, 1, .93] : shade([.5, .92, .85], .45 + .35 * r(9))];
  }
  const j = Math.floor(r(1) * 6), end = card(j), reach = Math.hypot(...end), unit = end.map(v => v / reach);
  if (pick < .84) {
    const s = lerp(1, reach - .55, r(2)), line = pick < .79;
    return [...unit.map((v, k) => v * s + (r(3 + k) - .5) * .04), line ? 2 : 1, line ? [.14, .4, .36] : [.7, 1, .82]];
  }
  const part = r(2);
  let local;
  // Only the eight edges along the card face (x and y), not its thin depth.
  if (part < .42) local = boxEdge(r(3) * 8 / 12, r(4), .95, .56, .04);
  else if (part < .74) { const line = Math.floor(r(3) * 3); local = [-.4 + r(4) * (.8 - line * .18 - hash(j * 3 + line, 91) * .2), .14 - line * .13, .025]; }
  else local = [(r(3) - .5) * .95, (r(4) - .5) * .56, (r(5) - .5) * .04];
  return [end[0] + local[0], end[1] + local[1], end[2] + local[2], 0, part < .42 ? [.5, .92, .66] : part < .74 ? [.36, .72, .56] : [.14, .34, .3]];
}

const SCENES = [saas, flags, incident];
export function createBackendShapes(count, seed = 97) {
  if (!Number.isInteger(count) || count < 1 || count > 60000) throw new RangeError('Particle count outside bounds');
  if (!Number.isInteger(seed)) throw new TypeError('Seed must be a finite integer');
  return SCENES.map((scene, index) => {
    const shape = { positions: new Float32Array(count * 4), colors: new Float32Array(count * 3) };
    const [yaw, pitch] = BACKEND_POSES[index], cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (let i = 0; i < count; i++) {
      // Each particle draws its band independently, so the adaptive draw-range
      // prefix keeps every motif rather than dropping whole bands.
      const [x, y, z, tag, color] = scene(k => hash(i, seed + index * 37 + k * 3.17));
      const rz = -x * sy + z * cy, at = [x * cy + z * sy, y * cp - rz * sp, y * sp + rz * cp];
      for (let k = 0; k < 3; k++) {
        if (!(Math.abs(at[k]) <= BACKEND_LIMITS[k]) || !(color[k] >= 0 && color[k] <= 1)) throw new RangeError('Backend shape left the visible stage');
        shape.positions[i * 4 + k] = at[k]; shape.colors[i * 3 + k] = color[k];
      }
      shape.positions[i * 4 + 3] = tag;
    }
    return shape;
  });
}
