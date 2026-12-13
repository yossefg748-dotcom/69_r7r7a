// The footprint, drawn once and used by every print in the corridor.
//
// A real sole seen from above, pointing away from the walker: toes at -y, heel at +y, in a
// box 100 wide and 260 long. What makes a print read as a foot and not as a blob is the
// asymmetry - the arch is a deep notch on the inner side only, while the outer edge runs
// nearly straight - so the outline is generated from two separate profiles, one for each
// side. The prints alternate feet, and the whole print is mirrored for the other foot, so
// the arch is always on the inside of the stride.
//
// The toes are five pads beyond the toe line: a big toe set apart on the inner side, four
// smaller ones along the edge. The tread is a handful of grooves cut across the sole, drawn
// in a charcoal a shade lighter than the sole, so it reads at a glance and merges back into
// black at a distance.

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

const solePath = (): string => {
    const inner: string[] = [];
    const outer: string[] = [];
    for (let y = SOLE_TOP; y <= SOLE_BOTTOM; y += 2) {
        const wi = roundEnd(y, half(INNER, y));
        const wo = roundEnd(y, half(OUTER, y));
        inner.push(`${(-wi).toFixed(2)} ${y.toFixed(2)}`);
        outer.push(`${wo.toFixed(2)} ${y.toFixed(2)}`);
    }
    return `M ${inner.join(' L ')} L ${outer.reverse().join(' L ')} Z`;
};

// five toe pads beyond the toe line: the big toe inboard and set apart, four smaller ones
// along the outer edge
const toePads: string[] = [
    [-26, -102, 15.0, 15.2],
    [-7, -108, 10.4, 12.0],
    [7, -106, 9.2, 10.6],
    [19, -101, 7.8, 9.0],
    [29, -95, 6.2, 7.2],
].map(([cx, cy, rx, ry]) =>
    `M ${(cx - rx).toFixed(2)} ${cy} a ${rx} ${ry} 0 1 0 ${(rx * 2).toFixed(2)} 0 a ${rx} ${ry} 0 1 0 ${(-rx * 2).toFixed(2)} 0 Z`);

export const FOOT_SOLE = solePath();
export const FOOT_TOES = toePads.join(' ');
export const FOOT_ALL = `${FOOT_SOLE} ${FOOT_TOES}`;

// the tread: a few bold chevrons across the ball, the way a running sole is cut, and a
// heel block. Few and bold, so they read as tread at 40 px instead of becoming stripes.
export const TREAD_BARS: string[] = (() => {
    const out: string[] = [];
    for (const [y, k] of [[96, 0.66], [112, 0.58]] as [number, number][]) {
        const wi = half(INNER, y) * k, wo = half(OUTER, y) * k;
        const h = 7.0, r = 3.0;
        const x0 = -wi, x1 = wo;
        out.push(`M ${(x0 + r).toFixed(2)} ${(y - h / 2).toFixed(2)} h ${(x1 - x0 - 2 * r).toFixed(2)} a ${r} ${r} 0 0 1 ${r} ${r} v ${(h - 2 * r).toFixed(2)} a ${r} ${r} 0 0 1 ${-r} ${r} h ${(-(x1 - x0) + 2 * r).toFixed(2)} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${(-(h - 2 * r)).toFixed(2)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`);
    }
    return out;
})();

// the chevrons: three across the ball, one across the heel, all pointing away from the walker
export const TREAD_LINES: string[] = (() => {
    const out: string[] = [];
    for (const [y, k] of [[-80, 0.74], [-62, 0.78], [-44, 0.76], [74, 0.62]] as [number, number][]) {
        const wi = half(INNER, y) * k, wo = half(OUTER, y) * k;
        const lift = y < 0 ? 13 : 9;
        out.push(`M ${(-wi).toFixed(2)} ${y.toFixed(2)} Q ${((wo - wi) / 2).toFixed(2)} ${(y - lift).toFixed(2)} ${wo.toFixed(2)} ${y.toFixed(2)}`);
    }
    return out;
})();
