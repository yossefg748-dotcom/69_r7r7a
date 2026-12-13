// The footprint, built in floor space and projected with the corridor's own projection.
//
// The old version drew one sole and scaled it on screen, which is why the run read as one
// stamp repeated: a mirrored copy of the same sprite, upright, at the same size. Here the
// geometry is a set of points in the floor plane - x across the hall, d away from the walker -
// and the caller's projection maps them exactly the way the floor lines are mapped. So a print
// lies flat on the floor, widens as it comes near, and turns in the plane rather than on the
// screen.
//
// Two variants, right and left, are not the same shape flipped: the left foot is a little
// wider at the heel and a little narrower at the ball, its arch bites deeper, its toes spread
// wider, and its tread sits a couple of millimetres further back. At the size these are seen,
// that is what makes the two feet read as two feet.
//
// The foot points away from the walker: toes at -y, heel at +y, in a box 100 wide and 260 long.
// What makes a print read as a foot and not a blob is the asymmetry - the arch is a deep notch
// on the inner side only, while the outer edge runs nearly straight - so the outline is
// generated from two separate width profiles, one for each side.

export type P = [number, number];

export const FOOT_W = 100;      // the box the print is drawn in
export const FOOT_L = 260;
const SOLE_TOP = -98;           // where the sole meets the toes
const SOLE_BOTTOM = 128;        // the bottom of the heel

type Prof = [number, number][];   // [y, half-width]

// the outer edge: a long gentle curve from the heel to the ball
const OUTER: Prof = [
    [128, 27], [120, 30], [106, 32], [88, 33], [70, 33], [54, 33],
    [34, 34], [14, 36], [-4, 39], [-20, 42], [-36, 45], [-52, 46],
    [-70, 47], [-84, 46], [-94, 45], [-98, 44],
];
// the inner edge: the arch cuts in hard under the ball, which is the shape the eye reads
const INNER: Prof = [
    [128, 27], [120, 30], [106, 32], [88, 32], [70, 31], [54, 28],
    [44, 24], [32, 22], [18, 25], [4, 30], [-10, 36], [-26, 42],
    [-46, 45], [-66, 46], [-84, 45], [-94, 44], [-98, 43],
];

const half = (prof: Prof, y: number): number => {
    if (y >= prof[0][0]) return prof[0][1];
    if (y <= prof[prof.length - 1][0]) return prof[prof.length - 1][1];
    for (let i = 0; i < prof.length - 1; i++) {
        const [y0, w0] = prof[i];
        const [y1, w1] = prof[i + 1];
        if (y <= y0 && y >= y1) {
            const t = (y0 - y) / (y0 - y1);
            const s = (1 - Math.cos(t * Math.PI)) / 2;      // cosine ease: no corners at the keys
            return w0 + (w1 - w0) * s;
        }
    }
    return 30;
};

// round the heel and the toe line so the sole has no flat cut ends
const roundEnd = (y: number, w: number): number => {
    if (y > 114) { const t = Math.min(1, (y - 114) / 14); return w * Math.sqrt(Math.max(0, 1 - t * t)); }
    if (y < -92) { const t = Math.min(1, (-92 - y) / 6); return w * Math.sqrt(Math.max(0, 1 - t * t)); }
    return w;
};

type Variant = { ball: number; heel: number; arch: number; toe: number; tread: number };

const RIGHT: Variant = { ball: 1.02, heel: 1.00, arch: 1.00, toe: 1.00, tread: 0 };
const LEFT: Variant = { ball: 0.975, heel: 1.045, arch: 1.10, toe: 1.12, tread: 2.5 };

// width of both edges at y, for this foot
const widths = (v: Variant, y: number): [number, number] => {
    const ball = Math.exp(-(((y + 58) / 52) ** 2));
    const heel = Math.exp(-(((y - 104) / 38) ** 2));
    const arch = Math.exp(-(((y - 22) / 42) ** 2));
    const m = 1 + (v.ball - 1) * ball + (v.heel - 1) * heel;
    return [roundEnd(y, half(INNER, y)) * m * (1 + (v.arch - 1) * arch), roundEnd(y, half(OUTER, y)) * m];
};

// five toe pads beyond the toe line: the big toe inboard and set apart, four smaller ones
// along the outer edge
const TOE_PADS: [number, number, number, number][] = [
    [-26, -102, 15.0, 15.2],
    [-7, -108, 10.4, 12.0],
    [7, -106, 9.2, 10.6],
    [19, -101, 7.8, 9.0],
    [29, -95, 6.2, 7.2],
];

// the tread: a few bold grooves across the ball and a heel block, the way a running sole is cut
const TREAD_BARS: [number, number][] = [[96, 0.66], [112, 0.58]];
// and the chevrons, pointing away from the walker
const TREAD_LINES: [number, number][] = [[-80, 0.74], [-62, 0.78], [-44, 0.76], [74, 0.62]];

export type FootGeom = { sole: P[]; toes: P[][]; bars: P[][]; lines: P[][] };

const ring = (cx: number, cy: number, rx: number, ry: number, n = 12): P[] => {
    const out: P[] = [];
    for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
};

const buildGeom = (v: Variant): FootGeom => {
    const sole: P[] = [];
    for (let y = SOLE_TOP; y <= SOLE_BOTTOM; y += 5) sole.push([-widths(v, y)[0], y]);
    for (let y = SOLE_BOTTOM; y >= SOLE_TOP; y -= 5) sole.push([widths(v, y)[1], y]);

    const toes = TOE_PADS.map(([cx, cy, rx, ry]) => ring(cx * v.toe, cy, rx * (v.toe > 1 ? 1.04 : 1), ry));

    const bars = TREAD_BARS.map(([y0, k]) => {
        const y = y0 + v.tread;
        const [wi, wo] = widths(v, y);
        const h = 3.5;
        return [[-wi * k, y - h], [wo * k, y - h], [wo * k, y + h], [-wi * k, y + h]] as P[];
    });

    const lines = TREAD_LINES.map(([y0, k]) => {
        const y = y0 + v.tread * 0.6;
        const [wi, wo] = widths(v, y);
        const x0 = -wi * k, x1 = wo * k;
        const cx = (x0 + x1) / 2, cy = y - (y < 0 ? 13 : 9);
        const pts: P[] = [];
        for (let i = 0; i <= 8; i++) {
            const t = i / 8;
            const mt = 1 - t;
            pts.push([mt * mt * x0 + 2 * mt * t * cx + t * t * x1, mt * mt * y + 2 * mt * t * cy + t * t * y]);
        }
        return pts;
    });

    return { sole, toes, bars, lines };
};

export const FOOT_RIGHT: FootGeom = buildGeom(RIGHT);
export const FOOT_LEFT: FootGeom = buildGeom(LEFT);

export type Proj = (x: number, d: number) => P;

export type FootPlace = {
    proj: Proj;
    x: number;          // across the hall, world px
    d: number;          // how far ahead of the walker, world px
    len: number;        // foot length, world px
    wid: number;        // foot width, world px
    turn: number;       // radians, turned in the floor plane
    side: number;       // +1 right foot, -1 left foot
};

const fmt = (n: number) => (Math.round(n * 10) / 10).toString();

// Places one foot on the floor and projects it. Every point goes through the caller's
// projection, so the print shares the floor's perspective exactly.
export const footPath = (g: FootGeom, o: FootPlace) => {
    const sx = o.wid / FOOT_W, sz = o.len / FOOT_L;
    const ca = Math.cos(o.turn), sa = Math.sin(o.turn);
    const put = (p: P): P => {
        const a = p[0] * sx * o.side;
        const b = -p[1] * sz;               // local +y is the heel, and the heel is nearer the walker
        return o.proj(o.x + a * ca - b * sa, o.d + a * sa + b * ca);
    };
    const poly = (pts: P[], close: boolean) =>
        'M ' + pts.map(put).map((q) => `${fmt(q[0])} ${fmt(q[1])}`).join(' L ') + (close ? ' Z' : '');

    return {
        sole: poly(g.sole, true) + ' ' + g.toes.map((t) => poly(t, true)).join(' '),
        bars: g.bars.map((b) => poly(b, true)).join(' '),
        lines: g.lines.map((l) => poly(l, false)).join(' '),
    };
};
