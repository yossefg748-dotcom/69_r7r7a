import { useEffect, useRef } from 'react';

// A small flock of sparrows, drawn as real geometry in WebGL: a body, a head, a tail and two
// wings that bend on the beat. One canvas, one draw call per bird, no libraries.
// Everything here is tuned slow: long glides, few beats, wide turns.

const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type V3 = [number, number, number];

type Mesh = {
  pos: Float32Array;
  nrm: Float32Array;
  col: Float32Array;
  wing: Float32Array;
  idx: Uint16Array;
};

// sparrow colouring: warm brown back, pale belly, darker flight feathers, dark beak
const C_BACK: V3 = [0.63, 0.47, 0.32];
const C_BELLY: V3 = [0.90, 0.85, 0.75];
const C_HEAD: V3 = [0.56, 0.42, 0.28];
const C_WING: V3 = [0.52, 0.39, 0.26];
const C_TIP: V3 = [0.36, 0.27, 0.19];
const C_TAIL: V3 = [0.50, 0.38, 0.26];
const C_BEAK: V3 = [0.30, 0.24, 0.19];
const C_BAR: V3 = [0.80, 0.72, 0.58];
const C_EYE: V3 = [0.05, 0.04, 0.04];

function buildBird(): Mesh {
  const pos: number[] = [];
  const col: number[] = [];
  const wing: number[] = [];
  const idx: number[] = [];

  const push = (p: V3, c: V3, w: V3) => {
    pos.push(p[0], p[1], p[2]);
    col.push(c[0], c[1], c[2]);
    wing.push(w[0], w[1], w[2]);
  };
  const quad = (a: number, b: number, c: number, d: number) => {
    idx.push(a, b, c, a, c, d);
  };
  const sphere = (cx: number, cy: number, cz: number, r: number, sx: number, sy: number, sz: number, c: V3, la = 10, lo = 8) => {
    const s0 = pos.length / 3;
    for (let i = 0; i <= la; i++) {
      const th = (i / la) * Math.PI;
      for (let j = 0; j <= lo; j++) {
        const ph = (j / lo) * TAU;
        push(
          [Math.cos(th) * r * sx + cx, Math.sin(th) * Math.cos(ph) * r * sy + cy, Math.sin(th) * Math.sin(ph) * r * sz + cz],
          c,
          [0, 0, 0],
        );
      }
    }
    for (let i = 0; i < la; i++) {
      for (let j = 0; j < lo; j++) {
        const a = s0 + i * (lo + 1) + j;
        const b = a + lo + 1;
        quad(a, b, b + 1, a + 1);
      }
    }
  };

  // ---- body: a warm brown back fading to a pale belly -------------------------------------
  const RX = 0.50, RY = 0.31, RZ = 0.29;
  const lat = 12, lon = 10;
  const start = pos.length / 3;
  for (let i = 0; i <= lat; i++) {
    const th = (i / lat) * Math.PI;
    for (let j = 0; j <= lon; j++) {
      const ph = (j / lon) * TAU;
      const x = Math.cos(th) * RX;
      const y = Math.sin(th) * Math.cos(ph) * RY;
      const z = Math.sin(th) * Math.sin(ph) * RZ;
      const mix = clamp((0.06 - y) / 0.30, 0, 1);
      const c: V3 = [
        C_BACK[0] + (C_BELLY[0] - C_BACK[0]) * mix,
        C_BACK[1] + (C_BELLY[1] - C_BACK[1]) * mix,
        C_BACK[2] + (C_BELLY[2] - C_BACK[2]) * mix,
      ];
      push([x, y, z], c, [0, 0, 0]);
    }
  }
  for (let i = 0; i < lat; i++) {
    for (let j = 0; j < lon; j++) {
      const a = start + i * (lon + 1) + j;
      const b = a + lon + 1;
      quad(a, b, b + 1, a + 1);
    }
  }

  // ---- neck: a short tapered sleeve, so the head breaks cleanly out of the body -----------
  {
    const s0 = pos.length / 3;
    const seg = 8;
    const ring = (x: number, y: number, r: number, c: V3) => {
      for (let j = 0; j < seg; j++) {
        const ph = (j / seg) * TAU;
        push([x, y + Math.cos(ph) * r, Math.sin(ph) * r], c, [0, 0, 0]);
      }
    };
    ring(0.30, 0.13, 0.24, C_BACK);
    ring(0.52, 0.17, 0.155, C_HEAD);
    for (let j = 0; j < seg; j++) {
      const a = s0 + j;
      const b = s0 + ((j + 1) % seg);
      quad(a, b, b + seg, a + seg);
    }
  }

  // ---- head, eyes, beak -------------------------------------------------------------------
  sphere(0.65, 0.20, 0, 0.195, 1.10, 1.0, 0.96, C_HEAD);
  sphere(0.72, 0.245, 0.135, 0.045, 1, 1, 1, C_EYE, 6, 5);
  sphere(0.72, 0.245, -0.135, 0.045, 1, 1, 1, C_EYE, 6, 5);
  {
    const s0 = pos.length / 3;
    const bx = 0.79, by = 0.16, bz = 0;
    const ring = 6;
    for (let j = 0; j < ring; j++) {
      const ph = (j / ring) * TAU;
      push([bx, by + Math.cos(ph) * 0.05, bz + Math.sin(ph) * 0.05], C_BEAK, [0, 0, 0]);
    }
    push([bx + 0.18, by - 0.01, bz], C_BEAK, [0, 0, 0]);
    for (let j = 0; j < ring; j++) idx.push(s0 + j, s0 + ((j + 1) % ring), s0 + ring);
  }

  // ---- tail: three feathers in a shallow fan, each one separate ---------------------------
  for (const k of [-1, 0, 1]) {
    const s0 = pos.length / 3;
    const z0 = k * 0.085;
    const z1 = k * 0.20;
    const c: V3 = k === 0 ? C_TAIL : [C_TAIL[0] * 0.92, C_TAIL[1] * 0.92, C_TAIL[2] * 0.92];
    push([-0.40, 0.03, z0 - 0.045], c, [0, 0, 0]);
    push([-0.40, 0.03, z0 + 0.045], c, [0, 0, 0]);
    push([-0.86, 0.08, z1 + 0.05], c, [0, 0, 0]);
    push([-0.86, 0.08, z1 - 0.05], c, [0, 0, 0]);
    quad(s0, s0 + 1, s0 + 3, s0 + 2);
  }

  // ---- wings: a membrane with a serrated trailing edge, so the tips read as feathers ------
  for (const side of [1, -1] as const) {
    const steps = 8;
    const s0 = pos.length / 3;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const span = 0.18 + t * 0.90;
      const lead = 0.26 - t * 0.20;
      const base = -0.30 + t * 0.05;
      const trail = base + (k % 2 === 1 ? 0.13 : 0) + t * 0.02;
      const droop = 0.11 * Math.sin(t * Math.PI) - 0.03 + t * 0.06;
      const z = side * span;
      const cc: V3 = t > 0.78 ? C_TIP : C_WING;
      const bar: V3 = t > 0.14 && t < 0.52 ? C_BAR : cc;
      push([lead, 0.12 + droop, z], cc, [side, t, 1]);
      push([(lead + trail) / 2, 0.13 + droop, z], bar, [side, t, 1]);
      push([trail, 0.10 + droop * 0.6, z], cc, [side, t, 1]);
    }
    for (let k = 0; k < steps; k++) {
      const a = s0 + k * 3;
      const b = a + 3;
      quad(a, b, b + 1, a + 1);
      quad(a + 1, b + 1, b + 2, a + 2);
    }
  }

  // ---- smooth normals ---------------------------------------------------------------------
  const p = new Float32Array(pos);
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
    const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const o of [a, b, c]) { n[o] += nx; n[o + 1] += ny; n[o + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }

  return { pos: p, nrm: n, col: new Float32Array(col), wing: new Float32Array(wing), idx: new Uint16Array(idx) };
}

const VS = `
precision mediump float;
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec3 aCol;
attribute vec3 aWing;
uniform mat4 uMVP;
uniform mat3 uRot;
uniform float uFlap;      // radians at the shoulder, signed
uniform float uFold;      // 0 open .. 1 folded against the body
varying vec3 vNrm;
varying vec3 vCol;
void main() {
  vec3 p = aPos;
  if (aWing.z > 0.5) {
    float side = aWing.x;
    float t = aWing.y;
    // the wing rotates about the shoulder line, and the tip lags a little behind the arm
    float bend = uFlap * (0.45 + 0.75 * t) + sin(uFlap * 0.5) * 0.22 * t * t;
    float ang = bend * side;
    vec3 o = vec3(0.10, 0.12, side * 0.16);
    vec3 q = p - o;
    float c = cos(ang), s = sin(ang);
    q = vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c);
    // folding pulls the wing back along the body instead of down
    q.z *= (1.0 - 0.55 * uFold);
    q.x -= 0.42 * uFold * t;
    float up = clamp(-uFlap, 0.0, 1.0);
    q.z *= 1.0 - 0.13 * up * t;
    q.x += 0.07 * up * t;
    q.y += 0.05 * up * t * t;
    p = q + o;
  }
  vNrm = normalize(uRot * aNrm);
  vCol = aCol;
  gl_Position = uMVP * vec4(p, 1.0);
}`;

const FS = `
precision mediump float;
varying vec3 vNrm;
varying vec3 vCol;
void main() {
  vec3 L = normalize(vec3(-0.32, 0.78, 0.54));
  vec3 N = normalize(vNrm);
  float d = max(dot(N, L), 0.0);
  float back = max(dot(N, vec3(0.0, -0.2, -1.0)), 0.0) * 0.14;
  vec3 col = vCol * (0.74 + 0.42 * d) + back;
  gl_FragColor = vec4(col, 1.0);
}`;

type Bird = {
  x: number;
  y: number;
  hx: number;          // heading, unit
  hy: number;
  sp: number;          // px per second
  size: number;        // pixel scale
  phase: number;       // wing beat phase, radians
  beatRate: number;    // beats per second when flapping
  flapping: number;    // 0..1 blend between glide and beat
  beatT: number;       // seconds left in the current burst or glide
  bank: number;
  pitch: number;
  fold: number;        // 0 open, 1 folded (perched)
  jx: number;
  jy: number;
  state: 'fly' | 'land' | 'perch' | 'takeoff' | 'snatched';
  t: number;           // seconds in the current state
  target: { x: number; y: number } | null;
  hops: number;
  perchY: number;
};

export default function Flock({
  active,
  far = false,
  onFlush,
}: {
  active: boolean;
  far?: boolean;
  onFlush?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const caught = useRef(0);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!active || reduced) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    box.appendChild(canvas);
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) { canvas.remove(); return; }

    // ---- program -------------------------------------------------------------------------
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const mesh = buildBird();
    const buf = (data: Float32Array, loc: number, size: number) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    buf(mesh.pos, gl.getAttribLocation(prog, 'aPos'), 3);
    buf(mesh.nrm, gl.getAttribLocation(prog, 'aNrm'), 3);
    buf(mesh.col, gl.getAttribLocation(prog, 'aCol'), 3);
    buf(mesh.wing, gl.getAttribLocation(prog, 'aWing'), 3);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);

    const uMVP = gl.getUniformLocation(prog, 'uMVP');
    const uRot = gl.getUniformLocation(prog, 'uRot');
    const uFlap = gl.getUniformLocation(prog, 'uFlap');
    const uFold = gl.getUniformLocation(prog, 'uFold');

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);

    let W = 1;
    let H = 1;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = box.clientWidth || 1;
      H = box.clientHeight || 1;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    // ---- the flock -----------------------------------------------------------------------
    const N = far ? 2 : 6;
    const PADX = 54;
    const PADY = 44;
    const room = () => ({ x0: PADX, y0: PADY, x1: Math.max(PADX + 60, W - PADX), y1: Math.max(PADY + 60, H - PADY) });

    const birds: Bird[] = [];
    const r0 = room();
    for (let i = 0; i < N; i++) {
      const b: Bird = {
        x: r0.x0 + ((i + 0.5) / N) * (r0.x1 - r0.x0),
        y: r0.y0 + (r0.y1 - r0.y0) * (0.3 + 0.12 * (i % 3)),
        hx: i % 2 ? -1 : 1,
        hy: 0,
        sp: far ? rand(16, 22) : rand(30, 40),
        size: far ? rand(10, 13) : rand(17, 21),
        phase: rand(0, TAU),
        beatRate: far ? rand(2.4, 2.8) : rand(2.6, 3.1),
        flapping: 1,
        beatT: rand(0.6, 1.2),
        bank: 0,
        pitch: 0,
        fold: 0,
        jx: rand(-14, 14),
        jy: rand(-10, 10),
        state: 'fly',
        t: 0,
        target: null,
        hops: 0,
        perchY: 0,
      };
      birds.push(b);
    }

    // bands the flock must stay out of: the drawn pieces and the control hints
    let bands: { t: number; b: number }[] = [];
    const readBands = () => {
      const scene = box.parentElement;
      if (!scene) return;
      const lr = box.getBoundingClientRect();
      const out: { t: number; b: number }[] = [];
      scene
        .querySelectorAll('.gl-pieces img, .gl-piece-img, .gl-swipetxt, .gl-swipetxt span, .gl-hint, .gl-controls')
        .forEach((n) => {
          const q = n.getBoundingClientRect();
          if (q.width < 4 || q.height < 4) return;
          if (q.bottom < lr.top || q.top > lr.bottom) return;
          out.push({ t: q.top - lr.top - 24, b: q.bottom - lr.top + 24 });
        });
      out.sort((a, b) => a.t - b.t);
      bands = out;
    };
    readBands();

    // the group's slow drift target: a wide, lazy circuit rather than a new dart every second
    let gx = (r0.x0 + r0.x1) / 2;
    let gy = (r0.y0 + r0.y1) * 0.36;
    let gt = 0;
    let gTarget = { x: gx, y: gy };

    let live = N;
    const widestGap = () => {
      const r = room();
      let cursor = r.y0 + 10;
      let best = 0;
      for (const bd of bands) {
        best = Math.max(best, bd.t - cursor);
        cursor = Math.max(cursor, bd.b);
      }
      return Math.max(best, r.y1 - cursor);
    };
    const openY = (y: number, lo: number, hi: number) => {
      for (let i = 0; i < 8; i++) {
        const hit = bands.find((bd) => y > bd.t && y < bd.b);
        if (!hit) return y;
        y = hit.t - 18 > lo ? hit.t - 18 : hit.b + 18;
        y = clamp(y, lo, hi);
      }
      return clamp(y, lo, hi);
    };
    const pickGroupTarget = () => {
      const r = room();
      readBands();
      gTarget = { x: rand(r.x0 + 40, r.x1 - 40), y: openY(rand(r.y0 + 30, r.y1 - 40), r.y0 + 20, r.y1 - 20) };
      gt = rand(3.4, 6.2);
      // a narrow corridor carries fewer birds rather than a squeezed flock
      if (!far) live = widestGap() < 150 ? N - 2 : N;
    };
    pickGroupTarget();

    const slot = (i: number, b: Bird) => {
      const back = Math.floor((i + 1) / 2);
      const side = i % 2 === 1 ? 1 : -1;
      const dx = gx - (r0.x0 + r0.x1) / 2;
      const dy = gy - (r0.y0 + r0.y1) / 2;
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d;
      const uy = dy / d;
      const depth = 26 + back * 30;
      const width = side * (22 + back * 20);
      return {
        x: gx - ux * depth - uy * width + b.jx,
        y: gy - uy * depth + ux * width + b.jy,
      };
    };

    // ---- input: tap a bird to flush it, tap its body to catch it ---------------------------
    const onDown = (e: PointerEvent) => {
      if (far) return;
      const rect = box.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      let best: Bird | null = null;
      let bestD = 1e9;
      for (let i = 0; i < live; i++) {
        const b = birds[i];
        if (b.state === 'snatched') continue;
        const d = Math.hypot(px - b.x, py - b.y);
        if (d < 30 && d < bestD) { bestD = d; best = b; }
      }
      if (!best) return;
      e.preventDefault();
      e.stopPropagation();
      const hitBody = bestD < best.size * 0.75;
      if (hitBody) {
        best.state = 'snatched';
        best.t = 0;
        caught.current += 1;
        const el = count.current;
        if (el) {
          el.textContent = String(caught.current);
          el.style.opacity = '0.4';
          window.setTimeout(() => { if (el) el.style.opacity = '0'; }, 5000);
        }
      }
      onFlush?.();
      // the whole group reacts: a wide, slow turn away from the hand
      const r = room();
      for (const b of birds) {
        const dx = b.x - px;
        const dy = b.y - py;
        const d = Math.hypot(dx, dy) || 1;
        b.hx = dx / d;
        b.hy = dy / d;
        b.sp = hitBody ? rand(70, 90) : rand(95, 125);
        b.beatRate = rand(4.4, 5.4);
        b.beatT = 1.6;
        b.flapping = 1;
        if (b.x + b.hx * 90 < r.x0 + 30 || b.x + b.hx * 90 > r.x1 - 30) b.hx *= -0.7;
      }
    };
    const tapHost: HTMLElement = (box.parentElement as HTMLElement) ?? box;
    if (!far) tapHost.addEventListener('pointerdown', onDown, { capture: true, passive: false } as AddEventListenerOptions);

    // ---- frame loop ------------------------------------------------------------------------
    let raf = 0;
    let last = performance.now();
    // column-major model matrix: forward on local X, up on local Y, bank about the travel axis
    const basis = (rot: number, bank: number, s: number, flip = 1) => {
      const c = Math.cos(rot), si = Math.sin(rot);
      const cb = Math.cos(bank), sb = Math.sin(bank);
      return {
        X: [c, si, 0] as V3,
        Y: [-si * cb * flip, c * cb * flip, sb * flip] as V3,
        Z: [si * sb * flip, -c * sb * flip, cb * flip] as V3,
        s,
      };
    };
    const matrix = (x: number, y: number, rot: number, bank: number, s: number, flip = 1) => {
      const b = basis(rot, bank, s, flip);
      const m = new Float32Array(16);
      const px = 2 / W, py = -2 / H, pz = 1 / 260;
      m[0] = b.X[0] * b.s * px; m[1] = b.X[1] * b.s * py; m[2] = b.X[2] * b.s * pz;
      m[4] = b.Y[0] * b.s * px; m[5] = b.Y[1] * b.s * py; m[6] = b.Y[2] * b.s * pz;
      m[8] = b.Z[0] * b.s * px; m[9] = b.Z[1] * b.s * py; m[10] = b.Z[2] * b.s * pz;
      m[12] = (x / W) * 2 - 1;
      m[13] = 1 - (y / H) * 2;
      m[14] = 0;
      m[15] = 1;
      return m;
    };
    const rot3 = (rot: number, bank: number, flip = 1) => {
      const b = basis(rot, bank, 1, flip);
      return new Float32Array([
        b.X[0], b.X[1], b.X[2],
        b.Y[0], b.Y[1], b.Y[2],
        b.Z[0], b.Z[1], b.Z[2],
      ]);
    };

    const step = (dt: number) => {
      const r = room();
      gt -= dt;
      if (gt <= 0) pickGroupTarget();
      // the group's centre eases toward its target, slowly
      gx += (gTarget.x - gx) * Math.min(1, dt * 0.42);
      gy += (gTarget.y - gy) * Math.min(1, dt * 0.42);

      birds.forEach((b, i) => {
        if (i >= live) return;
        b.t += dt;
        if (b.state === 'snatched') return;

        const goal = b.state === 'land' || b.state === 'perch' ? (b.target ?? slot(i, b)) : slot(i, b);
        const dx = goal.x - b.x;
        const dy = goal.y - b.y;
        const dist = Math.hypot(dx, dy) || 1;

        // desired heading: toward the slot, but with momentum so turns are wide
        const want = { x: dx / dist, y: dy / dist };
        const turn = clamp(dt * 1.7, 0, 1);
        b.hx += (want.x - b.hx) * turn;
        b.hy += (want.y - b.hy) * turn;
        const hl = Math.hypot(b.hx, b.hy) || 1;
        b.hx /= hl; b.hy /= hl;

        // speed: slow, and slower still while the slot is far away so it drifts in
        const cruise = far ? 18 : 34;
        const target = clamp(dist * 0.5, 8, b.sp);
        b.sp += (Math.min(target, cruise * 2.2) - b.sp) * Math.min(1, dt * 0.7);
        b.x += b.hx * b.sp * dt;
        b.y += b.hy * b.sp * dt;

        // stay out of the pieces and the control hints, margin measured from the bird's own extent
        if (bands.length) {
          const m = b.size * 0.95 + 6;
          const hit = bands.find((bd) => b.y > bd.t - m && b.y < bd.b + m);
          if (hit) {
            const up = hit.t - m;
            const dn = hit.b + m;
            b.y = Math.abs(b.y - up) < Math.abs(b.y - dn) ? up : dn;
            b.y = clamp(b.y, r.y0, r.y1);
          }
        }

        // hard boundary: nothing leaves the corridor
        if (b.x < r.x0) { b.x = r.x0; b.hx = Math.abs(b.hx); }
        if (b.x > r.x1) { b.x = r.x1; b.hx = -Math.abs(b.hx); }
        if (b.y < r.y0) { b.y = r.y0; b.hy = Math.abs(b.hy); }
        if (b.y > r.y1) { b.y = r.y1; b.hy = -Math.abs(b.hy); }

        // bank into the turn, pitch with the beat
        const cross = b.hx * want.y - b.hy * want.x;
        b.bank += (clamp(-cross * 1.1, -0.5, 0.5) - b.bank) * Math.min(1, dt * 2.2);

        // wing timing: a short burst of beats, then a long glide
        b.beatT -= dt;
        if (b.beatT <= 0) {
          const gliding = b.flapping > 0.5;
          b.flapping = gliding ? 0 : 1;
          b.beatT = gliding ? rand(1.1, 2.4) : rand(0.5, 0.95);
          if (!gliding) b.beatRate = far ? rand(2.3, 2.7) : rand(2.7, 3.3);
        }
        const rate = b.flapping > 0.5 ? b.beatRate : b.beatRate * 0.22;
        b.phase += rate * TAU * dt;
        b.pitch = Math.sin(b.phase) * (b.flapping > 0.5 ? 0.13 : 0.02);
      });

      // keep real separation
      for (let a = 0; a < birds.length; a++) {
        for (let c = a + 1; c < birds.length; c++) {
          const A = birds[a], B = birds[c];
          const dx = B.x - A.x, dy = B.y - A.y;
          const d = Math.hypot(dx, dy);
          const min = 30;
          if (d < min && d > 0.01) {
            const push = (min - d) / 2;
            A.x -= (dx / d) * push; A.y -= (dy / d) * push;
            B.x += (dx / d) * push; B.y += (dy / d) * push;
          }
        }
      }
    };

    const draw = () => {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        if (i >= live) continue;
        if (b.state === 'snatched' && b.t > 0.45) continue;
        const flip = b.hx < 0 ? -1 : 1;
        const rot = flip < 0 ? Math.atan2(b.hy, b.hx) - Math.PI : Math.atan2(b.hy, b.hx);
        const amp = b.flapping > 0.5 ? 0.95 : 0.11;
        const hold = b.flapping > 0.5 ? 0 : 0.40;   // gliding holds the wings up, so they read from the side
        const flap = hold + Math.sin(b.phase) * amp;
        gl.uniformMatrix4fv(uMVP, false, matrix(b.x, b.y, rot, b.bank + b.pitch, b.size, flip));
        gl.uniformMatrix3fv(uRot, false, rot3(rot, (b.bank + b.pitch) * flip, flip));
        gl.uniform1f(uFlap, flap);
        gl.uniform1f(uFold, b.fold);
        gl.drawElements(gl.TRIANGLES, mesh.idx.length, gl.UNSIGNED_SHORT, 0);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      tapHost.removeEventListener('pointerdown', onDown, { capture: true } as AddEventListenerOptions);
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [active, far, onFlush]);

  return (
    <div ref={host} className={far ? 'gl-birds gl-birds-far' : 'gl-birds'} aria-hidden="true">
      <span ref={count} className="gl-tally" style={{ opacity: 0 }}>
        0
      </span>
    </div>
  );
}
