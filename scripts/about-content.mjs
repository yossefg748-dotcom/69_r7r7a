// The about page. Arabic first, English under it, in Jo's own register.
// Every fact here comes from the brand book and the archive behind the door (src/App.tsx:
// ABOUT_LEAD, ABOUT_CARD, ABOUT_IDEA, ABOUT_FOUNDERS, ABOUT_TIMELINE, ABOUT_COLLECTIONS, ARCH_PRESS),
// which Jo approved; the press URLs were opened and read on 14 Dec 2026.

export const PRESS = [
    { pub: 'المصري اليوم', date: '١٤ مايو ٢٠٢٤', title: '«رحرحة ٦٩».. كيف تحولت «الكوفرتة» إلى ملابس؟', url: 'https://www.almasryalyoum.com/news/details/3168507' },
    { pub: 'CairoScene', date: '٢٩ يوليو ٢٠٢٥', title: 'Egyptian Label 69-R7r7a Intends to Stay Slow & Locally Rooted', url: 'https://cairoscene.com/Styled/Egyptian-Label-69-R7r7a-Intends-to-Stay-Slow-Locally-Rooted' },
    { pub: 'MILLE WORLD', date: '٦ أغسطس ٢٠٢٥', title: '10 Arab Brands That Deserve a Spot in Your Wardrobe', url: 'https://www.milleworld.com/10-arab-brands-that-deserve-a-spot-in-your-wardrobe/' },
    { pub: 'CairoScene', date: '٣ أكتوبر ٢٠٢٥', title: "A Firsthand Look at the Theater Of Rewears at Cairo's Flea Market", url: 'https://cairoscene.com/Styled/A-Firsthand-Look-at-the-Theater-Of-Rewears-at-Cairo-s-Flea-Market' },
    { pub: 'CairoScene', date: '٢٦ أكتوبر ٢٠٢٦', title: 'This Designer Made a Bag That Looks Like an Egyptian Car License Plate', url: 'https://cairoscene.com/Society/This-Designer-Made-a-Bag-That-Looks-Like-an-Egyptian-Car-License-Plate' },
];

export const TITLE = 'رحرحه ٦٩ · البراند والحكاية — 69 R7R7A';
export const DESCRIPTION = 'رحرحه (رحرحة ٦٩) براند مصري من القاهرة بدأ سنة ٢٠١٨: قطع فنّية واحدة من واحدة من كوفرتة ولوحات عربية وجينز مستعمل، بشغل إيد بالكامل. حكاية 69 R7R7A، الورشة، والصحافة اللي كتبت عنها.';

// keep a Latin run in one piece inside an Arabic sentence
const iso = (t) => `\u2066${t}\u2069`;

// [arabic, english]
const IDENTITY = [
    ['الاسم', 'Name', '٦٩ رحرحة — ومكتوبة كمان رحرحه ٦٩ و ' + iso('69 R7R7A') + '.', '69 Rahraha — also written رحرحه ٦٩, and 69 R7R7A in Latin letters.'],
    ['الاسم جاي منين', 'Where the name comes from', '«رحرحة» من «حرية» و«راحة». و«٦٩» رقمين متعاكسين، زي الين واليانغ والأبيض والأسود.', 'Rahraha carries both horreya, freedom, and raha, ease. The 69 is two numbers that mirror each other, like yin and yang, black and white.'],
    ['الخط', 'The line', iso('1 of 69 For Immortality') + ' — كل قطعة مرقّمة، ومفيش منها تاني.', '1 of 69 For Immortality. Every piece is numbered, and none of them repeats.'],
    ['الاستوديو', 'The studio', 'الفن بقى ملبوس — استوديو فنّي أكتر منه براند.', 'Art became wearable. It is a studio more than it is a brand.'],
    ['المكان', 'Where', 'القاهرة — والعالم.', 'Cairo, and the world.'],
    ['الهاشتاج', 'The tag', '#69upcycle على كل حاجة بنعملها.', '#69upcycle, on everything we make.'],
];

const STORY = [
    ['٢٠١٨', 'البداية', 'يوسف جمال يفتح ٦٩ رحرحة كبراند ملابس أوفرسايز، قبل الترند بسنين. في نفس الفترة جومانة البنداري بتعمل تاي داي وإكسسوارات.',
        '2018, the start', 'Youssef Gamal opens 69 Rahraha as an oversize label, years before it became the thing everyone did. Around the same time Joumana El-Bendary is making tie-dye and accessories on her own.'],
    ['بعدها', 'توقف', 'المشروعان يقفلان. الاسم يقعد في الدرج سنتين.',
        'The pause', 'Both projects close. The name sits in a drawer for two years.'],
    ['الإحياء', 'رجوع الاسم', 'جومانة ترجع ليوسف وتقترح إحياء الاسم من جديد على أساس إعادة التدوير: «ليه منعملش حاجة من اللي عندنا؟»',
        'The revival', 'Joumana comes back to Youssef with the idea of bringing the name out again, this time built on upcycling: why not make something out of what we already have?'],
    ['مايو ٢٠٢٤', 'الكوفرتة تكسر الإنترنت', 'معطف كامل من كوفرتة تيتا يلفّ مصر. المصري اليوم تكتب القصة، والبراند يتحوّل من فكرة لظاهرة.',
        'May 2024, the kofferta', "A full coat made from a grandmother's blanket goes around Egypt. Al-Masry Al-Youm writes the story, and the label turns from an idea into something people talk about."],
    ['يوليو ٢٠٢٥', 'بروفايل CairoScene', 'ملف كامل عن البراند: البطء، اليد، الرفض للإنتاج الكمي، وقطع بتتعامل كأنها إرث.',
        'July 2025, the CairoScene profile', 'A full profile: the slowness, the handwork, the refusal of mass production, and pieces treated like something you inherit.'],
    ['أغسطس ٢٠٢٥', 'MILLE تختاره', 'مجلة MILLE WORLD تحط ٦٩ رحرحة ضمن ١٠ براندات عربية تستاهل مكان في دولابك.',
        'August 2025, MILLE World', 'MILLE World puts 69 Rahraha among ten Arab labels that deserve a place in your wardrobe.'],
    ['أكتوبر ٢٠٢٥', 'سوق الفلي ماركت', 'حضور في سوق القاهرة للفلي ماركت، وCairoScene تصف البراند بأنه عايز يخلّي الفن قابل للاستخدام.',
        'October 2025, the flea market', 'A stand at the Cairo flea market, and CairoScene describes the label as wanting to make art usable.'],
    ['أكتوبر ٢٠٢٦', 'المحروسة والخريف', 'كولكشن «المحروسة» بينزل، وبعده مجموعة الخريف ٢٠٢٦، وشنطة اللوحة المصرية تلف الصحافة تاني.',
        'October 2026, El Mahrousa and Fall', 'El Mahrousa lands, then the Fall 2026 collection, and the Egyptian car plate bag travels through the press again.'],
    ['نوفمبر ٢٠٢٦', 'إصدارات محدودة', 'إصدار محدود من شنطة اللوحة، وتيشيرتات بأكمام مرقّعة، وسلسلة «من الأرشيف» على إنستجرام.',
        'November 2026, limited runs', 'A limited run of the plate bag, tees with patched sleeves, and a "from the archive" series on Instagram.'],
];

const COLLECTIONS = [
    ['٠١', 'الكوفرتة', '٢٠٢٤',
        'بدأت من كوفرتة تيتا. يوسف استلف كوفرتة من أمه عشان يجرّب، والنتيجة كانت معطف طويل بالكامل من قماش الكوفرتة — القطعة اللي خلّت البراند يعرف طريقه للناس. الباترون والبطانة والتشطيب كله شغل إيد في الاستوديو.',
        'El Kofferta, 2024', "It started with a grandmother's blanket. Youssef borrowed one from his mother to try something, and the result was a full-length coat made of the blanket itself, the piece that showed the label its way to people. Pattern, lining and finish, all by hand in the studio."],
    ['٠٢', 'المحروسة', 'أكتوبر ٢٠٢٦',
        'الكولكشن الأحدث ببيان مكتوب. بيتكلم عن القاهرة بعد ٢٠٢٠: السرعة، الذكاء الاصطناعي، والاضطراب في الترددات الاجتماعية. الردّ على ده كله إنه يشتغل على التراث بإعادة تدوير معاصرة، بدل ما يجري ورا شكل جاهز.',
        'El Mahrousa, October 2026', 'The newest collection, with a written statement about Cairo after 2020: speed, artificial intelligence, and the noise in how people reach each other. The answer is to work on heritage with a contemporary upcycling hand, instead of chasing a shape someone else already made.'],
    ['٠٣', 'مجموعة الخريف', '٢٣ أكتوبر ٢٠٢٦',
        'نزلت بكمية محدودة. الإعلان كان سطر واحد والقطعة هي اللي تتكلم: قطع مرقّعة، أكمام من قماش مختلف، كتابة عربية على التيشيرتات، وكل قطعة بشغل إيد.',
        'Fall 2026, 23 October', 'A small run. The announcement was one line and the piece did the talking: patched panels, sleeves cut from another cloth, Arabic lettering on the tees, every piece made by hand.'],
    ['٠٤', 'شنطة اللوحة المصرية', 'أكتوبر — نوفمبر ٢٠٢٦',
        'القطعة اللي لفّت الصحافة. شنطة كروس واحدة من واحدة، من دينم وقطن معاد تدويره، بشكل لوحة عربية: أزرق وأبيض، حرف «حر»، رقم ٦٩، وكلمة EGYPT.',
        'The Egyptian car plate bag, October to November 2026', 'The piece the press picked up. A one-of-one crossbody in upcycled denim and cotton, cut like an Egyptian car plate: blue and white, the letter حر, the number 69, and the word EGYPT.'],
];

export function aboutHtml({ esc, head, brandBlock, site, wa }) {
    const kv = IDENTITY.map(([, , ar, en]) => `<div class="kv"><span>${esc(ar)}</span><span class="en" dir="ltr">${esc(en)}</span></div>`).join('\n');

    const story = STORY.map(([d, h, ar, hen, en]) => `<div class="tl"><span class="d">${esc(d)}</span><b>${esc(h)}</b><p>${esc(ar)}</p><p class="en" dir="ltr"><i>${esc(hen)}.</i> ${esc(en)}</p></div>`).join('\n');

    const cols = COLLECTIONS.map(([n, name, date, ar, enName, en]) => `<div class="col"><span class="n">${n}</span><b>${esc(name)} · ${esc(date)}</b><p>${esc(ar)}</p><p class="en" dir="ltr"><i>${esc(enName)}.</i> ${esc(en)}</p></div>`).join('\n');

    const press = PRESS.map((a) => `<a class="press" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer"><span class="meta"><b>${esc(a.pub)}</b> · ${esc(a.date)}</span><span class="t" dir="auto">${esc(a.title)} <span class="go" aria-hidden="true">↗</span></span></a>`).join('\n');

    const jsonld = {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: TITLE,
        description: DESCRIPTION,
        url: `${site}/about/`,
        mainEntity: {
            '@type': 'Organization',
            name: 'رحرحه ٦٩ · 69 R7R7A',
            alternateName: ['رحرحة ٦٩', '69 Rahraha', '69 R7R7A', '69_r7r7a'],
            foundingDate: '2018',
            founder: [{ '@type': 'Person', name: 'يوسف جمال' }, { '@type': 'Person', name: 'جومانة البنداري' }],
            address: { '@type': 'PostalAddress', addressLocality: 'القاهرة', addressCountry: 'EG' },
            sameAs: ['https://www.instagram.com/69_r7r7a', ...PRESS.map((a) => a.url)],
            url: `${site}/`,
        },
    };

    return `${head(TITLE, DESCRIPTION, `${site}/about/`, `<meta property="og:image" content="${site}/img/logo-69-lg.webp" />\n<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n`)}
<body>
<p class="crumb"><a href="/" class="home" aria-label="رحرحه · رحرحة · 69 R7R7A"><img src="/img/logo-69-sm.webp" class="logo" width="51" height="34" alt="رحرحه · رحرحة · 69 R7R7A" /><span class="sr">رحرحه · رحرحة · <span dir="ltr">69 R7R7A</span></span></a> · عنّا · <span dir="ltr">about</span></p>

<h1>رحرحه ٦٩</h1>
<p class="ar" dir="ltr">69 R7R7A · 69 Rahraha · Cairo</p>
<p class="sub">من كوفرتة تيتا… للوحة العربية على كتفك</p>
<p class="en" dir="ltr">From a grandmother's blanket to the car plate on your shoulder.</p>

<p class="lead">رحرحه، المكتوبة كمان رحرحة، براند مصري بياخد حاجات من الحياة اليومية في القاهرة — كوفرتة، لوحة عربية، جينز خلص دوره — ويحوّلها لقطع فنّية واحدة من واحدة، بشغل إيد بالكامل.</p>
<p class="en" dir="ltr">Rahraha, also written رحرحة, and known in Latin letters as 69 R7R7A, is an Egyptian studio that takes things out of everyday life in Cairo — a kofferta blanket, a car plate, denim that has already lived one life — and turns them into one-of-one pieces, made entirely by hand.</p>

<h2>الهوية · <span dir="ltr">identity</span></h2>
${kv}

<h2>الفكرة · <span dir="ltr">the idea</span></h2>
<p>الفكرة واحدة في كل كولكشن: مفيش موود بورد، ومفيش نسخ من الغرب، ومفيش إنتاج بالجملة. المصدر هو اللي العين المصرية شايفاه كل يوم. البراند بيسمّي ده «فن قابل للاستخدام».</p>
<p class="en" dir="ltr">The idea is the same in every collection: no mood boards, no copies of what the West is already doing, no mass production. The source is what the Egyptian eye sees every day. The brand calls it usable art.</p>

<h2>الورشة · <span dir="ltr">the studio</span></h2>
<p>يوسف وجومانة بيصمّموا الباترون وبيخيطوا وبيشطّبوا في الاستوديو بنفسهم. الحاجة الوحيدة اللي بتتعمل في مصنع هي تيكيت الهدوم، وبيتثبّت بالإيد. الخامات بتتجمع من القاهرة: كوفرتة، دينم مستعمل، قطن، قصاصات هدوم، ولوحات عربية. كل حاجة تقريبًا كانت موجودة قبل كده.</p>
<p class="en" dir="ltr">Youssef and Joumana draft the pattern, sew and finish in the studio themselves. The only thing made in a factory is the clothing tag, and it goes on by hand. The material comes from Cairo: blankets, worn denim, cotton, offcuts, car plates. Almost all of it already existed.</p>

<h2>المؤسسين · <span dir="ltr">founders</span></h2>
<p>يوسف جمال وجومانة البنداري. اتعرفوا في اختبار القبول بكلية الفنون الجميلة في جامعة حلوان، ومن أول يوم كان فيه احترام متبادل لشغل التاني.</p>
<p class="en" dir="ltr">Youssef Gamal and Joumana El-Bendary met at the entrance exam for the Faculty of Fine Arts at Helwan University, and from the first day there was respect for each other's work.</p>

<h2>الحكاية · <span dir="ltr">the story, since 2018</span></h2>
${story}

<h2>الكولكشنز · <span dir="ltr">collections</span></h2>
${cols}

<h2>الصحافة · <span dir="ltr">press</span></h2>
<p>اللي اتكتب عن البراند، بالترتيب. وكتبت عنه كمان Complex MENA في أكتوبر ٢٠٢٦.</p>
<p class="en" dir="ltr">What has been written about the label, in order of publication. Complex MENA wrote about it in October 2026 as well.</p>
${press}

<h2>تشتري إزاي · <span dir="ltr">how to buy</span></h2>
<p>مفيش دفع على الموقع. بتختار القطعة، وتبعت الطلب على واتساب، وكل أوردر بيتأكد منه بالإيد — التوصيل في مصر، والشحن بره مصر بيتحسب في المحادثة.</p>
<p class="en" dir="ltr">Nothing is charged on this site. You choose the piece, send the order on WhatsApp, and every order is confirmed by hand. Delivery inside Egypt, and shipping abroad is worked out in the conversation.</p>
<p class="cta"><a class="buy" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">كلّمنا على واتساب · <span dir="ltr" style="white-space:nowrap">message us on WhatsApp ↗</span></a></p>
<p><a href="/products/all/">شوف كل القطع · <span dir="ltr">all the pieces ↗</span></a> · <a href="/">المعرض · <span dir="ltr">the gallery ↗</span></a> · <a href="https://www.instagram.com/69_r7r7a" target="_blank" rel="noopener noreferrer">إنستجرام · <span dir="ltr">@69_r7r7a ↗</span></a></p>
${brandBlock()}
</body>
</html>
`;
}
