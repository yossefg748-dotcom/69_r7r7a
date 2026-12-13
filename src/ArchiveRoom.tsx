// NOT YET WIRED IN. The room behind the gate, built from real dimensions.
// Jo's condition (via main): the space behind the gate must read as an archive room and the opening
// must be centred before the door is shown again. Two things block it:
//   1. the camera stops 0.42 m from the door plane (MAXCAM = DOORZ - 60 - 150), so the opening fills
//      the screen and the room can only be seen as a slot. Pull the stop back to ~1.2 m
//      (MAXCAM = DOORZ - 60 - 600) and set the endwall lift to 0 so the gate stands on the floor.
//   2. with the stop at 1.2 m, this component reads correctly: far wall ~96 cm of the opening,
//      rail at 1.75 m, three silhouettes, warm light upper right, floor darkening at the near corner.
// Everything below is one pinhole construction off the door opening (1 unit = 1 cm), so changing the
// stop distance or the room depth re-derives the whole room instead of needing new constants.
// CSS: .gl-archroom { position:absolute; inset:0; width:100%; height:100%; display:block; opacity:0;
//   pointer-events:none; transition:opacity .5s ease; }
//   .gl-endwall .gl-doorvoid.open .gl-archroom { opacity:1; transition:opacity 1.6s ease .2s; }
// Render it inside .gl-doorvoid in place of <Sky />, and keep Sky for the about/archive overlays.
import { corridorGeom, DOORZ, MAXCAM } from './App';   // adjust: those live in App.tsx module scope

export function ArchiveRoom({ active = true }: { active?: boolean }) {
    const W = 92, H = 210;
    const S = corridorGeom().S;
    const dCam = Math.max(0.25, (DOORZ - 60 - MAXCAM) / S);
    const EYE = 1.55, ROOM_H = 2.70, ROOM_D = 2.20, RAIL_H = 1.75;
    const far = dCam + ROOM_D;
    const scale = (d: number) => 100 * dCam / d;
    const yEye = EYE * scale(dCam);
    const yFloor = yEye + EYE * scale(far);
    const yCeil = yEye - (ROOM_H - EYE) * scale(far);
    const yRail = yEye - (RAIL_H - EYE) * scale(far);
    const px = (m: number) => m * scale(far);
    const piece = (x: number, w: number, h: number) => {
        const a = x - w / 2, b = x + w / 2, sh = 0.28;
        return `M${a.toFixed(1)},${yRail.toFixed(1)} L${b.toFixed(1)},${yRail.toFixed(1)} L${(b + 1.6).toFixed(1)},${(yRail + h * sh).toFixed(1)} L${(b + 1.1).toFixed(1)},${(yRail + h).toFixed(1)} L${(a - 1.1).toFixed(1)},${(yRail + h).toFixed(1)} L${(a - 1.6).toFixed(1)},${(yRail + h * sh).toFixed(1)} Z`;
    };
    const g1 = piece(30, px(0.52), px(1.02)), g2 = piece(47, px(0.40), px(0.80)), g3 = piece(63, px(0.46), px(0.92));
    return (
        <svg className={`gl-archroom${active ? '' : ' idle'}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <linearGradient id="ar-ceil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={yCeil}><stop offset="0" stopColor="#e2dcd2" /><stop offset="1" stopColor="#f0ebe3" /></linearGradient>
                <linearGradient id="ar-wall" gradientUnits="userSpaceOnUse" x1="0" y1={yCeil} x2="0" y2={yFloor}><stop offset="0" stopColor="#faf8f4" /><stop offset="0.62" stopColor="#fbfaf7" /><stop offset="1" stopColor="#f0ece5" /></linearGradient>
                <linearGradient id="ar-floor" gradientUnits="userSpaceOnUse" x1="0" y1={yFloor} x2="0" y2={H}><stop offset="0" stopColor="#efeae1" /><stop offset="0.5" stopColor="#e2ddd2" /><stop offset="1" stopColor="#c9c2b4" /></linearGradient>
                <radialGradient id="ar-warm" gradientUnits="userSpaceOnUse" cx={W * 0.82} cy={yCeil + 6} r={W * 0.95}><stop offset="0" stopColor="#ffe3ae" stopOpacity="0.42" /><stop offset="0.45" stopColor="#ffe8c0" stopOpacity="0.16" /><stop offset="1" stopColor="#ffe8c0" stopOpacity="0" /></radialGradient>
                <linearGradient id="ar-jambL" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W * 0.16} y2="0"><stop offset="0" stopColor="#3b352c" stopOpacity="0.16" /><stop offset="1" stopColor="#3b352c" stopOpacity="0" /></linearGradient>
                <linearGradient id="ar-jambR" gradientUnits="userSpaceOnUse" x1={W} y1="0" x2={W * 0.84} y2="0"><stop offset="0" stopColor="#3b352c" stopOpacity="0.12" /><stop offset="1" stopColor="#3b352c" stopOpacity="0" /></linearGradient>
                <linearGradient id="ar-head" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={yCeil * 0.55}><stop offset="0" stopColor="#3b352c" stopOpacity="0.18" /><stop offset="1" stopColor="#3b352c" stopOpacity="0" /></linearGradient>
                <radialGradient id="ar-corner" gradientUnits="userSpaceOnUse" cx="0" cy={H} r={W * 0.72}><stop offset="0" stopColor="#5c564a" stopOpacity="0.34" /><stop offset="1" stopColor="#5c564a" stopOpacity="0" /></radialGradient>
                <radialGradient id="ar-corner2" gradientUnits="userSpaceOnUse" cx={W} cy={H} r={W * 0.6}><stop offset="0" stopColor="#5c564a" stopOpacity="0.26" /><stop offset="1" stopColor="#5c564a" stopOpacity="0" /></radialGradient>
                <filter id="ar-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1" /></filter>
            </defs>
            <rect x="0" y="0" width={W} height={Math.max(0, yCeil)} fill="url(#ar-ceil)" />
            <rect x="0" y={yCeil} width={W} height={Math.max(0, yFloor - yCeil)} fill="url(#ar-wall)" />
            <rect x="0" y={yFloor} width={W} height={Math.max(0, H - yFloor)} fill="url(#ar-floor)" />
            <rect x="0" y="0" width={W} height={H} fill="url(#ar-warm)" />
            <rect x="0" y="0" width={W} height={Math.max(0, yCeil * 0.55)} fill="url(#ar-head)" />
            <rect x="0" y="0" width={W * 0.16} height={H} fill="url(#ar-jambL)" />
            <rect x={W * 0.84} y="0" width={W * 0.16} height={H} fill="url(#ar-jambR)" />
            <rect x="0" y={yFloor - 0.6} width={W} height="1.2" fill="#3b352c" opacity="0.1" />
            <rect x="0" y={yFloor} width={W} height={Math.max(0, H - yFloor)} fill="url(#ar-corner)" />
            <rect x="0" y={yFloor} width={W} height={Math.max(0, H - yFloor)} fill="url(#ar-corner2)" />
            <rect x="1.5" y={yRail - 1.4} width={W - 3} height="1.5" fill="#16130f" opacity="0.36" filter="url(#ar-soft)" />
            <rect x="1.5" y={yRail - 1.1} width={W - 3} height="0.9" fill="#16130f" opacity="0.42" />
            <g filter="url(#ar-soft)" opacity="0.3">
                <path d={g1} fill="#3b352c" transform="translate(-1.6,1.4)" />
                <path d={g2} fill="#3b352c" transform="translate(-1.4,1.2)" />
                <path d={g3} fill="#3b352c" transform="translate(-1.5,1.3)" />
            </g>
            <g stroke="#16130f" strokeOpacity="0.26" strokeWidth="0.5" strokeLinejoin="round">
                <path d={g1} fill="#d6ccbc" /><path d={g2} fill="#c8bfae" /><path d={g3} fill="#dbd2c3" />
            </g>
        </svg>
    );
}
