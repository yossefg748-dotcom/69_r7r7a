import { useEffect, useRef, useState } from 'react';
import { useFileContext, useLocalState, useWakeAgent } from '@instinct/files';
import prevPhoto from './photos/q-n21.webp';

/* ------------------------------------------------------------------
   The look: type, per-element fonts, placement, product card, layout,
   colours. Everything is applied to the real shop through CSS variables
   and root classes, so the sheet changes the site, not a copy of it.
   ------------------------------------------------------------------ */

export type Look = {
    font: string; scale: number; ls: number; lh: number;
    fName: string; fSub: string; fPrice: string; fDesc: string; fNav: string; fRoom: string; fHero: string;
    hero: 'center' | 'top' | 'bottom' | 'left';
    pv: 'side' | 'under' | 'first' | 'center';
    photo: 'clean' | 'frame' | 'card' | 'shadow';
    price: 'big' | 'serif' | 'small' | 'chip';
    border: 'bold' | 'hair' | 'none';
    cardbg: 'wall' | 'white' | 'own';
    cols: '2' | '3' | '4' | '5';
    gap: 'tight' | 'normal' | 'wide';
    wallGap: 'close' | 'normal' | 'wide';
    wall: string; ink: string; accent: string; card: string;
    // Jo, 22 Dec: «و توزيع مساحات و خانات براحتي» - the space and the boxes are his to set.
    pad: number;      // the space inside the product card, in px
    tgap: number;     // the space between the text slots, in px
    boxW: number;     // how wide the photo sits in its box, in percent
    // Jo, 31 Dec: «عايز اختار اسرع او ابطئ الخطوات» - the interval between the footfalls, his to set.
    // 1 is the walk as it is now, above 1 is quicker, below 1 is slower. The sound itself never changes.
    pace: number;
    // Jo, 31 Dec: «عايز اختار من اصوات خطوات كتير» - which recording the walk is made of. Every one of
    // them is a real heel recorded on a real floor, cut into single footfalls; nothing here is made up.
    sound: string;
};

export const LOOK_DEFAULT: Look = {
    font: 'default', scale: 1, ls: 0, lh: 1,
    fName: 'inherit', fSub: 'inherit', fPrice: 'inherit', fDesc: 'inherit', fNav: 'inherit', fRoom: 'inherit', fHero: 'inherit',
    hero: 'center', pv: 'side', photo: 'clean', price: 'big', border: 'bold', cardbg: 'wall',
    cols: '4', gap: 'normal', wallGap: 'normal',
    wall: '#ffffff', ink: '#16130f', accent: '#16130f', card: '#ffffff',
    pad: 20, tgap: 0, boxW: 88, pace: 1, sound: 'stone',
};

const AR_S = "'Geeza Pro', 'Noto Naskh Arabic', sans-serif";
const AR_R = "'Geeza Pro', 'Noto Naskh Arabic', serif";

type FontDef = { id: string; name: string; stack: string; group: string; pair?: string };

export const FONTS: FontDef[] = [
    { id: 'default', name: 'خط الموقع الحالي', stack: '', group: 'الحالي' },

    { id: 'cairo', name: 'Cairo', stack: `'LK Cairo', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'tajawal', name: 'Tajawal', stack: `'LK Tajawal', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'almarai', name: 'Almarai', stack: `'LK Almarai', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'plex', name: 'IBM Plex Sans Arabic', stack: `'LK IBM Plex Sans Arabic', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'readex', name: 'Readex Pro', stack: `'LK Readex Pro', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'alexandria', name: 'Alexandria', stack: `'LK Alexandria', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'rubik', name: 'Rubik', stack: `'LK Rubik', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'changa', name: 'Changa', stack: `'LK Changa', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'mada', name: 'Mada', stack: `'LK Mada', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'kufam', name: 'Kufam', stack: `'LK Kufam', ${AR_S}`, group: 'عربي · سانس' },
    { id: 'lemonada', name: 'Lemonada', stack: `'LK Lemonada', ${AR_S}`, group: 'عربي · سانس' },

    { id: 'naskh', name: 'Noto Naskh Arabic', stack: `'LK Noto Naskh Arabic', ${AR_R}`, group: 'عربي · نسخ' },
    { id: 'amiri', name: 'Amiri', stack: `'LK Amiri', ${AR_R}`, group: 'عربي · نسخ' },
    { id: 'markazi', name: 'Markazi Text', stack: `'LK Markazi Text', ${AR_R}`, group: 'عربي · نسخ' },
    { id: 'scheherazade', name: 'Scheherazade New', stack: `'LK Scheherazade New', ${AR_R}`, group: 'عربي · نسخ' },
    { id: 'lateef', name: 'Lateef', stack: `'LK Lateef', ${AR_R}`, group: 'عربي · نسخ' },
    { id: 'messiri', name: 'El Messiri', stack: `'LK El Messiri', ${AR_R}`, group: 'عربي · نسخ' },

    { id: 'kufi', name: 'Noto Kufi Arabic', stack: `'LK Noto Kufi Arabic', ${AR_S}`, group: 'عربي · كوفي وديكور' },
    { id: 'reem', name: 'Reem Kufi', stack: `'LK Reem Kufi', ${AR_S}`, group: 'عربي · كوفي وديكور' },
    { id: 'rakkas', name: 'Rakkas', stack: `'LK Rakkas', ${AR_R}`, group: 'عربي · كوفي وديكور' },
    { id: 'jomhuria', name: 'Jomhuria', stack: `'LK Jomhuria', ${AR_R}`, group: 'عربي · كوفي وديكور' },
    { id: 'marhey', name: 'Marhey', stack: `'LK Marhey', ${AR_S}`, group: 'عربي · كوفي وديكور' },
    { id: 'baloo', name: 'Baloo Bhaijaan 2', stack: `'LK Baloo Bhaijaan 2', ${AR_S}`, group: 'عربي · كوفي وديكور' },
    { id: 'ruqaa', name: 'Aref Ruqaa', stack: `'Aref Ruqaa', ${AR_R}`, group: 'عربي · كوفي وديكور' },

    { id: 'playfair', name: 'Playfair Display', pair: 'مع Amiri للعربي', stack: "'LK Playfair Display', 'LK Amiri', Georgia, serif", group: 'لاتيني' },
    { id: 'cormorant', name: 'Cormorant Garamond', pair: 'مع Amiri للعربي', stack: "'LK Cormorant Garamond', 'LK Amiri', Georgia, serif", group: 'لاتيني' },
    { id: 'dmserif', name: 'DM Serif Display', pair: 'مع Amiri للعربي', stack: "'LK DM Serif Display', 'LK Amiri', Georgia, serif", group: 'لاتيني' },
    { id: 'inter', name: 'Inter', pair: 'مع IBM Plex للعربي', stack: "'LK Inter', 'LK IBM Plex Sans Arabic', system-ui, sans-serif", group: 'لاتيني' },
    { id: 'space', name: 'Space Grotesk', pair: 'مع Readex للعربي', stack: "'LK Space Grotesk', 'LK Readex Pro', system-ui, sans-serif", group: 'لاتيني' },
    { id: 'bebas', name: 'Bebas Neue', pair: 'مع Noto Kufi للعربي', stack: "'LK Bebas Neue', 'LK Noto Kufi Arabic', Impact, sans-serif", group: 'لاتيني' },
];

const stackOf = (id: string): string | null => { const f = FONTS.find((x) => x.id === id); return f && f.stack ? f.stack : null; };

export const WALLS = [
    { id: '#ffffff', name: 'أبيض' },
    { id: '#fbf8f1', name: 'عاجي' },
    { id: '#f6efe1', name: 'رملي' },
    { id: '#f1ece4', name: 'حجري' },
    { id: '#eef1f3', name: 'رمادي' },
    { id: '#eaf0f7', name: 'أزرق' },
];

export const INKS = ['#16130f', '#000000', '#3a2f27', '#6b6259', '#7a5810', '#8a1f1f', '#1f3a5f', '#2f4f3f'];
export const CARDS = ['#ffffff', '#faf7f1', '#f2ece2', '#eef1f3', '#16130f'];

export const SITE_URL = 'https://files.instinct.com/36yrmme7dwa2-69-r7r7a-the-gallery-shop';

export const SETTINGS_MODE = (() => { try { return /settings(=|%3D)1/i.test(window.location.href); } catch { return false; } })();

const rgb = (hex: string) => { const s = hex.replace('#', ''); const n = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)]; };
const mix = (a: string, b: string, t: number) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const hex = (v: string, dflt: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : dflt);

export const lookVars = (l: Look): Record<string, string> => {
    const text = stackOf(l.font);
    const per = (id: string) => (id && id !== 'inherit' ? stackOf(id) || 'inherit' : 'inherit');
    const wall = hex(l.wall, '#ffffff');
    const ink = hex(l.ink, '#16130f');
    const accent = hex(l.accent, '#16130f');
    const card = hex(l.card, '#ffffff');
    const ink2 = mix(ink, wall, 0.45);
    const out: Record<string, string> = {
        '--lk-font': text || 'inherit',
        '--lk-font-name': per(l.fName),
        '--lk-font-sub': per(l.fSub),
        '--lk-font-price': per(l.fPrice),
        '--lk-font-desc': per(l.fDesc),
        '--lk-font-nav': per(l.fNav),
        '--lk-font-room': per(l.fRoom),
        '--lk-font-hero': per(l.fHero),
        '--lk-scale': String(l.scale),
        '--lk-ls': `${l.ls}em`,
        '--lk-lh': String(l.lh),
        '--lk-w1': wall,
        '--lk-w2': mix(wall, '#000000', 0.035),
        '--lk-w3': mix(wall, '#000000', 0.07),
        '--lk-ink': ink,
        '--lk-ink2': ink2,
        '--lk-accent': accent,
        '--lk-card': card,
        '--lk-pad': `${Math.round(l.pad)}px`,
        '--lk-tgap': `${Math.round(l.tgap)}px`,
        '--lk-boxw': `${Math.round(l.boxW)}%`,
    };
    // only touch the kit's own ink tokens once he actually picks a colour, so the default look is untouched
    if (ink.toLowerCase() !== '#16130f') { out['--ds-ink'] = ink; out['--ds-ink-2'] = ink2; }
    return out;
};

export const appClasses = (l: Look): string =>
    'gl-app'
    + (l.font !== 'default' ? ' lk-text-on' : '')
    + (hex(l.ink, '#16130f').toLowerCase() !== '#16130f' ? ' lk-ink-on' : '')
    + ` lk-hero-${l.hero} lk-pv-${l.pv} lk-photo-${l.photo} lk-price-${l.price} lk-border-${l.border} lk-cardbg-${l.cardbg} lk-cols-${l.cols} lk-gap-${l.gap}`;

export const encodeLook = (l: Look) => btoa(unescape(encodeURIComponent(JSON.stringify(l)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// the viewer hands our query to the frame as a hash (#/?settings=1&look=...), so read both places
const lookParam = (): string | null => {
    try {
        const h = window.location.href;
        const decoded = decodeURIComponent(h.slice(h.indexOf('#') + 1));
        const m = /[?&]look=([A-Za-z0-9_-]+)/.exec(decoded) || /[?&]look=([A-Za-z0-9_-]+)/.exec(h);
        return m ? m[1] : null;
    } catch { return null; }
};

const urlLook = (): Look | null => {
    try {
        const raw = lookParam();
        if (!raw) return null;
        let s = raw.replace(/-/g, '+').replace(/_/g, '/');
        while (s.length % 4) s += '=';
        const j = JSON.parse(decodeURIComponent(escape(atob(s))));
        if (!j || typeof j !== 'object') return null;
        return { ...LOOK_DEFAULT, ...j };
    } catch { return null; }
};

// A saved file is data from outside the build, so it is read through the same gates the panel
// offers: known keys only, the values the panel can actually produce, and nothing else. A typo in
// the file, or a hand-edited one, can change the look but can never break the page.
const ENUMS: Partial<Record<keyof Look, string[]>> = {
    hero: ['center', 'top', 'bottom', 'left'],
    pv: ['side', 'under', 'first', 'center'],
    photo: ['clean', 'frame', 'card', 'shadow'],
    price: ['big', 'serif', 'small', 'chip'],
    border: ['bold', 'hair', 'none'],
    cardbg: ['wall', 'white', 'own'],
    cols: ['2', '3', '4', '5'],
    gap: ['tight', 'normal', 'wide'],
    wallGap: ['close', 'normal', 'wide'],
    sound: ['stone', 'parquet', 'concrete', 'wood'],
};

export const sanitizeLook = (raw: unknown): Look => {
    const out: Look = { ...LOOK_DEFAULT };
    if (!raw || typeof raw !== 'object') return out;
    const j = raw as Record<string, unknown>;
    const ids = new Set(FONTS.map((f) => f.id));
    (Object.keys(LOOK_DEFAULT) as (keyof Look)[]).forEach((k) => {
        const v = j[k as string];
        if (v === undefined || v === null) return;
        const list = ENUMS[k];
        if (list) { if (typeof v === 'string' && list.includes(v)) (out as Record<string, unknown>)[k as string] = v; return; }
        if (k === 'scale') { if (typeof v === 'number' && v >= 0.85 && v <= 1.2) out.scale = v; return; }
        if (k === 'ls') { if (typeof v === 'number' && v >= -0.02 && v <= 0.12) out.ls = v; return; }
        if (k === 'lh') { if (typeof v === 'number' && v >= 0.85 && v <= 1.35) out.lh = v; return; }
        if (k === 'pad') { if (typeof v === 'number' && v >= 0 && v <= 48) out.pad = Math.round(v); return; }
        if (k === 'tgap') { if (typeof v === 'number' && v >= 0 && v <= 40) out.tgap = Math.round(v); return; }
        if (k === 'boxW') { if (typeof v === 'number' && v >= 40 && v <= 100) out.boxW = Math.round(v); return; }
        if (k === 'pace') { if (typeof v === 'number' && v >= 0.35 && v <= 2.5) out.pace = Math.round(v * 100) / 100; return; }
        if (k === 'font') { if (typeof v === 'string' && ids.has(v)) out.font = v; return; }
        if (k === 'wall' || k === 'ink' || k === 'accent' || k === 'card') { if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) (out as Record<string, unknown>)[k as string] = v; return; }
        if (typeof v === 'string' && (v === 'inherit' || ids.has(v))) (out as Record<string, unknown>)[k as string] = v;
    });
    return out;
};

// What the site last published, read from the prefetch index.html starts during parse.
const liveLook = (): Look | null => {
    try {
        const j = (window as unknown as { __lkSettings?: unknown }).__lkSettings;
        if (!j || typeof j !== 'object') return null;
        const box = j as { look?: unknown };
        return sanitizeLook(box.look !== undefined ? box.look : j);
    } catch { return null; }
};
export const liveSavedAt = (): string => {
    try {
        const j = (window as unknown as { __lkSettings?: { savedAt?: unknown } }).__lkSettings;
        return j && typeof j.savedAt === 'string' ? j.savedAt : '';
    } catch { return ''; }
};

export function useLookState(): [Look, (l: Look) => void] {
    const [stored, setStored, saved] = useLocalState('gallery-look.v2', LOOK_DEFAULT as unknown as Look);
    const [live, setLive] = useState<Look | null>(null);
    const fromUrl = useRef<Look | null>(urlLook());
    // the published look, adopted the moment the page's own prefetch lands. On a warm page it is
    // already in hand before this mounts, so nothing is drawn twice.
    const [published, setPublished] = useState<Look | null>(() => liveLook());
    useEffect(() => {
        const w = window as unknown as { __lkSettled?: boolean; __lkSettingsP?: Promise<unknown> | null };
        if (w.__lkSettled) { setPublished(liveLook()); return; }
        let on = true;
        if (w.__lkSettingsP && typeof w.__lkSettingsP.then === 'function') {
            w.__lkSettingsP.then(() => { if (on) setPublished(liveLook()); }).catch(() => { /* defaults stand */ });
        }
        return () => { on = false; };
    }, []);
    // A draft only outranks the published look while he is in the settings panel on this browser:
    // a visitor always sees exactly what was published last.
    const draft = SETTINGS_MODE && saved && saved.ready ? sanitizeLook(stored as unknown) : null;
    const base: Look = fromUrl.current || draft || published || LOOK_DEFAULT;
    const set = (next: Look) => { setLive(next); if (saved && saved.ready) { try { setStored(next as unknown as Look); } catch { /* stays in memory */ } } };
    return [live || base, set];
}

/* ------------------------------------------------------------------ sheet */

type Opt = { v: string; t: string };
const Seg = ({ label, value, opts, on }: { label: string; value: string; opts: Opt[]; on: (v: string) => void }) => (
    <div className="lk-sec">
        <span className="lk-lab">{label}</span>
        <div className="lk-seg">
            {opts.map((o) => (
                <button type="button" key={o.v} className={value === o.v ? 'on' : ''} onClick={() => on(o.v)}>{o.t}</button>
            ))}
        </div>
    </div>
);

const HERO: Opt[] = [{ v: 'center', t: 'في النص' }, { v: 'top', t: 'فوق' }, { v: 'bottom', t: 'تحت' }, { v: 'left', t: 'على الشمال' }];
const PV: Opt[] = [{ v: 'side', t: 'جنب الصورة' }, { v: 'under', t: 'تحت الصورة' }, { v: 'first', t: 'فوق الصورة' }, { v: 'center', t: 'تحت في النص' }];
const PHOTO: Opt[] = [{ v: 'clean', t: 'زي ما هو' }, { v: 'frame', t: 'برواز' }, { v: 'card', t: 'كارت' }, { v: 'shadow', t: 'ظل' }];
const PRICE: Opt[] = [{ v: 'big', t: 'كبير' }, { v: 'serif', t: 'سيريف' }, { v: 'small', t: 'صغير' }, { v: 'chip', t: 'شيب' }];
const BORDER: Opt[] = [{ v: 'bold', t: 'تقيل' }, { v: 'hair', t: 'رفيع' }, { v: 'none', t: 'من غير' }];
const CARDBG: Opt[] = [{ v: 'wall', t: 'لون الحيطة' }, { v: 'white', t: 'أبيض' }, { v: 'own', t: 'لون الكارت' }];
const COLS: Opt[] = [{ v: '2', t: '٢' }, { v: '3', t: '٣' }, { v: '4', t: '٤' }, { v: '5', t: '٥' }];
const GAP: Opt[] = [{ v: 'tight', t: 'قريب' }, { v: 'normal', t: 'عادي' }, { v: 'wide', t: 'واسع' }];

const TABS: Opt[] = [
    { v: 'type', t: 'الخط' },
    { v: 'each', t: 'كل عنصر' },
    { v: 'text', t: 'المكان' },
    { v: 'card', t: 'الكارت' },
    { v: 'layout', t: 'التوزيع' },
    { v: 'color', t: 'الألوان' },
];

const ELEMENTS: { k: keyof Look; label: string; sample: string; cls: string }[] = [
    { k: 'fName', label: 'اسم القطعة', sample: 'Egyptian Car Banner Bag', cls: 'lk-prev-name' },
    { k: 'fSub', label: 'الاسم العربي', sample: 'شنطة بنر العربية المصرية', cls: 'lk-prev-sub' },
    { k: 'fPrice', label: 'السعر', sample: 'EGP 1,200', cls: 'lk-prev-price' },
    { k: 'fDesc', label: 'سطر الوصف', sample: 'Upcycled car banner · handmade', cls: 'lk-prev-desc' },
    { k: 'fNav', label: 'الشريط (All / about us)', sample: 'All · about us · Back', cls: 'lk-prev-order' },
    { k: 'fRoom', label: 'أسماء القاعات', sample: 'Bags · الشنط', cls: 'lk-prev-no' },
    { k: 'fHero', label: 'كلام أول صفحة', sample: 'shop now', cls: 'lk-prev-order' },
];

export function LookPanel({ look, set, onClose }: { look: Look; set: (l: Look) => void; onClose: () => void }) {
    const [tab, setTab] = useState('type');
    const [note, setNote] = useState('');
    const [code, setCode] = useState('');
    const { isOwnerUser } = useFileContext();
    const wake = useWakeAgent();
    const patch = (p: Partial<Look>) => set({ ...look, ...p });

    const copy = async (text: string, ok: string) => {
        setCode('');
        try { await navigator.clipboard.writeText(text); setNote(ok); }
        catch { setCode(text); setNote('انسخ الكود اللي تحت وابعته.'); }
    };
    const sendDefault = () => { if (wake.canRetry) wake.retry(); else void wake.wakeAgent({ content: { type: 'gallery.look', look } }); };
    const sent = wake.status === 'accepted';
    const stackFor = (id: string) => (id && id !== 'inherit' ? stackOf(id) || undefined : undefined);

    let group = '';
    return (
        <div className="lk-ui" dir="rtl" lang="ar">
            <div className="lk-bar">
                <div className="lk-bar-t">
                    <b>إعدادات الموقع</b>
                    <span>بتتغير على الموقع نفسه — اقفل الإعدادات واتفرج، وارجع من ⚙</span>
                </div>
                <button type="button" className="lk-x" onClick={onClose} aria-label="اقفل الإعدادات">✕</button>
            </div>

            {/* Jo: the photos and the words of the pieces are edited on their own page, and he
                should not have to remember a URL to get there: one row at the top of the settings
                opens the editor straight at the pieces. */}
            <button type="button" className="lk-edrow" onClick={() => {
                try { const u = new URL(window.location.href); u.searchParams.delete('settings'); u.searchParams.set('edit', '1'); u.searchParams.set('sec', 'pieces'); window.location.href = u.toString(); }
                catch { window.location.href = '?edit=1&sec=pieces'; }
            }}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8.5h3l1.4-2h7.2L17 8.5h3v9.5H4z" /><circle cx="12" cy="13" r="3.1" /></svg>
                <span>صور القطع · Product photos</span>
            </button>

            <div className={'lk-prev lk-pv-' + look.pv}>
                <div className="lk-prev-photo"><img src={prevPhoto} alt="" /></div>
                <div className="lk-prev-text">
                    <div className="lk-prev-no">01 · 1/1 ♻️</div>
                    <div className="lk-prev-name">Egyptian Car Banner Bag</div>
                    <div className="lk-prev-sub">شنطة بنر العربية المصرية</div>
                    <div className="lk-prev-buy">
                        <span className="lk-prev-price">EGP 1,200</span>
                        <span className="lk-prev-order">Order now ↗</span>
                    </div>
                    <div className="lk-prev-desc">Upcycled car banner · handmade</div>
                </div>
            </div>

            <div className="lk-tabs">
                {TABS.map((t) => (
                    <button type="button" key={t.v} className={'lk-tab' + (tab === t.v ? ' on' : '')} onClick={() => setTab(t.v)}>{t.t}</button>
                ))}
            </div>

            <div className="lk-scroll">
                {tab === 'type' && (<>
                    <div className="lk-sec">
                        <span className="lk-lab">خط الموقع كله · Font</span>
                        <div className="lk-fonts">
                            {FONTS.map((f) => {
                                const head = f.group !== group ? ((group = f.group), f.group) : null;
                                return (
                                    <div key={f.id}>
                                        {head && <div className="lk-grp">{head}</div>}
                                        <button type="button" className={'lk-font' + (look.font === f.id ? ' on' : '')} style={{ fontFamily: f.stack || undefined }} onClick={() => patch({ font: f.id })}>
                                            <span className="lk-font-n">{f.name}</span>
                                            {f.pair && <em className="lk-font-p">{f.pair}</em>}
                                            <span className="lk-font-s">رحرحة ٦٩ · شنطة</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="lk-sec">
                        <label className="lk-lab" htmlFor="lk-scale">حجم الخط · Size <i>{Math.round(look.scale * 100)}%</i></label>
                        <input id="lk-scale" type="range" min={0.85} max={1.2} step={0.01} value={look.scale} onChange={(e) => patch({ scale: +e.target.value })} />
                    </div>
                    <div className="lk-sec">
                        <label className="lk-lab" htmlFor="lk-ls">المسافات بين الحروف · Letter spacing <i>{look.ls.toFixed(3)}em</i></label>
                        <input id="lk-ls" type="range" min={-0.02} max={0.12} step={0.005} value={look.ls} onChange={(e) => patch({ ls: +e.target.value })} />
                    </div>
                    <div className="lk-sec">
                        <label className="lk-lab" htmlFor="lk-lh">تباعد السطور · Line height <i>×{look.lh.toFixed(2)}</i></label>
                        <input id="lk-lh" type="range" min={0.85} max={1.35} step={0.01} value={look.lh} onChange={(e) => patch({ lh: +e.target.value })} />
                    </div>
                </>)}

                {tab === 'each' && (<>
                    <p className="lk-tip">كل خانة تاخد خط لوحدها. سيبها على «زي الموقع» وهيورث خط الموقع كله.</p>
                    {ELEMENTS.map((el) => (
                        <div className="lk-el" key={el.k}>
                            <span className="lk-el-name">{el.label}</span>
                            <span className={'lk-el-sample ' + el.cls} style={{ fontFamily: stackFor(String(look[el.k])) }}>{el.sample}</span>
                            <select className="lk-select" value={String(look[el.k])} onChange={(e) => patch({ [el.k]: e.target.value } as Partial<Look>)}>
                                <option value="inherit">زي الموقع</option>
                                {FONTS.filter((f) => f.id !== 'default').map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                            </select>
                        </div>
                    ))}
                </>)}

                {tab === 'text' && (<>
                    <Seg label="كلام أول صفحة · Hero" value={look.hero} opts={HERO} on={(v) => patch({ hero: v as Look['hero'] })} />
                    <Seg label="مكان الكلام في صفحة القطعة · Product text" value={look.pv} opts={PV} on={(v) => patch({ pv: v as Look['pv'] })} />
                    <p className="lk-tip">الاسم والسعر والوصف بيتحركوا مع بعض، والترتيب اللي في الصفحة هو اللي بيتغير.</p>
                </>)}

                {tab === 'card' && (<>
                    <Seg label="الصورة · Photo" value={look.photo} opts={PHOTO} on={(v) => patch({ photo: v as Look['photo'] })} />
                    <Seg label="السعر والليبل · Price" value={look.price} opts={PRICE} on={(v) => patch({ price: v as Look['price'] })} />
                    <Seg label="البرواز · Border" value={look.border} opts={BORDER} on={(v) => patch({ border: v as Look['border'] })} />
                    <Seg label="خلفية الكارت · Card background" value={look.cardbg} opts={CARDBG} on={(v) => patch({ cardbg: v as Look['cardbg'] })} />
                </>)}

                {tab === 'layout' && (<>
                    <Seg label="عدد الأعمدة في All · Columns" value={look.cols} opts={COLS} on={(v) => patch({ cols: v as Look['cols'] })} />
                    <Seg label="المسافة في All · Grid gap" value={look.gap} opts={GAP} on={(v) => patch({ gap: v as Look['gap'] })} />
                    <Seg label="المسافة في الممر · Corridor spacing" value={look.wallGap} opts={GAP} on={(v) => patch({ wallGap: v as Look['wallGap'] })} />
                    <p className="lk-tip">الممر بيرجع لأوله لما تغيّر المسافة، عشان تشوف التوزيع من برّه.</p>
                </>)}

                {tab === 'color' && (<>
                    <div className="lk-sec">
                        <span className="lk-lab">لون الكتابة · Text</span>
                        <div className="lk-sw-row">
                            {INKS.map((c) => <button type="button" key={c} className={'lk-sw' + (look.ink.toLowerCase() === c ? ' on' : '')} style={{ background: c }} onClick={() => patch({ ink: c })} aria-label={c} />)}
                            <input className="lk-color" type="color" value={look.ink} onChange={(e) => patch({ ink: e.target.value })} aria-label="لون الكتابة" />
                        </div>
                    </div>
                    <div className="lk-sec">
                        <span className="lk-lab">لون السعر · Price colour</span>
                        <div className="lk-sw-row">
                            {INKS.map((c) => <button type="button" key={c} className={'lk-sw' + (look.accent.toLowerCase() === c ? ' on' : '')} style={{ background: c }} onClick={() => patch({ accent: c })} aria-label={c} />)}
                            <input className="lk-color" type="color" value={look.accent} onChange={(e) => patch({ accent: e.target.value })} aria-label="لون السعر" />
                        </div>
                    </div>
                    <div className="lk-sec">
                        <span className="lk-lab">خلفية الكارت · Card colour</span>
                        <div className="lk-sw-row">
                            {CARDS.map((c) => <button type="button" key={c} className={'lk-sw' + (look.card.toLowerCase() === c ? ' on' : '')} style={{ background: c }} onClick={() => patch({ card: c, cardbg: 'own' })} aria-label={c} />)}
                            <input className="lk-color" type="color" value={look.card} onChange={(e) => patch({ card: e.target.value, cardbg: 'own' })} aria-label="خلفية الكارت" />
                        </div>
                    </div>
                    <div className="lk-sec">
                        <span className="lk-lab">لون الحيطة · Walls</span>
                        <div className="lk-walls">
                            {WALLS.map((w) => (
                                <button key={w.id} type="button" className={'lk-wall' + (look.wall.toLowerCase() === w.id ? ' on' : '')} style={{ background: w.id }} onClick={() => patch({ wall: w.id })} aria-label={w.name}>
                                    <span>{w.name}</span>
                                </button>
                            ))}
                        </div>
                        <div className="lk-sw-row lk-sw-end">
                            <input className="lk-color" type="color" value={look.wall} onChange={(e) => patch({ wall: e.target.value })} aria-label="لون الحيطة" />
                            <span className="lk-hintx">أي لون تختاره</span>
                        </div>
                    </div>
                </>)}

                <div className="lk-sec lk-last">
                    <p className="lk-tip">التغيير بيظهر عندك على طول وعلى كل صفحات الموقع. عشان يوصل لكل الزوار، استخدم «حفظ ونشر» فوق. ولينك الإعدادات لسه شغال لو عايز تشوف شكل معين على جهاز تاني.</p>
                    <div className="lk-acts">
                        {isOwnerUser && (
                            <button type="button" className="lk-btn lk-primary" disabled={wake.busy || sent} onClick={sendDefault}>
                                {sent ? 'اتبعتت لإنستنكت ✓' : wake.busy ? 'بيتبعت…' : 'خلّيها شكل الموقع للزوار'}
                            </button>
                        )}
                        <button type="button" className="lk-btn" onClick={() => copy(`${SITE_URL}?settings=1&look=${encodeLook(look)}`, 'اتنسخ لينك الإعدادات.')}>انسخ لينك الإعدادات</button>
                        <button type="button" className="lk-btn" onClick={() => copy(JSON.stringify(look), 'اتنسخ الكود.')}>انسخ الكود</button>
                        <button type="button" className="lk-btn" onClick={() => { set(LOOK_DEFAULT); setNote('رجعنا لشكل الموقع الأصلي.'); }}>رجّع زي الأول</button>
                    </div>
                    {(note || (wake.message && wake.status !== 'idle')) && <p className="lk-note">{note || wake.message}</p>}
                    {code && <textarea className="lk-code" readOnly value={code} onFocus={(e) => e.currentTarget.select()} />}
                </div>
            </div>
        </div>
    );
}
