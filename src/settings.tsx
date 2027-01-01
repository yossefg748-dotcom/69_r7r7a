import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LOOK_DEFAULT, FONTS, WALLS, INKS, CARDS, sanitizeLook, type Look } from './Look';
import { settingsText, shareSettings } from './look-publish';
import prevPhoto from './photos/p-banner.webp';
import { pieceCards } from './pieces';
import './fonts/look.css';
import './settings.css';

/* Jo, 22 Dec: «عايز صفحه الاعدادات مستقله» / «وفيها كل التفاصيل متقسمه» / «و واضحه».
   So: its own page, one column, six sections that match the way he thinks about the shop, every
   control with its effect on screen next to it, and one save that publishes for every visitor. */

const KEY = 'gallery-settings-draft.v1';

type Draft = { look: Look };
type Shot = { file: File; url: string; w: number; h: number; data?: string };
const loadDraft = (): Look | null => {
    try { const raw = window.localStorage.getItem(KEY); if (!raw) return null; return sanitizeLook(JSON.parse(raw)); } catch { return null; }
};
const saveDraft = (look: Look) => { try { window.localStorage.setItem(KEY, JSON.stringify(look)); } catch { /* private mode */ } };

const fontStack = (id: string) => (FONTS.find((f) => f.id === id) || FONTS[0]).stack || 'inherit';

const Seg = ({ value, opts, on }: { value: string; opts: { v: string; t: string }[]; on: (v: string) => void }) => (
    <div className="st-seg">
        {opts.map((o) => (
            <button type="button" key={o.v} className={'st-seg-b' + (value === o.v ? ' on' : '')} onClick={() => on(o.v)}>{o.t}</button>
        ))}
    </div>
);

/* Jo, 26 Dec 1:24 PM: «كل كنترول جنبه حاجة بتوريه بيعمل ايه ... متشوفهاش موصوفة».
   So a row can carry a reference on its own line: the letters at the size and spacing the slider
   sets, or the card itself at the padding and gap the slider sets. Nothing here is a description. */
// The pace preview plays the real footfall recordings, spaced at the interval the slider is on, so
// what he hears beside the control is the walk he is setting and not a stand-in click.
const SOUNDS: { id: string; ar: string; en: string; load: () => Promise<{ STEP_TAKES: string[] }> }[] = [
    { id: 'stone', ar: 'حجر السلم', en: 'stone', load: () => import('./stepSound') },
    { id: 'parquet', ar: 'باركيه', en: 'parquet', load: () => import('./steps-parquet') },
    { id: 'concrete', ar: 'خرسانة', en: 'concrete', load: () => import('./steps-concrete') },
    { id: 'wood', ar: 'أرض خشب', en: 'wood', load: () => import('./steps-wood') },
];
const pacePlayer: { ctx: AudioContext | null; takes: Record<string, AudioBuffer[]>; load: Record<string, Promise<void>> } = { ctx: null, takes: {}, load: {} };
const loadPaceTakes = async (ctx: AudioContext, id: string) => {
    if (!pacePlayer.load[id]) {
        pacePlayer.load[id] = (async () => {
            const set = SOUNDS.find((x) => x.id === id) || SOUNDS[0];
            const { STEP_TAKES } = await set.load();
            const out: AudioBuffer[] = [];
            for (const u of STEP_TAKES.slice(0, 3)) {
                try {
                    const bin = atob(u.split(',')[1]);
                    const ab = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) ab[i] = bin.charCodeAt(i);
                    out.push(await ctx.decodeAudioData(ab.buffer));
                } catch { /* one take short is still a walk */ }
            }
            pacePlayer.takes[id] = out;
        })();
    }
    await pacePlayer.load[id];
};
const hearPace = async (pace: number, id = 'stone') => {
    try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        if (!pacePlayer.ctx) pacePlayer.ctx = new AC();
        const ctx = pacePlayer.ctx;
        if (ctx.state !== 'running') await ctx.resume();
        await loadPaceTakes(ctx, id);
        const takes = pacePlayer.takes[id] || [];
        if (!takes.length) return;
        const gap = 0.6 / (pace > 0 ? pace : 1);
        const t0 = ctx.currentTime + 0.06;
        // Jo, 31 Dec: «عايز اسمعه» - «اسمعها» is a test, not a click. It walks for three seconds at
        // the pace he has set, so what he hears beside the control is the walk itself: a slow pace
        // gives him two steps in the three seconds, the fastest gives him fifteen.
        const count = Math.max(2, Math.round(3 / gap));
        for (let i = 0; i < count; i++) {
            const buf = takes[i % takes.length];
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.playbackRate.value = 1.2;
            const g = ctx.createGain();
            g.gain.value = 1.0;
            src.connect(g); g.connect(ctx.destination);
            src.start(t0 + i * gap);
        }
    } catch { /* a preview that does not play is not a fault */ }
};

const Row = ({ label, hint, side, children }: { label: string; hint?: React.ReactNode; side?: React.ReactNode; children: React.ReactNode }) => (
    <div className="st-row">
        <div className="st-row-h"><b>{label}</b>{hint && <i>{hint}</i>}{side && <span className="st-row-side">{side}</span>}</div>
        {children}
    </div>
);

const Section = ({ n, title, sub, children }: { n: number; title: string; sub: string; children: React.ReactNode }) => (
    <section className="st-sec">
        <header className="st-sec-h"><span className="st-n">{n}</span><div><h2>{title}</h2><p>{sub}</p></div></header>
        {children}
    </section>
);

/* the card in miniature, beside the three spacing sliders: its inner padding is the card padding,
   its photo width is the photo width, its line gap is the text gap. It moves with the slider he is
   holding, so the spacing is shown on the card itself instead of written under the label. */
const CardRef = ({ look }: { look: Look }) => (
    <span className="st-ref-c" aria-hidden="true">
        <span className="st-ref-c-card" style={{ padding: `${Math.max(1, Math.round(look.pad / 5))}px` }}>
            <span className="st-ref-c-ph" style={{ width: `${look.boxW}%` }} />
            <span className="st-ref-c-l" style={{ marginTop: `${Math.max(1, Math.round(look.tgap / 5))}px` }} />
            <span className="st-ref-c-l short" style={{ marginTop: `${Math.max(1, Math.round(look.tgap / 5))}px` }} />
        </span>
    </span>
);

const HERO = [{ v: 'center', t: 'في النص' }, { v: 'top', t: 'فوق' }, { v: 'bottom', t: 'تحت' }, { v: 'left', t: 'على الشمال' }];
const PV = [{ v: 'side', t: 'جنب الصورة' }, { v: 'under', t: 'تحت الصورة' }, { v: 'first', t: 'فوق الصورة' }, { v: 'center', t: 'تحت في النص' }];
const PHOTO = [{ v: 'clean', t: 'زي ما هو' }, { v: 'frame', t: 'برواز' }, { v: 'card', t: 'كارت' }, { v: 'shadow', t: 'ظل' }];
const PRICE = [{ v: 'big', t: 'كبير' }, { v: 'serif', t: 'سيريف' }, { v: 'small', t: 'صغير' }, { v: 'chip', t: 'شيب' }];
const BORDER = [{ v: 'bold', t: 'تقيل' }, { v: 'hair', t: 'رفيع' }, { v: 'none', t: 'من غير' }];
const CARDBG = [{ v: 'wall', t: 'لون الحيطة' }, { v: 'white', t: 'أبيض' }, { v: 'own', t: 'لون الكارت' }];
const COLS = [{ v: '2', t: '٢' }, { v: '3', t: '٣' }, { v: '4', t: '٤' }, { v: '5', t: '٥' }];
const GAP = [{ v: 'tight', t: 'قريب' }, { v: 'normal', t: 'عادي' }, { v: 'wide', t: 'واسع' }];

/* Jo, 22 Dec 11:14 PM: «عايز صفحه الاعدادات مقسمه» - products on their own page and every other
   thing on its own page, nothing stacked on anything else. So: a short hub, and one page per thing.
   The address carries the page (?p=type), so a reload lands back where he was and the back button
   works. The draft is one object for the whole shop, so a change made on any page is saved by the
   same save button, wherever he presses it. */
const PAGES = [
    { k: 'type', n: 1, ar: 'الخطوط', sub: 'خط الموقع كله، وحجمه، والمسافات بين الحروف والسطور.' },
    { k: 'colour', n: 2, ar: 'الألوان', sub: 'لون الحيطة والكلام والسعر والكارت.' },
    { k: 'card', n: 3, ar: 'كارت القطعة', sub: 'شكل صورة القطعة والسعر والبرواز في كل الموقع.' },
    { k: 'place', n: 4, ar: 'المكان', sub: 'الكلام فين في أول صفحة، والكلام فين في صفحة القطعة.' },
    { k: 'layout', n: 5, ar: 'التوزيع', sub: 'الأعمدة والمسافات في صفحة All، والمسافة بين القطع في الممر.' },
    { k: 'photos', n: 6, ar: 'صور القطع', sub: 'لحد ٥ صور للقطعة، من معرضك.' },
    { k: 'text', n: 7, ar: 'النصوص', sub: 'كلام صفحة عن البراند — العربي والإنجليزي.' },
    { k: 'pace', n: 8, ar: 'الصوت', sub: 'صوت الخطوات وسرعتها — من بطيء جدًا لسريع.' },
];
const pageFromUrl = () => { try { const v = new URLSearchParams(window.location.search).get('p') || 'hub'; return v === 'save' || PAGES.some((x) => x.k === v) ? v : 'hub'; } catch { return 'hub'; } };

function Page() {
    const [page, setPage] = useState<string>(pageFromUrl);
    const go = (k: string) => {
        setPage(k);
        try { const u = new URL(window.location.href); if (k === 'hub') u.searchParams.delete('p'); else u.searchParams.set('p', k); window.history.pushState({ p: k }, '', u.toString()); } catch { /* the page still changes */ }
        window.scrollTo({ top: 0 });
    };
    useEffect(() => {
        const onPop = () => setPage(pageFromUrl());
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
    const [look, setLook] = useState<Look>(() => loadDraft() || LOOK_DEFAULT);
    const [ready, setReady] = useState(false);
    const [savedAt, setSavedAt] = useState('');
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState('');
    // the words he wants to change: the statement on the archive page, Arabic and English
    const [texts, setTexts] = useState<{ sub: string; ar: string[]; en: string[] }>({ sub: '', ar: ['', '', ''], en: ['', '', ''] });
    // Jo, 22 Dec 8:15 PM: «مانا عايز احط الاصلين بنفسي» / «من لينك التعديلات» - he puts the original
    // photos in himself, from this page. The chosen files never leave the browser except through the
    // same share sheet the settings use; nothing is uploaded and nothing is stored anywhere.
    const cards = useMemo(() => pieceCards(), []);
    const [sel, setSel] = useState('01');
    // Jo, 26 Dec 1:56 PM: «عايز كل برودكت يكون بياخد كذا صوره ... لحد ٥ صور في المنتج الواحد».
    // Five slots per piece. Slot one is the photo the piece already has, so a piece he has not touched
    // looks exactly as it did; the four after it are his to fill, and each one comes back off.
    const [photos, setPhotos] = useState<Record<string, (Shot | undefined)[]>>({});
    const [selSlot, setSelSlot] = useState(0);
    const [zoom, setZoom] = useState(false);
    const fileRef = useRef<HTMLInputElement | null>(null);
    const slotsRef = useRef<HTMLDivElement | null>(null);
    const pendingRef = useRef<{ n: string; slot: number }>({ n: '', slot: 0 });

    const pick = (n: string, slot: number) => {
        pendingRef.current = { n, slot };
        setSel(n);
        setSelSlot(slot);
        setZoom(false);
        const el = fileRef.current;
        if (el) { el.value = ''; el.click(); }
    };
    const onPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files && e.target.files[0];
        const { n, slot } = pendingRef.current;
        if (!f || !n) return;
        const url = URL.createObjectURL(f);
        const probe = new Image();
        // Jo, 31 Dec: the five slots sit under the preview, and on his phone that row was a scroll
        // away, so a piece looked like it took one photo. Bring the row up as soon as a file lands.
        const showSlots = () => requestAnimationFrame(() => slotsRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
        // Jo, 1 Jan: the photos he picks have to reach us inside the save, not as a list of numbers.
        // A phone photo is 3-5 MB and often HEIC, which many share targets drop without saying so -
        // that is how a save arrived with six piece numbers and no pictures. So each photo is drawn
        // down to a sane size here and re-encoded as JPEG: a few hundred KB, readable by everything,
        // and carried inside the save file itself.
        const shrink = (w: number, h: number): string => {
            const MAX = 1400;
            const k = Math.min(1, MAX / Math.max(w || MAX, h || MAX));
            const cw = Math.max(1, Math.round((w || MAX) * k));
            const ch = Math.max(1, Math.round((h || MAX) * k));
            const cv = document.createElement('canvas');
            cv.width = cw; cv.height = ch;
            const ctx = cv.getContext('2d');
            if (!ctx) return '';
            ctx.drawImage(probe, 0, 0, cw, ch);
            try { return cv.toDataURL('image/jpeg', 0.82); } catch { return ''; }
        };
        const store = (w: number, h: number) => {
            const data = shrink(w, h);
            setPhotos((cur) => {
                const list = [...(cur[n] || [])];
                const was = list[slot];
                if (was && was.url.startsWith('blob:')) URL.revokeObjectURL(was.url);
                // the slot shows the re-encoded picture, not the file he picked: an iPhone hands
                // over HEIC, and a slot that cannot decode it shows a broken box with no size.
                list[slot] = { file: f, url: data || url, w, h, data };
                return { ...cur, [n]: list };
            });
            if (data) URL.revokeObjectURL(url);
            showSlots();
        };
        probe.onload = () => store(probe.naturalWidth, probe.naturalHeight);
        probe.onerror = () => store(0, 0);
        probe.src = url;
    };
    const drop = (n: string, slot: number) => setPhotos((cur) => {
        const list = [...(cur[n] || [])];
        const v = list[slot];
        if (!v) return cur;
        if (v.url.startsWith('blob:')) URL.revokeObjectURL(v.url);
        delete list[slot];
        return { ...cur, [n]: list };
    });
    const shotOf = (n: string, slot: number) => (photos[n] || [])[slot];
    const countOf = (n: string) => (photos[n] || []).filter(Boolean).length;
    const firstFree = (n: string) => { const l = photos[n] || []; for (let i = 0; i < 5; i++) if (!l[i]) return i; return 0; };
    const chosenCount = Object.keys(photos).reduce((a, n) => a + countOf(n), 0);
    const selCard = cards.find((c) => c.n === sel) || cards[0];
    const selShot = shotOf(sel, selSlot);

    // the published look is where he starts: his own draft (if he was in the middle of something)
    // outranks it, and an empty page is never shown as the truth
    useEffect(() => {
        let on = true;
        fetch(new URL('../settings.json', document.baseURI).toString(), { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
                if (!on) return;
                if (j && typeof j.savedAt === 'string') setSavedAt(j.savedAt);
                if (!loadDraft() && j) setLook(sanitizeLook(j.look !== undefined ? j.look : j));
                const a = j && (j as { archive?: { sub?: string; ar?: string[]; en?: string[] } }).archive;
                if (a) setTexts({ sub: typeof a.sub === 'string' ? a.sub : '', ar: [0, 1, 2].map((i) => (a.ar && a.ar[i]) || ''), en: [0, 1, 2].map((i) => (a.en && a.en[i]) || '') });
            })
            .catch(() => { /* the draft or the defaults stand */ })
            .finally(() => { if (on) setReady(true); });
        return () => { on = false; };
    }, []);

    const patch = (p: Partial<Look>) => setLook((cur) => { const next = { ...cur, ...p }; saveDraft(next); return next; });

    const publish = async () => {
        const clean = sanitizeLook(look);
        const diff: Record<string, unknown> = {};
        (Object.keys(clean) as (keyof Look)[]).forEach((k) => { if (clean[k] !== LOOK_DEFAULT[k]) diff[k as string] = clean[k]; });
        const arch: Record<string, unknown> = {};
        if (texts.sub) arch.sub = texts.sub;
        if (texts.ar.some(Boolean)) arch.ar = texts.ar;
        if (texts.en.some(Boolean)) arch.en = texts.en;
        // the photos travel with the save, each file named for the piece it belongs to, so the other
        // side can put each one in its place without asking which is which
        // each file is named for its piece and its slot, so the other side can put every one in its
        // place without asking: q-13 is the piece's first photo, q-13-2 … q-13-5 the ones after it
        const nums = Object.keys(photos).filter((n) => countOf(n) > 0).sort();
        const slots: Record<string, number[]> = {};
        const picked: Record<string, string[]> = {};
        nums.forEach((n) => {
            const list = photos[n] || [];
            slots[n] = list.map((v, i) => (v ? i + 1 : 0)).filter((x) => x > 0);
            const shots = list.map((v) => (v && v.data) || '').filter(Boolean);
            if (shots.length) picked[n] = shots;
        });
        // The save is one file and it is the settings file itself: the look, the words, and the
        // pictures inside it. One attachment survives a share sheet where eight loose HEICs did not,
        // and what arrives is already in the shape the site reads.
        const payload: Record<string, unknown> = { v: 1, savedAt: new Date().toISOString() };
        if (Object.keys(diff).length) payload.look = diff;
        if (Object.keys(arch).length) payload.archive = arch;
        if (Object.keys(picked).length) { payload.photos = picked; payload.photoSlots = slots; }
        const files: File[] = Object.keys(picked).length
            ? [new File([JSON.stringify(payload)], 'settings-save.json', { type: 'application/json' })]
            : [];
        setBusy(true);
        const how = await shareSettings(settingsText({ look: diff, archive: arch, photos: nums, slots }), files);
        setBusy(false);
        if (how === 'shared') {
            // only now is it sent: the sheet finished. The photos went with it, so they clear with it.
            setNote(files.length ? 'اتبعتت ✓ التغيير بيظهر على الموقع أول ما البعتة توصل، والصور معاها.' : 'اتبعتت ✓ التغيير بيظهر على الموقع أول ما البعتة توصل.');
            if (files.length) setPhotos({});
        } else if (how === 'failed') {
            // the photos are still here and nothing was sent: say so, do not claim a save
            setNote('مش اتبعتت. الصور لسه هنا — جرب تاني.');
        } else if (how === 'sms') {
            setNote('فتحنا رسالة ومعاها الإعدادات — ابعتا وهتنزل على الموقع.');
        } else {
            setNote('مش اتبعتت.');
        }
    };

    const preview = useMemo(() => ({
        wall: look.wall, ink: look.ink, accent: look.accent, card: look.card,
        font: fontStack(look.font), scale: look.scale, ls: `${look.ls}em`,
    }), [look]);

    return (
        <div className="st-page">
            <header className="st-top">
                <div>
                    {page === 'hub' ? (
                        <>
                            <h1>إعدادات الموقع</h1>
                            <p>افتح اللي انت عايزه، ظبّطه، واضغط «حفظ» — التغيير بيظهر لكل الزوار.</p>
                        </>
                    ) : (
                        <>
                            <button type="button" className="st-back" onClick={() => go('hub')}>‹ الإعدادات</button>
                            <h1>{page === 'save' ? 'حفظ' : (PAGES.find((x) => x.k === page)?.ar || '')}</h1>
                            <p>{page === 'save' ? 'دوس حفظ — التغيير بيظهر على الموقع أول ما البعتة توصل.' : (PAGES.find((x) => x.k === page)?.sub || '')}</p>
                        </>
                    )}
                </div>
                <a className="st-shop" href="../">الموقع ↗</a>
            </header>

            {page === 'hub' && (
                <nav className="st-hub">
                    {PAGES.map((x) => (
                        <button type="button" key={x.k} className="st-hub-row" onClick={() => go(x.k)}>
                            <span className="st-n">{x.n}</span>
                            <span className="st-hub-t"><b>{x.ar}</b><i>{x.sub}</i></span>
                            <span className="st-hub-go" aria-hidden="true">›</span>
                        </button>
                    ))}
                    <button type="button" className="st-hub-row st-hub-save" onClick={() => go('save')}>
                        <span className="st-n">✓</span>
                        <span className="st-hub-t"><b>حفظ</b><i>يحفظ كل الصفحات مرة واحدة</i></span>
                        <span className="st-hub-go" aria-hidden="true">›</span>
                    </button>
                </nav>
            )}

            {/* what he is changing, right at the top of the pages whose controls move it - the live
                card reacting is the reference, not a description of one */}
            {(page === 'type' || page === 'colour' || page === 'card' || page === 'place' || page === 'layout') && (
            <div className="st-prev" style={{ background: preview.wall, color: preview.ink, fontFamily: preview.font, letterSpacing: preview.ls }}>
                <div className="st-prev-card" style={{ background: look.cardbg === 'own' ? look.card : look.cardbg === 'white' ? '#fff' : preview.wall, padding: look.pad, gap: look.tgap }}>
                    {/* Jo judges the preview by what he sees in it, so it carries the real piece the card
                        names - the Egyptian Car Banner bag - and it takes the photo-width handle, so the
                        slider moves something he recognises instead of a grey box. One image, lazy. */}
                    <img className="st-prev-photo" src={prevPhoto} alt="" loading="lazy" decoding="async" style={{ width: `${look.boxW}%` }} />
                    <span className="st-prev-no">01 · 1/1</span>
                    {/* Jo, 1 Jan: the preview has to be the piece page as it now is - the Arabic name
                        first on the same row with the English beside it, the price, and the one ORDER
                        NOW control that opens his WhatsApp - so what he edits against is what a
                        customer gets. */}
                    <span className="st-prev-names">
                        <span className="st-prev-sub" style={{ fontSize: `${12 * preview.scale}px` }}>شنطة بنر العربية المصرية</span>
                        <b style={{ fontSize: `${10 * preview.scale}px` }}>Egyptian Car Banner Bag</b>
                    </span>
                    <span className="st-prev-price" style={{ color: preview.accent, fontSize: `${16 * preview.scale}px` }}>EGP 1,200</span>
                    <span className="st-prev-order">ORDER NOW</span>
                    <span className="st-prev-desc" dir="ltr" style={{ textAlign: 'right' }}>Handmade in Cairo. One of one.</span>
                </div>
                <span className="st-prev-tag">معاينة · Preview</span>
            </div>
            )}

            {page === 'type' && (
<Section n={1} title="الخطوط" sub="خط الموقع وحجمه والمسافات.">
                <Row label="خط الموقع" hint="كل خط هنا مرسوم بحروفه — دوس عليه وهو بيطبق على الموقع كله">
                    <div className="st-fonts">
                        {FONTS.map((f) => (
                            <button type="button" key={f.id} className={'st-font' + (look.font === f.id ? ' on' : '')} style={{ fontFamily: f.stack || undefined }} onClick={() => patch({ font: f.id })}>
                                <span className="st-font-n">{f.name}</span>
                                <span className="st-font-s">رحرحة ٦٩ · شنطة · EGP</span>
                                {f.pair && <em className="st-font-p">{f.pair}</em>}
                            </button>
                        ))}
                    </div>
                </Row>
                <Row label="حجم الخط" hint={`${Math.round(look.scale * 100)}%`} side={<span className="st-ref-t" style={{ fontFamily: preview.font, fontSize: `${15 * look.scale}px` }}>رحرحة</span>}>
                    <input className="st-range" type="range" min={0.85} max={1.2} step={0.01} value={look.scale} onChange={(e) => patch({ scale: +e.target.value })} />
                </Row>
                <Row label="المسافات بين الحروف" hint={`${look.ls.toFixed(3)}em`} side={<span className="st-ref-t" style={{ fontFamily: preview.font, letterSpacing: `${look.ls}em` }}>رحرحة ٦٩</span>}>
                    <input className="st-range" type="range" min={-0.02} max={0.12} step={0.005} value={look.ls} onChange={(e) => patch({ ls: +e.target.value })} />
                </Row>
                <Row label="تباعد السطور" hint={`×${look.lh.toFixed(2)}`} side={<span className="st-ref-t" style={{ fontFamily: preview.font, lineHeight: look.lh }}>رحرحة<br />٦٩</span>}>
                    <input className="st-range" type="range" min={0.85} max={1.35} step={0.01} value={look.lh} onChange={(e) => patch({ lh: +e.target.value })} />
                </Row>
            </Section>
)}

            {page === 'colour' && (
<Section n={2} title="الألوان" sub="لون الحيطة والكلام والسعر والكارت.">
                <Row label="لون الحيطة" hint="لون خلفية الموقع كله">
                    <div className="st-sw">
                        {WALLS.map((w) => <button type="button" key={w.id} className={'st-sw-b' + (look.wall.toLowerCase() === w.id ? ' on' : '')} style={{ background: w.id }} onClick={() => patch({ wall: w.id })} aria-label={w.name} />)}
                        <input className="st-color" type="color" value={look.wall} onChange={(e) => patch({ wall: e.target.value })} aria-label="لون الحيطة" />
                    </div>
                </Row>
                <Row label="لون الكلام">
                    <div className="st-sw">
                        {INKS.map((c) => <button type="button" key={c} className={'st-sw-b' + (look.ink.toLowerCase() === c ? ' on' : '')} style={{ background: c }} onClick={() => patch({ ink: c })} aria-label={c} />)}
                        <input className="st-color" type="color" value={look.ink} onChange={(e) => patch({ ink: e.target.value })} aria-label="لون الكلام" />
                    </div>
                </Row>
                <Row label="لون السعر">
                    <div className="st-sw">
                        {INKS.map((c) => <button type="button" key={c} className={'st-sw-b' + (look.accent.toLowerCase() === c ? ' on' : '')} style={{ background: c }} onClick={() => patch({ accent: c })} aria-label={c} />)}
                        <input className="st-color" type="color" value={look.accent} onChange={(e) => patch({ accent: e.target.value })} aria-label="لون السعر" />
                    </div>
                </Row>
                <Row label="لون الكارت">
                    <div className="st-sw">
                        {CARDS.map((c) => <button type="button" key={c} className={'st-sw-b' + (look.card.toLowerCase() === c ? ' on' : '')} style={{ background: c }} onClick={() => patch({ card: c, cardbg: 'own' })} aria-label={c} />)}
                        <input className="st-color" type="color" value={look.card} onChange={(e) => patch({ card: e.target.value, cardbg: 'own' })} aria-label="لون الكارت" />
                    </div>
                </Row>
            </Section>
)}

            {page === 'card' && (
<Section n={3} title="كارت القطعة" sub="شكل صورة القطعة والسعر والبرواز في كل الموقع.">
                <Row label="الصورة"><Seg value={look.photo} opts={PHOTO} on={(v) => patch({ photo: v as Look['photo'] })} /></Row>
                <Row label="السعر"><Seg value={look.price} opts={PRICE} on={(v) => patch({ price: v as Look['price'] })} /></Row>
                <Row label="البرواز"><Seg value={look.border} opts={BORDER} on={(v) => patch({ border: v as Look['border'] })} /></Row>
                <Row label="خلفية الكارت"><Seg value={look.cardbg} opts={CARDBG} on={(v) => patch({ cardbg: v as Look['cardbg'] })} /></Row>
            </Section>
)}

            {page === 'place' && (
<Section n={4} title="المكان" sub="مكان الكلام في أول صفحة وصفحة القطعة.">
                <Row label="كلام أول صفحة"><Seg value={look.hero} opts={HERO} on={(v) => patch({ hero: v as Look['hero'] })} /></Row>
                <Row label="كلام صفحة القطعة"><Seg value={look.pv} opts={PV} on={(v) => patch({ pv: v as Look['pv'] })} /></Row>
            </Section>
)}

            {page === 'layout' && (
<Section n={5} title="التوزيع" sub="الأعمدة والمسافات في All، والمسافة بين القطع في الممر.">
                <Row label="عدد الأعمدة في All"><Seg value={look.cols} opts={COLS} on={(v) => patch({ cols: v as Look['cols'] })} /></Row>
                <Row label="المسافة بين الكروت"><Seg value={look.gap} opts={GAP} on={(v) => patch({ gap: v as Look['gap'] })} /></Row>
                <Row label="المسافة في الممر" hint="الممر بيرجع لأوله لما تغيّرها"><Seg value={look.wallGap} opts={GAP} on={(v) => patch({ wallGap: v as Look['wallGap'] })} /></Row>
                <Row label="المساحة جوّه الكارت" hint={`${look.pad}px من كل ناحية`} side={<CardRef look={look} />}>
                    <input className="st-range" type="range" min={0} max={48} step={2} value={look.pad} onChange={(e) => patch({ pad: +e.target.value })} />
                </Row>
                <Row label="المسافة بين سطور الكلام" hint={`${look.tgap}px`} side={<CardRef look={look} />}>
                    <input className="st-range" type="range" min={0} max={40} step={2} value={look.tgap} onChange={(e) => patch({ tgap: +e.target.value })} />
                </Row>
                <Row label="عرض الصورة في خانتها" hint={`${look.boxW}%`} side={<CardRef look={look} />}>
                    <input className="st-range" type="range" min={40} max={100} step={2} value={look.boxW} onChange={(e) => patch({ boxW: +e.target.value })} />
                </Row>
            </Section>
)}

            {page === 'photos' && (
<Section n={6} title="صور القطع" sub="لحد ٥ صور للقطعة. دوس على أي خانة وهاتها من معرضك، والأصل بيتبعت مع «حفظ».">
                <input ref={fileRef} type="file" accept="image/*" onChange={onPicked} className="st-file" aria-label="اختار صورة القطعة" />

                {/* the five slots, always on screen: how many are left is something he sees, not reads */}
                <div className="st-slots" ref={slotsRef}>
                    {[0, 1, 2, 3, 4].map((i) => {
                        const sh = shotOf(selCard.n, i);
                        return (
                            <div key={i} className={'st-slot' + (i === selSlot ? ' on' : '') + (sh || i === 0 ? '' : ' empty')}>
                                <button type="button" className="st-slot-b" onClick={() => { setSelSlot(i); setZoom(false); if (!sh && i > 0) pick(selCard.n, i); }} aria-label={`صورة ${i + 1}`}>
                                    {sh ? <img src={sh.url} alt="" decoding="async" /> : i === 0 ? <img src={selCard.img} alt="" decoding="async" /> : <span className="st-slot-add" aria-hidden="true">+</span>}
                                </button>
                                <span className="st-slot-n">{i + 1}</span>
                                {sh && i > 0 && <button type="button" className="st-slot-x" onClick={() => drop(selCard.n, i)} aria-label={`امسح صورة ${i + 1}`}>×</button>}
                            </div>
                        );
                    })}
                </div>

                {/* the slot he is on, at the size the shop draws it, so sharp and soft are told apart here */}
                <div className="st-shot">
                    <div className={'st-shot-img' + (zoom ? ' zoom' : '')}>
                        <img src={selShot ? selShot.url : selCard.img} alt="" decoding="async" />
                    </div>
                    <div className="st-shot-meta">
                        <b>{selCard.n} · {selCard.name}</b>
                        <span>{selCard.sub}</span>
                        <span className="st-shot-px">
                            {selShot ? (
                                <>
                                    صورة {selSlot + 1} ·{' '}
                                    {selShot.w > 0 && <span className="st-num" dir="ltr">{selShot.w}×{selShot.h}</span>}
                                    {' · '}
                                    <span className="st-num" dir="ltr">{Math.round(selShot.file.size / 1024)}</span> ك.ب
                                </>
                            ) : (selSlot === 0 ? 'الصورة الحالية على الموقع' : `خانة ${selSlot + 1} فاضية`)}
                        </span>
                    </div>
                    <div className="st-shot-act">
                        <button type="button" className="st-btn st-btn-main st-btn-sm" onClick={() => pick(selCard.n, selSlot)}>{selShot ? 'غيّر الصورة' : 'هات الصورة'}</button>
                        <button type="button" className="st-btn st-btn-line st-btn-sm" onClick={() => setZoom((z) => !z)}>{zoom ? 'صغّرها' : 'شوفها بحجمها'}</button>
                        {selShot && selSlot > 0 && <button type="button" className="st-btn st-btn-line st-btn-sm" onClick={() => drop(selCard.n, selSlot)}>امسحها</button>}
                    </div>
                </div>

                <div className="st-photos">
                    {cards.map((c) => {
                        const ch = shotOf(c.n, 0);
                        const cnt = countOf(c.n);
                        return (
                            <button type="button" key={c.n} className={'st-ph' + (ch ? ' new' : '') + (c.n === sel ? ' sel' : '')} onClick={() => { const free = firstFree(c.n); if (cnt >= 5) { setSel(c.n); setSelSlot(0); return; } pick(c.n, free); }} aria-label={`غيّر صورة ${c.name}`}>
                                <img src={ch ? ch.url : c.img} alt="" loading="lazy" decoding="async" />
                                <span className="st-ph-n">{c.n}</span>
                                {cnt > 0 && <span className="st-ph-new">{cnt === 1 ? 'صورة جديدة' : `${cnt} صور`}</span>}
                                <span className="st-ph-name">{c.name}</span>
                                <span className="st-ph-change">{cnt >= 5 ? '٥ صور' : 'غيّر الصورة'}</span>
                            </button>
                        );
                    })}
                </div>
                {chosenCount > 0 && <p className="st-note">{chosenCount === 1 ? 'صورة واحدة جاهزة تتبعت مع «حفظ».' : `${chosenCount} صور جاهزة تتبعت مع «حفظ».`}</p>}
                <a className="st-btn st-btn-line st-btn-sm" href="../?edit=1&sec=pieces">الاسم والسعر بيتعدلوا في المحرر ↗</a>
            </Section>
)}

            {page === 'pace' && (
<Section n={8} title="الصوت" sub="كل صوت تسجيل حقيقي، مقصوص خطوة خطوة. اللي تختاره هو اللي بيمشي بيه الموقع.">
                <style>{`.st-sounds{display:grid;gap:2px}
.st-sound{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid rgba(22,19,15,.12)}
.st-sound:first-child{border-top:0}
.st-sound-pick{flex:1;text-align:right;appearance:none;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.st-sounds-cap{margin:0 0 8px;font-size:12px;letter-spacing:.06em;color:#6b6259}
.st-sounds-cap i{display:block;font-style:normal;font-size:11.5px;letter-spacing:0;margin-top:3px}
.st-sound-pick b{display:block;font-size:15px;white-space:nowrap}
.st-sound-pick i{display:block;font-style:normal;font-size:12px;color:#6b6259;margin-top:2px;letter-spacing:.02em;white-space:nowrap}
.st-sound.on .st-sound-pick b{text-decoration:underline;text-underline-offset:3px}
.st-row-h b,.st-row-h i{white-space:nowrap}
.st-pace-hear{width:100%;margin-top:14px;justify-content:center}`}</style>
                <div className="st-sounds">
                    <p className="st-sounds-cap">صوت الخطوات · the step <i>دوس على الاسم تختاره، وعلى «اسمعها» تسمعه</i></p>
                        {SOUNDS.map((x) => (
                            <div key={x.id} className={'st-sound' + (look.sound === x.id ? ' on' : '')}>
                                <button type="button" className="st-sound-pick" onClick={() => patch({ sound: x.id })} aria-pressed={look.sound === x.id}>
                                    <b>{x.ar}</b><i>{x.en}</i>
                                </button>
                                <button type="button" className="st-btn st-btn-line st-btn-sm" onClick={() => { void hearPace(look.pace, x.id); }}>اسمعها · hear it</button>
                            </div>
                        ))}
                </div>
                <Row
                    label="سرعة الخطوات"
                    hint={<span dir="ltr">{Math.round(600 / look.pace)} ms · ×{look.pace.toFixed(2)}</span>}
                >
                    <input className="st-range" type="range" min={0.35} max={2.5} step={0.05} value={look.pace} onChange={(e) => patch({ pace: +e.target.value })} aria-label="سرعة الخطوات" />
                    <button type="button" className="st-btn st-btn-line st-btn-sm st-pace-hear" onClick={() => { void hearPace(look.pace, look.sound); }}>اسمعها · hear it</button>
                </Row>
            </Section>
            )}

            {page === 'text' && (
<Section n={7} title="النصوص" sub="كلام صفحة البراند. سيب خانة فاضية وهياخد النص الأصلي.">
                <Row label="السطر الصغير تحت العنوان">
                    <input className="st-input" value={texts.sub} onChange={(e) => setTexts({ ...texts, sub: e.target.value })} placeholder="رحرحة — who we are, why we upcycle, where we stand" />
                </Row>
                {[0, 1, 2].map((i) => (
                    <Row key={'ar' + i} label={`فقرة عربي ${i + 1}`}>
                        <textarea className="st-area" dir="rtl" value={texts.ar[i]} onChange={(e) => { const ar = [...texts.ar]; ar[i] = e.target.value; setTexts({ ...texts, ar }); }} />
                    </Row>
                ))}
                {[0, 1, 2].map((i) => (
                    <Row key={'en' + i} label={`Paragraph ${i + 1} · إنجليزي`}>
                        <textarea className="st-area" dir="ltr" value={texts.en[i]} onChange={(e) => { const en = [...texts.en]; en[i] = e.target.value; setTexts({ ...texts, en }); }} />
                    </Row>
                ))}
            </Section>
)}

            {page !== 'hub' && (
<section className="st-sec st-save">
                <header className="st-sec-h"><span className="st-n">✓</span><div><h2>حفظ</h2><p>دوس حفظ — التغيير بيظهر على الموقع أول ما البعتة توصل.</p></div></header>
                <button type="button" className="st-btn st-btn-main" disabled={busy} onClick={publish}>{busy ? 'بيتحفظ…' : 'حفظ'}</button>

                {note && <p className="st-note">{note}</p>}
                {savedAt && <p className="st-saved">آخر حفظ على الموقع: {savedAt.slice(0, 16).replace('T', ' · ')}</p>}
                {!ready && <p className="st-saved">بيقرا إعدادات الموقع…</p>}
            </section>
)}
        </div>
    );
}

createRoot(document.getElementById('settings-root')!).render(<Page />);
