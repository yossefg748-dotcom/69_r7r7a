#!/usr/bin/env node
// A page for every piece and every category, written as real HTML at build time.
//
// Jo, 30 Dec: a product link pasted anywhere has to open that product. Until now every deep path
// fell to public/404.html - noindex, and a redirect to the entrance - so the only URL anyone could
// land on was the front door, and Google could only ever index that one page.
//
// So: after the app is built, this writes /product/<slug>/index.html for all 36 pieces and
// /products/<category>/index.html for the six sections, plus /products/all/, and rewrites
// sitemap.xml with every one of them. They are plain documents - inline CSS, no JavaScript - so
// they cost the gallery nothing: the corridor's bundle is untouched and a deep link never loads it.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { aboutHtml } from './about-content.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SITE = 'https://69r7r7a.shop';
const BRAND_AR = 'رحرحه';
const BRAND_AR2 = 'رحرحة';
const BRAND_EN = '69 R7R7A';
const BRAND_LINE = 'استوديو مصري يصنع قطعًا فنية فريدة يدويًا من خامات معاد تدويرها في القاهرة.';

/* ---- the catalogue, read from the source that already holds it ------------------------------ */

const piecesSrc = readFileSync(join(ROOT, 'src/pieces.ts'), 'utf8');

// the image imports: identifier -> the file it points at
const IMG = new Map();
for (const m of piecesSrc.matchAll(/^import\s+(\w+)\s+from\s+'\.\/(photos\/[^']+)';$/gm)) IMG.set(m[1], m[2]);

const start = piecesSrc.indexOf('export const PIECES');
const open = piecesSrc.indexOf('= [', start) + 2;
let depth = 0, end = -1;
for (let i = open; i < piecesSrc.length; i++) {
    const c = piecesSrc[i];
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) { end = i + 1; break; } }
}
if (start < 0 || end < 0) throw new Error('pages: could not find the PIECES array in src/pieces.ts');
const literal = piecesSrc.slice(open, end);
const scope = new Proxy({}, { has: () => true, get: (_t, k) => IMG.get(String(k)) || String(k) });
const PIECES = new Function('scope', `with (scope) { return ${literal}; }`)(scope);
if (!Array.isArray(PIECES) || PIECES.length < 30) throw new Error('pages: the pieces did not parse');

const appSrc = readFileSync(join(ROOT, 'src/App.tsx'), 'utf8');
const catsLine = appSrc.match(/const CATS:[^\n]*?= (\[[^\n]*?\]);/);
const roomsLine = appSrc.match(/const ROOM_IDS: string\[\]\[\] = (\[[\s\S]*?\n\]);/);
if (!catsLine || !roomsLine) throw new Error('pages: could not find CATS / ROOM_IDS in src/App.tsx');
const CATS = new Function(`return ${catsLine[1]};`)();
const CFG = JSON.parse(readFileSync(join(ROOT, 'public/site.config.json'), 'utf8'));
const ORDER_PHONE = String(CFG.order.whatsappNumber).replace(/[^0-9]/g, '');
const govsLine = appSrc.match(/const GOVS: \{ en: string; ar: string \}\[\] = \[([\s\S]*?)\n\];/);
const delLine = appSrc.match(/const DELIVERY: Record<string, number> = \{([\s\S]*?)\n\};/);
if (!govsLine || !delLine) throw new Error('pages: could not find GOVS / DELIVERY in src/App.tsx');
const GOVS = new Function(`return [${govsLine[1]}];`)();
const DELIVERY = new Function(`return {${delLine[1]}};`)();
const SMS_NUMBER = '+16503829469';
const ROOM_IDS = new Function(`return ${roomsLine[1]};`)();

/* ---- the photos the build already emitted, by their source name ------------------------------ */

const assets = readdirSync(join(DIST, 'assets'));
const built = (source) => {
    const file = source.split('/').pop();
    const stem = file.replace(/\.[a-z0-9]+$/i, '');
    const hit = assets.find((a) => a.startsWith(stem + '-') && a.endsWith('.webp')) || assets.find((a) => a.startsWith(stem + '-'));
    if (!hit) throw new Error(`pages: no built asset for ${source}`);
    return `/assets/${hit}`;
};

/* ---- the shape of the URLs ------------------------------------------------------------------ */

const slug = (s) => s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const catSlug = CATS.map((c) => slug(c.en));
const pieceSlug = new Map();
const used = new Set();
for (const p of PIECES) {
    let s = slug(p.name) || `piece-${p.n}`;
    while (used.has(s)) s = `${s}-${p.n}`;
    used.add(s);
    pieceSlug.set(p.n, s);
}

// which pieces hang in which section, from the rooms the corridor already uses
const catOf = new Map();
ROOM_IDS.forEach((ids, i) => ids.forEach((id) => { if (PIECES.some((p) => p.n === id)) catOf.set(id, i); }));

const priceOf = (p) => (String(p.meta || '').match(/EGP\s*[\d,]+/) || [''])[0];
const descOf = (p) => {
    const m = String(p.meta || '').match(/^(EGP\s*[\d,]+)\s*(?:·\s*)?(.*)$/);
    return m ? m[2].replace(/·\s*sold out\s*$/i, '').trim() : '';
};
const isSold = (p) => /sold out/i.test(String(p.meta || '')) || !!p.sold;
// the same message the gallery opens, so an order from this page reaches him saying the same thing
const orderHref = (p) => `https://wa.me/${ORDER_PHONE}?text=${encodeURIComponent(
    CFG.order.messageTemplate.replace('{num}', p.num || p.n).replace('{name}', p.name).replace('{price}', priceOf(p) || 'price on request'))}`;

/* ---- the order panel, the same one the gallery opens ---------------------------------------
   Jo, 1 Jan: a product page is where people land from Google and Instagram, so it cannot offer the
   old single WhatsApp button while the gallery offers two routes. Same panel, same short copy, same
   honest ready state, in plain HTML and a few lines of script so the page still costs the gallery
   nothing. The message it builds is the one the gallery builds. */
const orderPanel = (p) => {
    const price = priceOf(p);
    const base = +(String(price).replace(/[^0-9]/g, '') || 0);
    const data = JSON.stringify({ num: p.num || p.n, name: p.name, sub: p.sub || '', price, base, wa: ORDER_PHONE, sms: SMS_NUMBER, delivery: DELIVERY });
    const opts = GOVS.filter((g) => typeof DELIVERY[g.en] === 'number')
        .map((g) => `<option value="${esc(g.en)}" data-ar="${esc(g.ar)}">${esc(g.ar)} · ${esc(g.en)} · EGP ${DELIVERY[g.en]}</option>`).join('')
        + '<option value="Outside Egypt" data-ar="خارج مصر">خارج مصر · Outside Egypt · على واتساب</option>';
    return `<div class="of" id="of" data-order="${esc(data)}" hidden>
<div class="of-card" role="dialog" aria-modal="true" aria-label="Order">
<button type="button" class="of-x" id="ofClose" aria-label="Close">×</button>
<h3 dir="auto">${esc(`${p.num || p.n} · ${p.name}`)}</h3>
${p.sub ? `<p class="of-sub" dir="ltr">${esc(p.sub)}</p>` : ''}
<p class="of-price">${esc(price)}</p>
<div id="ofStep1">
<button type="button" class="of-choice" data-go="wa">كمّل على واتساب · continue on WhatsApp</button>
<button type="button" class="of-choice" data-go="here">أكد هنا · confirm here</button>
</div>
<form id="ofStep2" hidden>
<label class="of-f"><b>الاسم · Name</b><input name="name" autocomplete="name" required /></label>
<label class="of-f"><b>الموبايل · Phone</b><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required /></label>
<label class="of-f"><b>المحافظة · Governorate</b><select name="gov" id="ofGov">${opts}</select></label>
<label class="of-f"><b>العنوان · Address</b><input name="address" required /></label>
<p class="of-sum">التوصيل · Delivery <b id="ofFee"></b> · الإجمالي · Total <b id="ofTotal"></b></p>
<button type="submit" class="of-send">ابعت الأوردر · Send the order</button>
</form>
<div id="ofReady" hidden>
<h3>الأوردر جاهز ✓</h3>
<p class="of-lead">دوس إرسال في الرسالة اللي فتحتلك، وهنكلمك.</p>
<button type="button" class="of-choice" id="ofDone">تمام · done</button>
</div>
<div id="ofFail" hidden>
<h3>الرسالة مافتحتش</h3>
<p class="of-lead">جرّب تاني، أو ابعت على واتساب.</p>
<button type="button" class="of-choice" id="ofRetry">جرّب تاني · try again</button>
<button type="button" class="of-choice" id="ofWa">ابعتها على واتساب · send it on WhatsApp</button>
</div>
</div></div>`;
};

const ORDER_JS = `<script>(function(){var r=document.getElementById('of');if(!r)return;var d=JSON.parse(r.getAttribute('data-order'));
var s1=document.getElementById('ofStep1'),f=document.getElementById('ofStep2'),ok=document.getElementById('ofReady'),no=document.getElementById('ofFail'),
fee=document.getElementById('ofFee'),tot=document.getElementById('ofTotal'),gv=document.getElementById('ofGov'),mode='here';
function money(n){return 'EGP '+n.toLocaleString('en-US');}
function sync(){var g=gv.value,fd=d.delivery[g];if(typeof fd==='number'){fee.textContent=money(fd);tot.textContent=money(d.base+fd);}else{fee.textContent='يتحدد في المحادثة';tot.textContent='—';}}
gv.addEventListener('change',sync);sync();
function open(){r.hidden=false;document.documentElement.style.overflow='hidden';}
function close(){r.hidden=true;document.documentElement.style.overflow='';s1.hidden=false;f.hidden=true;ok.hidden=true;no.hidden=true;f.reset();sync();}
document.getElementById('ofOpen').addEventListener('click',open);
document.getElementById('ofClose').addEventListener('click',close);
document.getElementById('ofDone').addEventListener('click',close);
r.addEventListener('click',function(e){if(e.target===r)close();});
function text(){var g=gv.value,fd=d.delivery[g],gAr=(gv.options[gv.selectedIndex].getAttribute('data-ar'))||g,
n=(f.name.value||'').trim(),ph=(f.phone.value||'').trim(),ad=(f.address.value||'').trim();
var L=['أوردر جديد · New order — 69 رحرحه · 69 R7R7A','القطعة · Piece: '+d.num+' · '+(d.sub?d.sub+' — ':'')+d.name,'السعر · Price: '+d.price];
if(typeof fd==='number'){L.push('التوصيل · Delivery: '+gAr+' · '+g+' — EGP '+fd);L.push('الإجمالي · Total: '+money(d.base+fd));}
else{L.push('التوصيل · Delivery: برة مصر — الشحن يتحدد في المحادثة · outside Egypt, shipping quoted in the conversation');}
L.push('','الاسم · Name: '+n,'الموبايل · Phone: '+ph,'العنوان · Address: '+ad+(typeof fd==='number'?' · '+gAr+' · '+g:''),'','1/1 · قطعة واحدة من واحدة');
return L.join('\\n');}
function wa(){return 'https://wa.me/'+d.wa+'?text='+encodeURIComponent(text());}
Array.prototype.forEach.call(document.querySelectorAll('[data-go]'),function(b){b.addEventListener('click',function(){
if(b.getAttribute('data-go')==='wa'){mode='wa';window.open(wa(),'_blank','noopener');return;}
mode='here';s1.hidden=true;f.hidden=false;});});
function send(){var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var handed=false;function onv(){if(document.visibilityState==='hidden')handed=true;}
document.addEventListener('visibilitychange',onv);
setTimeout(function(){document.removeEventListener('visibilitychange',onv);f.hidden=true;(handed?ok:no).hidden=false;},2600);
if(mode==='here'&&ios){var a=document.createElement('a');a.href='sms:'+d.sms+'?&body='+encodeURIComponent(text());a.rel='noopener';document.body.appendChild(a);a.click();a.remove();}
else{window.open(wa(),'_blank','noopener');}}
f.addEventListener('submit',function(e){e.preventDefault();send();});
document.getElementById('ofRetry').addEventListener('click',function(){no.hidden=true;f.hidden=false;send();});
document.getElementById('ofWa').addEventListener('click',function(){no.hidden=true;window.open(wa(),'_blank','noopener');});
})();</script>`;

/* ---- one document ------------------------------------------------------------------------- */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CSS = `*{box-sizing:border-box}
html,body{margin:0;background:#fff;color:#16130f}
body{font:16px/1.7 Georgia,"Times New Roman",serif;padding:20px 18px 56px;max-width:640px;margin:0 auto}
a{color:inherit}
.crumb{font-size:12px;letter-spacing:.06em;color:#6b6259;margin:0 0 18px;line-height:34px}
.crumb a{text-decoration:none;border-bottom:1px solid #e6e1d8}
h1{margin:0 0 2px;font-size:26px;line-height:1.25;font-weight:600;letter-spacing:.01em}
.ar{font-size:20px;color:#6b6259;margin:0 0 14px}
figure{margin:0 0 18px}
figure img{display:block;width:100%;height:auto;border:1px solid #e6e1d8;background:#fbfaf7}
.price{font-size:22px;font-weight:700;margin:14px 0 4px;letter-spacing:.02em}
.desc{margin:0 0 18px;color:#3c352e}
.sold{display:inline-block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;border:1px solid #16130f;padding:3px 8px;margin:0 0 12px}
.buy{display:inline-block;border:1.5px solid #16130f;padding:11px 22px;text-decoration:none;font-weight:600;margin:0 0 22px}
h2{font-size:14px;letter-spacing:.1em;text-transform:uppercase;margin:26px 0 10px;font-weight:600}
ul{list-style:none;margin:0;padding:0}
li{padding:9px 0;border-top:1px solid #e6e1d8;display:flex;gap:12px;align-items:baseline;justify-content:space-between}
li a{text-decoration:none}
li .p{color:#6b6259;font-size:14px;white-space:nowrap}
.brand{margin:34px 0 0;padding-top:18px;border-top:1px solid #e6e1d8;font-size:13px;color:#6b6259}
.brand b{display:block;color:#16130f;font-size:15px;letter-spacing:.04em;margin-bottom:4px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.grid a{text-decoration:none}
.grid img{display:block;width:100%;height:auto;border:1px solid #e6e1d8;background:#fbfaf7}
.grid span{display:block;font-size:13px;margin-top:6px;line-height:1.4}
.grid i{display:block;font-style:normal;font-size:12px;color:#6b6259}
@media(min-width:560px){.grid{grid-template-columns:1fr 1fr 1fr}}
.logo{height:34px;width:auto;display:inline-block;vertical-align:-9px;border:0}
.logo-foot{height:80px;width:auto;display:block;vertical-align:baseline;margin:0 0 4px}
a.home{text-decoration:none;border:0}
.sub{font-size:18px;color:#3c352e;margin:2px 0 2px}
.lead{font-size:17px}
.en{direction:ltr;text-align:left;color:#5c544b;font-size:15px;line-height:1.7;margin:0 0 16px}
p.en:first-of-type{margin-top:0}
.kv{border-top:1px solid #e6e1d8;padding:10px 0}
.kv span{display:block}
.kv .en{margin:2px 0 0;font-size:14px;color:#6b6259}
.tl,.col{border-top:1px solid #e6e1d8;padding:12px 0}
.tl .d,.col .n{font-size:12px;letter-spacing:.1em;color:#6b6259}
.tl b,.col b{display:block;font-size:16px;margin:3px 0 6px}
.tl p,.col p{margin:0 0 6px}
.tl .en,.col .en{font-size:14px;margin:0}
a.press{display:block;border-top:1px solid #e6e1d8;padding:12px 0;text-decoration:none}
a.press .meta{display:block;font-size:12px;letter-spacing:.04em;color:#6b6259}
a.press .t{display:block;font-size:15px;margin-top:3px;line-height:1.5;text-align:start}
a.press .go{font-size:13px;color:#6b6259}
.cta{margin:16px 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
button.buy{background:none;color:inherit;font:inherit;cursor:pointer;text-align:inherit}
.of{position:fixed;inset:0;z-index:40;background:rgba(20,17,14,.42);display:flex;align-items:flex-end;justify-content:center}
.of[hidden]{display:none}
.of-card{position:relative;width:100%;max-width:520px;max-height:92dvh;overflow-y:auto;background:#fff;border-radius:16px 16px 0 0;padding:26px 22px calc(26px + env(safe-area-inset-bottom,0px))}
.of-x{position:absolute;top:10px;left:10px;border:0;background:none;font-size:22px;line-height:1;padding:8px 10px;cursor:pointer;color:#16130f}
.of-card h3{margin:0 34px 8px 0;font-size:20px;line-height:1.35;font-weight:600}
.of-sub{margin:0 0 8px;font-size:14px;color:#4a453e;line-height:1.5}
.of-price{margin:0 0 8px;font-size:14px;font-weight:600;letter-spacing:.04em;color:#4a453e}
.of-choice{display:block;width:100%;text-align:right;background:none;border:0;border-top:1px solid rgba(22,19,15,.14);padding:14px 0;font:inherit;color:inherit;cursor:pointer}
.of-choice:first-of-type{border-top:0}
.of-f{display:block;padding:14px 0 12px;border-bottom:1px solid rgba(22,19,15,.22)}
.of-f b{display:block;font-size:12px;letter-spacing:.06em;color:#6b6259;margin-bottom:6px;font-weight:600}
.of-f input,.of-f select{width:100%;appearance:none;background:none;border:0;border-radius:0;padding:4px 0;font:inherit;color:inherit}
.of-f input:focus,.of-f select:focus{outline:none}
.of-sum{margin:16px 0 0;font-size:12.5px;line-height:1.6;color:#4a453e}
.of-sum b{font-weight:600;color:#16130f}
.of-send{display:block;width:100%;margin-top:20px;padding:17px 18px;border:0;border-radius:14px;background:#16130f;color:#fff;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}
.of-lead{margin:0 0 20px;font-size:12.5px;line-height:1.6;color:#3c352e}`;

const head = (title, desc, canonical, extra = '') => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${BRAND_AR} · ${BRAND_EN}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${canonical}" />
${extra}<style>${CSS}</style>
</head>`;

const brandBlock = () => `<div class="brand"><b><img src="/img/logo-69-lg.webp" class="logo logo-foot" width="120" height="80" alt="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}" /><span class="sr">${BRAND_AR} · ${BRAND_AR2} · <span dir="ltr">${BRAND_EN}</span></span></b>${BRAND_LINE}<br /><a href="/">المعرض · the gallery ↗</a> · <a href="/about/">عنّا · about</a></div>`;

const write = (url, html) => {
    const dir = join(DIST, url.replace(/^\/|\/$/g, ''), url === '/' ? '' : '');
    mkdirSync(url === '/' ? DIST : dir, { recursive: true });
    writeFileSync(url === '/' ? join(DIST, 'index.html') : join(dir, 'index.html'), html);
};

/* ---- the pages ----------------------------------------------------------------------------- */

const urls = [];

for (const p of PIECES) {
    const s = pieceSlug.get(p.n);
    const cat = catOf.has(p.n) ? CATS[catOf.get(p.n)] : null;
    const catUrl = cat ? `/products/${catSlug[CATS.indexOf(cat)]}/` : '/products/all/';
    const url = `/product/${s}/`;
    const img = built(IMG.get(p.img) || p.img);
    const price = priceOf(p);
    const desc = descOf(p);
    const sold = isSold(p);
    const title = `${p.name} — ${p.sub} · ${BRAND_AR} ${BRAND_EN}`;
    const description = `${p.name} · ${p.sub}. ${price}${desc ? ` · ${desc}` : ''}. ${BRAND_AR} (${BRAND_AR2}) · ${BRAND_EN}, ${BRAND_LINE}`;
    const siblings = PIECES.filter((o) => o.n !== p.n && catOf.get(o.n) === catOf.get(p.n)).slice(0, 8);
    const jsonld = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `${p.name} · ${p.sub}`,
        image: [`${SITE}${img}`],
        description: desc || p.alt || p.name,
        brand: { '@type': 'Brand', name: `${BRAND_AR} · ${BRAND_EN}` },
        sku: p.n,
        offers: {
            '@type': 'Offer',
            priceCurrency: 'EGP',
            price: (price.match(/[\d,]+/) || ['0'])[0].replace(/,/g, ''),
            availability: sold ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            url: `${SITE}${url}`,
        },
    };
    const html = `${head(title, description, `${SITE}${url}`, `<meta property="og:image" content="${SITE}${img}" />\n<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n`)}
<body>
<p class="crumb"><a href="/" class="home" aria-label="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}"><img src="/img/logo-69-sm.webp" class="logo" width="51" height="34" alt="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}" /><span class="sr">${BRAND_AR} · ${BRAND_AR2} · <span dir="ltr">${BRAND_EN}</span></span></a> · <a href="${catUrl}">${cat ? `${cat.ar} · ${cat.en}` : 'الكل · all'}</a></p>
<h1>${esc(p.sub)}</h1>
<p class="ar">${esc(p.name)}</p>
<figure><img src="${img}" alt="${esc(p.alt || p.name)}" /></figure>
${sold ? '<p class="sold">خلصت · <span dir="ltr">sold out</span></p>' : ''}
<p class="price">${esc(price)}</p>
<p class="desc">${esc(desc)}</p>
<p class="desc"><b>${BRAND_AR} · ${BRAND_AR2} · <span dir="ltr">${BRAND_EN}</span></b> — ${esc(BRAND_LINE)}</p>
${sold ? '' : `<button type="button" class="buy" id="ofOpen">ORDER NOW</button>`}
${sold ? '' : orderPanel(p)}
<p class="desc"><a href="/">شوفها في المعرض · <span dir="ltr">see it in the gallery ↗</span></a></p>
${siblings.length ? `<h2>من نفس القسم · <span dir="ltr">more in ${cat ? esc(cat.en) : 'the shop'}</span></h2>
<ul>${siblings.map((o) => `<li><a href="/product/${pieceSlug.get(o.n)}/">${esc(o.name)} · ${esc(o.sub)}</a><span class="p">${esc(priceOf(o))}</span></li>`).join('')}</ul>` : ''}
${brandBlock()}
${sold ? '' : ORDER_JS}
</body>
</html>
`;
    write(url, html);
    urls.push(url);
}

const catPages = CATS.map((c, i) => {
    const items = PIECES.filter((p) => catOf.get(p.n) === i);
    const url = `/products/${catSlug[i]}/`;
    const title = `${c.ar} · ${c.en} — ${BRAND_AR} ${BRAND_EN}`;
    const description = `${items.length} ${items.length === 1 ? 'قطعة' : 'قطع'} في قسم ${c.ar} (${c.en}) من ${BRAND_AR} · ${BRAND_EN}. ${BRAND_LINE}`;
    const html = `${head(title, description, `${SITE}${url}`)}
<body>
<p class="crumb"><a href="/" class="home" aria-label="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}"><img src="/img/logo-69-sm.webp" class="logo" width="51" height="34" alt="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}" /><span class="sr">${BRAND_AR} · ${BRAND_AR2} · <span dir="ltr">${BRAND_EN}</span></span></a> · <a href="/products/all/">الكل · <span dir="ltr">all</span></a></p>
<h1>${esc(c.ar)}</h1>
<p class="ar"><span dir="ltr">${esc(c.en)} · ${items.length} ${items.length === 1 ? 'piece' : 'pieces'}</span></p>
<div class="grid">${items.map((p) => `<a href="/product/${pieceSlug.get(p.n)}/"><img src="${built(IMG.get(p.img) || p.img)}" alt="${esc(p.alt || p.name)}" loading="lazy" /><span>${esc(p.name)}<i>${esc(p.sub)} · ${esc(priceOf(p))}</i></span></a>`).join('')}</div>
${brandBlock()}
</body>
</html>
`;
    write(url, html);
    urls.push(url);
    return url;
});

{
    const url = '/products/all/';
    const title = `كل القطع · all ${PIECES.length} pieces — ${BRAND_AR} ${BRAND_EN}`;
    const description = `${PIECES.length} قطعة من ${BRAND_AR} · ${BRAND_EN}, ${BRAND_LINE} الأقسام: ${CATS.map((c) => `${c.ar} (${c.en})`).join('، ')}.`;
    const html = `${head(title, description, `${SITE}${url}`)}
<body>
<p class="crumb"><a href="/" class="home" aria-label="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}"><img src="/img/logo-69-sm.webp" class="logo" width="51" height="34" alt="${BRAND_AR} · ${BRAND_AR2} · ${BRAND_EN}" /><span class="sr">${BRAND_AR} · ${BRAND_AR2} · <span dir="ltr">${BRAND_EN}</span></span></a> · كل القطع · <span dir="ltr">all</span></p>
<h1>كل القطع</h1>
<p class="ar"><span dir="ltr">all ${PIECES.length} pieces</span> · ${BRAND_AR} <span dir="ltr">${BRAND_EN}</span></p>
<ul>${CATS.map((c, i) => `<li><a href="/products/${catSlug[i]}/">${esc(c.ar)} · ${esc(c.en)}</a><span class="p">${PIECES.filter((p) => catOf.get(p.n) === i).length}</span></li>`).join('')}</ul>
<h2>القطع · the pieces</h2>
<div class="grid">${PIECES.map((p) => `<a href="/product/${pieceSlug.get(p.n)}/"><img src="${built(IMG.get(p.img) || p.img)}" alt="${esc(p.alt || p.name)}" loading="lazy" /><span>${esc(p.name)}<i>${esc(p.sub)} · ${esc(priceOf(p))}</i></span></a>`).join('')}</div>
${brandBlock()}
</body>
</html>
`;
    write(url, html);
    urls.push(url);
}

/* ---- about --------------------------------------------------------------------------------- */

{
    const url = '/about/';
    const wa = `https://wa.me/${ORDER_PHONE}?text=${encodeURIComponent('أهلاً! عايز أعرف أكتر عن قطع 69 رحرحه · hello, I want to ask about 69 R7R7A')}`;
    write(url, aboutHtml({ esc, head, brandBlock, site: SITE, wa }));
    urls.push(url);
}

/* ---- the sitemap --------------------------------------------------------------------------- */

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...urls].map((u) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);

console.log(`pages: ${PIECES.length} products, ${CATS.length} categories, 1 index, sitemap ${urls.length + 1} urls`);
