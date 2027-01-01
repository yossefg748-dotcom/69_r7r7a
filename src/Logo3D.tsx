import { useEffect, useRef } from "react";
import { LOGO_SHAPE } from "./logo-shape";

/* The mark as a solid, not a picture being rotated.

   The outline is the same silhouette the still was cut from (src/logo-shape.ts), traced at four
   times the still's resolution, extruded to the piece's own thickness and drawn in WebGL with real
   normals. The metal is a shader - a black body reflecting a white room with a row of soft boxes -
   so nothing here decodes a frame or samples an image. The turn costs no frames, no video, and
   nothing extra from the network.

   If a device has no WebGL, the still and its CSS turn underneath stay visible and nothing breaks. */

const T = 0.052;            // thickness, as a fraction of the mark's width
const TURN_MS = 9000;       // one turn, the same nine seconds as before
const START_DEG = -24;      // starts three-quarter, so the edge reads as depth straight away
const FILL = 0.92;          // share of the canvas the mark spans at rest
const CAM_Z = 3.0;

type Loop = number[][];

function decode(): Loop[] {
  const q = LOGO_SHAPE.q;
  return LOGO_SHAPE.loops.map((flat) => {
    const out: number[][] = [];
    for (let i = 0; i < flat.length; i += 2) out.push([flat[i] / q, -flat[i + 1] / q]);
    return out;
  });
}

function inside(loops: Loop[], x: number, y: number): boolean {
  let hit = false;
  for (const loop of loops) {
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const xi = loop[i][0], yi = loop[i][1], xj = loop[j][0], yj = loop[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

const mat4 = () => new Float32Array(16);

function perspective(out: Float32Array, fovY: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovY / 2), nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / aspect; out[5] = f; out[10] = (far + near) * nf; out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function rotateY(out: Float32Array, a: number) {
  const c = Math.cos(a), s = Math.sin(a);
  out.fill(0);
  out[0] = c; out[2] = -s; out[5] = 1; out[8] = s; out[10] = c; out[15] = 1;
  return out;
}

function translateZ(out: Float32Array, z: number) {
  out.fill(0); out[0] = 1; out[5] = 1; out[10] = 1; out[15] = 1; out[14] = z;
  return out;
}

function mul(out: Float32Array, a: Float32Array, b: Float32Array) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[r * 4 + c] =
        a[c] * b[r * 4] + a[4 + c] * b[r * 4 + 1] + a[8 + c] * b[r * 4 + 2] + a[12 + c] * b[r * 4 + 3];
    }
  }
  return out;
}

const VS = `
attribute vec3 aPos;
attribute vec3 aNrm;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec3 vNrm;
varying vec3 vWPos;
varying vec3 vLoc;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWPos = wp.xyz;
  vNrm = mat3(uModel) * aNrm;
  vLoc = aPos;
  gl_Position = uMVP * vec4(aPos, 1.0);
}`;

const FS = `
precision mediump float;
uniform float uEdge;
uniform vec3 uCam;
varying vec3 vNrm;
varying vec3 vWPos;
varying vec3 vLoc;

/* The room the piece stands in, sampled along the reflected ray: a white ceiling, a row of
   bright soft boxes round the horizon, a dark floor. Black metal is mostly this - it has almost
   no colour of its own, so what moves across its face is the room turning past it. */
vec3 room(vec3 R) {
  float az = atan(R.x, R.z);
  float strip = pow(max(0.0, cos(3.0 * az + 0.55)), 10.0);
  float strip2 = pow(max(0.0, cos(2.0 * az - 1.9)), 22.0);
  float shade = pow(max(0.0, cos(1.5 * az - 0.4)), 3.0);
  vec3 horizon = vec3(0.16) + vec3(6.40) * strip + vec3(2.60) * strip2 - vec3(0.12) * shade;
  horizon = max(horizon, vec3(0.10));
  vec3 c = mix(vec3(0.05), horizon, smoothstep(-0.46, -0.03, R.y));
  return mix(c, vec3(1.14), smoothstep(0.03, 0.62, R.y));
}

void main() {
  vec3 N = normalize(vNrm);
  /* the face is not a mirror: a very shallow curvature lets the room's light travel across it
     instead of flipping the whole face from dark to bright in one step */
  if (uEdge < 0.5) N = normalize(N + vec3(-vLoc.x, -vLoc.y, 0.0) * 0.85);
  vec3 V = normalize(uCam - vWPos);
  if (dot(N, V) < 0.0) N = -N;
  float ndv = max(dot(N, V), 0.0);
  vec3 R = reflect(-V, N);
  vec3 env = room(R);

  /* black chrome: a dark body with a strong, colourless reflection and a hard fresnel at the rim */
  float f0 = mix(0.095, 0.30, uEdge);
  float fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);
  vec3 col = env * fres;

  /* one key light, for the tight glint that travels with the turn */
  vec3 L = normalize(vec3(-0.30, 0.86, 0.62));
  vec3 H = normalize(L + V);
  float sp = pow(max(dot(N, H), 0.0), mix(320.0, 90.0, uEdge));
  float broad = pow(max(dot(N, H), 0.0), mix(14.0, 7.0, uEdge));
  col += vec3(1.0) * sp * mix(1.30, 1.55, uEdge) + vec3(1.0) * broad * mix(0.07, 0.12, uEdge);

  /* the room is open on every side, so even the part turned away from the light keeps some of it:
     nothing on the piece goes to black, the way nothing in the film does */
  col += vec3(0.052) * (0.45 + 0.55 * ndv);
  /* roll the highlights off softly so the bright strip reads as light on metal, not white paint */
  col = vec3(1.0) - exp(-col * 1.30);
  col *= mix(1.0, 0.92, uEdge);
  gl_FragColor = vec4(col, 1.0);
}`;

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export default function Logo3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true, antialias: true, premultipliedAlpha: true,
      depth: true, stencil: true, powerPreference: "low-power",
    }) as WebGLRenderingContext | null;
    if (!gl) return;                       // the still underneath keeps turning on its own

    const area2 = (loop: number[][]) => {
      let a = 0;
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        a += loop[j][0] * loop[i][1] - loop[i][0] * loop[j][1];
      }
      return a / 2;
    };
    const loops = decode().sort((p, q) => Math.abs(area2(q)) - Math.abs(area2(p)));
    loops.forEach((loop, i) => {
      const wantCcw = i === 0;                       // the silhouette runs one way, its holes the other
      if ((area2(loop) > 0) !== wantCcw) loop.reverse();
    });
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const uni = (n: string) => gl.getUniformLocation(prog, n);
    const aPos = gl.getAttribLocation(prog, "aPos");
    const aNrm = gl.getAttribLocation(prog, "aNrm");
    const uMVP = uni("uMVP"), uModel = uni("uModel"), uEdge = uni("uEdge"), uCam = uni("uCam");

    /* caps: each loop as a triangle fan, stencil-inverted, so the holes fall out of the fill without
       triangulating anything. Baked at the piece's two faces. */
    const capF: number[] = [], capB: number[] = [];
    for (const loop of loops) {
      for (let i = 1; i < loop.length - 1; i++) {
        for (const z of [T / 2, -T / 2]) {
          const arr = z > 0 ? capF : capB;
          arr.push(loop[0][0], loop[0][1], z, loop[i][0], loop[i][1], z, loop[i + 1][0], loop[i + 1][1], z);
        }
      }
    }
    const buf = (data: number[]) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      return b;
    };
    const capFBuf = buf(capF), capBBuf = buf(capB);
    const quad = (z: number) => [-1, -1, z, 1, -1, z, 1, 1, z, -1, -1, z, 1, 1, z, -1, 1, z];
    const quadFBuf = buf(quad(T / 2)), quadBBuf = buf(quad(-T / 2));

    /* the cut edge: one quad per silhouette segment. Normals are smoothed along the outline, so the
       edge shades as one continuous cut instead of a row of facets. */
    const wallPos: number[] = [], wallNrm: number[] = [];
    const signedArea = (loop: number[][]) => {
      let a = 0;
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        a += loop[j][0] * loop[i][1] - loop[i][0] * loop[j][1];
      }
      return a / 2;
    };
    for (const loop of loops) {
      const n = loop.length;
      const sgn = signedArea(loop) > 0 ? 1 : -1;   // outer and holes wind opposite ways
      const segN: number[][] = [];
      for (let i = 0; i < n; i++) {
        const a = loop[i], b = loop[(i + 1) % n];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const len = Math.hypot(dx, dy) || 1;
        segN.push([(sgn * dy) / len, (-sgn * dx) / len]);
      }
      /* average each vertex normal over a few neighbours: the outline is quantised to a half pixel,
         so raw segment normals come in steps and the cut edge would shade as a row of ribs */
      const vN: number[][] = [];
      for (let i = 0; i < n; i++) {
        let nx = 0, ny = 0;
        for (let k = -3; k <= 3; k++) {
          const seg = segN[(i + k + n) % n];
          const wgt = 4 - Math.abs(k);
          nx += seg[0] * wgt; ny += seg[1] * wgt;
        }
        const len = Math.hypot(nx, ny) || 1;
        vN.push([nx / len, ny / len]);
      }
      for (let i = 0; i < n; i++) {
        const a = loop[i], b = loop[(i + 1) % n];
        const na = vN[i], nb = vN[(i + 1) % n];
        const zf = T / 2, zb = -T / 2;
        wallPos.push(
          a[0], a[1], zf, b[0], b[1], zf, b[0], b[1], zb,
          a[0], a[1], zf, b[0], b[1], zb, a[0], a[1], zb,
        );
        wallNrm.push(
          na[0], na[1], 0, nb[0], nb[1], 0, nb[0], nb[1], 0,
          na[0], na[1], 0, nb[0], nb[1], 0, na[0], na[1], 0,
        );
      }
    }
    const wallPosBuf = buf(wallPos), wallNrmBuf = buf(wallNrm);

    gl.uniform3f(uCam, 0, 0, CAM_Z);

    const proj = mat4(), view = mat4(), model = mat4(), mvp = mat4(), tmp = mat4();
    const fov = 2 * Math.atan(0.5 / (FILL * CAM_Z));

    let dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      /* draw at twice the pixels the screen will show and let the browser scale down: the
         silhouette is a curve, and at this size a hard sample of it reads as steps */
      const w = Math.max(1, Math.round(r.width * dpr * 2));
      const h = Math.max(1, Math.round(r.height * dpr * 2));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };

    function bindPos(buffer: WebGLBuffer) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    }

    function draw(now: number) {
      resize();
      const r = canvas.getBoundingClientRect();
      gl.viewport(0, 0, canvas.width, canvas.height);
      perspective(proj, fov, r.width / Math.max(1, r.height), 0.1, 40);
      translateZ(view, -CAM_Z);
      const deg = START_DEG + ((now % TURN_MS) / TURN_MS) * 360;
      rotateY(model, (deg * Math.PI) / 180);
      mul(tmp, view, model);
      mul(mvp, proj, tmp);
      gl.uniformMatrix4fv(uMVP, false, mvp);
      gl.uniformMatrix4fv(uModel, false, model);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);
      gl.uniform1f(uEdge, 0);

      for (const side of [1, -1]) {
        gl.clear(gl.STENCIL_BUFFER_BIT);
        gl.enable(gl.STENCIL_TEST);
        gl.stencilFunc(gl.ALWAYS, 0, 0xff);
        gl.stencilOpSeparate(gl.FRONT, gl.KEEP, gl.KEEP, gl.INCR_WRAP);
        gl.stencilOpSeparate(gl.BACK, gl.KEEP, gl.KEEP, gl.DECR_WRAP);
        gl.colorMask(false, false, false, false);
        gl.disable(gl.DEPTH_TEST);
        bindPos(side > 0 ? capFBuf : capBBuf);
        gl.disableVertexAttribArray(aNrm);
        gl.vertexAttrib3f(aNrm, 0, 0, side);
        gl.drawArrays(gl.TRIANGLES, 0, (side > 0 ? capF.length : capB.length) / 3);

        gl.colorMask(true, true, true, true);
        gl.enable(gl.DEPTH_TEST);
        /* the cap and the cut edge meet at the same plane, so pull the cap a hair towards the eye
           instead of letting the two fight for the same depth */
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(0, 0);
        gl.stencilFunc(gl.NOTEQUAL, 0, 0xff);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        bindPos(side > 0 ? quadFBuf : quadBBuf);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.disable(gl.STENCIL_TEST);
      }

      gl.uniform1f(uEdge, 1);
      bindPos(wallPosBuf);
      gl.bindBuffer(gl.ARRAY_BUFFER, wallNrmBuf);
      gl.enableVertexAttribArray(aNrm);
      gl.vertexAttribPointer(aNrm, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, wallPos.length / 3);
    }

    let raf = 0, alive = true, onScreen = true;
    const tick = (now: number) => {
      if (!alive) return;
      draw(now);
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && alive) raf = requestAnimationFrame(tick); };
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      onScreen && !document.hidden ? start() : stop();
    }, { threshold: 0.01 });
    io.observe(canvas);
    const onVis = () => (document.hidden || !onScreen ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    if (fallbackRef.current) fallbackRef.current.style.display = "none";

    /* nothing to decode: the metal is the shader, so it can paint on the first frame */
    draw(performance.now());
    start();

    return () => {
      alive = false; stop(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <span className="gl-logo-solid-wrap">
      <canvas ref={canvasRef} className="gl-logo-solid" aria-hidden="true" />
      <span className="gl-logo-fallback" ref={fallbackRef} aria-hidden="true">
        <i className="gl-logo-face gl-logo-face-f" />
        <i className="gl-logo-face gl-logo-face-b" />
      </span>
    </span>
  );
}
