import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LOOK_DEFAULT, FONTS, WALLS, INKS, CARDS, sanitizeLook, type Look } from './Look';
import { settingsText, shareSettings } from './look-publish';
import prevPhoto from './photos/p-banner.webp';
import './fonts/look.css';
import './settings.css';

/* Jo, 22 Dec: «عايز صفحه الاعدادات مستقله» / «وفيها كل التفاصيل متقسمه» / «و واضحه».
   So: its own page, one column, six sections that match the way he thinks about the shop, every
   control with its effect on screen next to it, and one save that publishes for every visitor. */

const KEY = 'gallery-settings-draft.v1';

type Draft = { look: Look };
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

const Row = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
    <div className="st-row">
        <div className="st-row-h"><b>{label}</b>{hint && <i>{hint}</i>}</div>
        {children}
    </div>
);

const Section = ({ n, title, sub, children }: { n: number; title: string; sub: string; children: React.ReactNode }) => (
    <section className="st-sec">
        <header className="st-sec-h"><span className="st-n">{n}</span><div><h2>{title}</h2><p>{sub}</p></div></header>
        {children}
    </section>
);

const HERO = [{ v: 'center', t: 'في النص' }, { v: 'top', t: 'فوق' }, { v: 'bottom', t: 'تحت' }, { v: 'left', t: 'على الشمال' }];
const PV = [{ v: 'side', t: 'جنب الصورة' }, { v: 'under', t: 'تحت الصورة' }, { v: 'first', t: 'فوق الصورة' }, { v: 'center', t: 'تحت في النص' }];
const PHOTO = [{ v: 'clean', t: 'زي ما هو' }, { v: 'frame', t: 'برواز' }, { v: 'card', t: 'كارت' }, { v: 'shadow', t: 'ظل' }];
const PRICE = [{ v: 'big', t: 'كبير' }, { v: 'serif', t: 'سيريف' }, { v: 'small', t: 'صغير' }, { v: 'chip', t: 'شيب' }];
const BORDER = [{ v: 'bold', t: 'تقيل' }, { v: 'hair', t: 'رفيع' }, { v: 'none', t: 'من غير' }];
const CARDBG = [{ v: 'wall', t: 'لون الحيطة' }, { v: 'white', t: 'أبيض' }, { v: 'own', t: 'لون الكارت' }];
const COLS = [{ v: '2', t: '٢' }, { v: '3', t: '٣' }, { v: '4', t: '٤' }, { v: '5', t: '٥' }];
const GAP = [{ v: 'tight', t: 'قريب' }, { v: 'normal', t: 'عادي' }, { v: 'wide', t: 'واسع' }];

function Page() {
    const [look, setLook] = useState<Look>(() => loadDraft() || LOOK_DEFAULT);
    const [ready, setReady] = useState(false);
    const [savedAt, setSavedAt] = useState('');
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState('');
    // the words he wants to change: the statement on the archive page, Arabic and English
    const [texts, setTexts] = useState<{ sub: string; ar: string[]; en: string[] }>({ sub: '', ar: ['', '', ''], en: ['', '', ''] });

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
        setBusy(true);
        const how = await shareSettings(settingsText({ look: diff, archive: arch }));
        setBusy(false);
        setNote(how === 'shared' ? 'اتبعتت ✓ هينزل على الموقع في دقيقة.' : how === 'sms' ? 'فتحنا رسالة ومعاها الإعدادات — ابعتا وهتنزل على الموقع.' : '');
    };

    const preview = useMemo(() => ({
        wall: look.wall, ink: look.ink, accent: look.accent, card: look.card,
        font: fontStack(look.font), scale: look.scale, ls: `${look.ls}em`,
    }), [look]);

    return (
        <div className="st-page">
            <header className="st-top">
                <div>
                    <h1>إعدادات الموقع</h1>
                    <p>ظبّط اللي انت عايزه، وبعدين اضغط «حفظ ونشر» في الآخر — التغيير بيظهر لكل الزوار، مفيش كود تنسخه.</p>
                </div>
                <a className="st-shop" href="../">الموقع ↗</a>
            </header>

            {/* what he is changing, right at the top and always in view */}
            <div className="st-prev" style={{ background: preview.wall, color: preview.ink, fontFamily: preview.font, letterSpacing: preview.ls }}>
                <div className="st-prev-card" style={{ background: look.cardbg === 'own' ? look.card : look.cardbg === 'white' ? '#fff' : preview.wall, padding: look.pad, gap: look.tgap }}>
                    {/* Jo judges the preview by what he sees in it, so it carries the real piece the card
                        names - the Egyptian Car Banner bag - and it takes the photo-width handle, so the
                        slider moves something he recognises instead of a grey box. One image, lazy. */}
                    <img className="st-prev-photo" src={prevPhoto} alt="" loading="lazy" decoding="async" style={{ width: `${look.boxW}%` }} />
                    <span className="st-prev-no">01 · 1/1</span>
                    <b style={{ fontSize: `${18 * preview.scale}px` }}>Egyptian Car Banner Bag</b>
                    <span className="st-prev-sub">شنطة بنر العربية المصرية</span>
                    <span className="st-prev-price" style={{ color: preview.accent, fontSize: `${16 * preview.scale}px` }}>EGP 1,200</span>
                    <span className="st-prev-desc">Upcycled car banner · handmade</span>
                </div>
                <span className="st-prev-tag">معاينة · Preview</span>
            </div>

            <Section n={1} title="الخطوط" sub="خط الموقع كله، وحجمه، والمسافات بين الحروف والسطور.">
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
                <Row label="حجم الخط" hint={`${Math.round(look.scale * 100)}%`}>
                    <input className="st-range" type="range" min={0.85} max={1.2} step={0.01} value={look.scale} onChange={(e) => patch({ scale: +e.target.value })} />
                </Row>
                <Row label="المسافات بين الحروف" hint={`${look.ls.toFixed(3)}em`}>
                    <input className="st-range" type="range" min={-0.02} max={0.12} step={0.005} value={look.ls} onChange={(e) => patch({ ls: +e.target.value })} />
                </Row>
                <Row label="تباعد السطور" hint={`×${look.lh.toFixed(2)}`}>
                    <input className="st-range" type="range" min={0.85} max={1.35} step={0.01} value={look.lh} onChange={(e) => patch({ lh: +e.target.value })} />
                </Row>
            </Section>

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

            <Section n={3} title="كارت القطعة" sub="شكل صورة القطعة والسعر والبرواز في كل الموقع.">
                <Row label="الصورة"><Seg value={look.photo} opts={PHOTO} on={(v) => patch({ photo: v as Look['photo'] })} /></Row>
                <Row label="السعر"><Seg value={look.price} opts={PRICE} on={(v) => patch({ price: v as Look['price'] })} /></Row>
                <Row label="البرواز"><Seg value={look.border} opts={BORDER} on={(v) => patch({ border: v as Look['border'] })} /></Row>
                <Row label="خلفية الكارت"><Seg value={look.cardbg} opts={CARDBG} on={(v) => patch({ cardbg: v as Look['cardbg'] })} /></Row>
            </Section>

            <Section n={4} title="المكان" sub="الكلام فين في أول صفحة، والكلام فين في صفحة القطعة.">
                <Row label="كلام أول صفحة"><Seg value={look.hero} opts={HERO} on={(v) => patch({ hero: v as Look['hero'] })} /></Row>
                <Row label="كلام صفحة القطعة"><Seg value={look.pv} opts={PV} on={(v) => patch({ pv: v as Look['pv'] })} /></Row>
            </Section>

            <Section n={5} title="التوزيع" sub="الأعمدة والمسافات في صفحة All، والمسافة بين القطع في الممر.">
                <Row label="عدد الأعمدة في All"><Seg value={look.cols} opts={COLS} on={(v) => patch({ cols: v as Look['cols'] })} /></Row>
                <Row label="المسافة بين الكروت"><Seg value={look.gap} opts={GAP} on={(v) => patch({ gap: v as Look['gap'] })} /></Row>
                <Row label="المسافة في الممر" hint="الممر بيرجع لأوله لما تغيّرها"><Seg value={look.wallGap} opts={GAP} on={(v) => patch({ wallGap: v as Look['wallGap'] })} /></Row>
                <Row label="المساحة جوّه الكارت" hint={`${look.pad}px من كل ناحية`}>
                    <input className="st-range" type="range" min={0} max={48} step={2} value={look.pad} onChange={(e) => patch({ pad: +e.target.value })} />
                </Row>
                <Row label="المسافة بين سطور الكلام" hint={`${look.tgap}px`}>
                    <input className="st-range" type="range" min={0} max={40} step={2} value={look.tgap} onChange={(e) => patch({ tgap: +e.target.value })} />
                </Row>
                <Row label="عرض الصورة في خانتها" hint={`${look.boxW}%`}>
                    <input className="st-range" type="range" min={40} max={100} step={2} value={look.boxW} onChange={(e) => patch({ boxW: +e.target.value })} />
                </Row>
            </Section>

            <Section n={6} title="صور القطع" sub="صور المنتجات وأسماؤها وأسعارها — بتتعدل في المحرر.">
                <a className="st-btn st-btn-line" href="../?edit=1&sec=pieces">افتح محرر صور القطع ↗</a>
            </Section>

            <Section n={7} title="النصوص" sub="كلام صفحة عن البراند — العربي والإنجليزي. سيب خانة فاضية وهياخد النص الأصلي.">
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

            <section className="st-sec st-save">
                <header className="st-sec-h"><span className="st-n">✓</span><div><h2>حفظ</h2><p>دوس حفظ وهيوصل لمشمش وينزل على الموقع — التغيير بيظهر لكل الزوار خلال دقيقة.</p></div></header>
                <button type="button" className="st-btn st-btn-main" disabled={busy} onClick={publish}>{busy ? 'بيتحفظ…' : 'حفظ'}</button>

                {note && <p className="st-note">{note}</p>}
                {savedAt && <p className="st-saved">آخر حفظ على الموقع: {savedAt.slice(0, 16).replace('T', ' · ')}</p>}
                {!ready && <p className="st-saved">بيقرا إعدادات الموقع…</p>}
            </section>
        </div>
    );
}

createRoot(document.getElementById('settings-root')!).render(<Page />);
