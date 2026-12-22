// The pieces themselves: the photo, the name, and the published layout over it.
//
// Jo, 22 Dec: «مانا عايز احط الاصلين بنفسي» / «من لينك التعديلات» - he puts the original photos in
// himself, from the settings page. That page needs the same list the corridor draws, so the list
// lives here once and both entries read it: the corridor for the walls, the settings page for the
// picker. One source of truth, so a name or a photo can never disagree between the two.

import skyArt from './photos/sky.webp';
import logoTag from './photos/logo-tag.jpg';
import pBanner from './photos/p-banner.webp';
import pBag69 from './photos/p-bag69.webp';
import pHoodie from './photos/p-hoodie.webp';
import pChetah from './photos/p-chetah.webp';
import pVest from './photos/p-vest.webp';
import pBelt from './photos/p-belt.webp';
import qSmartbag from './photos/q-smartbag.webp';
import qCap from './photos/q-cap.webp';
import qChetah2 from './photos/q-chetah2.webp';
import qSkirt from './photos/q-skirt.webp';
import qMahrousa from './photos/q-mahrousa2.webp';
import qGuardBlack from './photos/q-guard-black.webp';
import qGuardWhite from './photos/q-guard-white.webp';
import qGuardGreen from './photos/q-guard-green.webp';
import qMrt from './photos/q-mrt.webp';
import qSchool from './photos/q-school.webp';
import qLighter from './photos/q-lighter.webp';
import qGlitch from './photos/q-glitch.webp';
import qRedpop from './photos/q-redpop.webp';
import qRedgraph from './photos/q-redgraph.webp';
import qN21 from './photos/q-n21.webp';
import qN22 from './photos/q-n22.webp';
import qN23 from './photos/q-n23.webp';
import qN24 from './photos/q-n24.webp';
import qN25 from './photos/q-n25.webp';
import qN26 from './photos/q-n26.webp';
import qN27 from './photos/q-n27.webp';
import qN28 from './photos/q-n28.webp';
import qN29 from './photos/q-n29.webp';
import qN30 from './photos/q-n30.webp';
import qN31 from './photos/q-n31.webp';
import qN32 from './photos/q-n32.webp';
import qN33 from './photos/q-n33.webp';
import qN34 from './photos/q-n34.webp';
import qN35 from './photos/q-n35.webp';
import qN36 from './photos/q-n36.webp';
import logoClear from './photos/logo-clear.webp';

export type Piece = {
    n: string;
    img: string;
    key?: string;
    alt: string;
    name: string;
    sub: string;
    meta: string;
    note?: string;
    side: 'left' | 'right';
    top: number;
    psz?: number;   // size of the work inside its fixed product frame
    sold?: boolean;
    num?: string;
    added?: boolean;
    // measurements in cm, for new pieces: fill what is known and the piece page shows it.
    // e.g. { length: 72, width: 58 } for a tee, { length: 30, width: 24, depth: 8 } for a bag
    size?: { length?: number; width?: number; depth?: number; sleeve?: number; waist?: number; note?: string; noteAr?: string };
};

export const PIECES: Piece[] = [
    { n: '01', img: pBanner, key: 'p-banner', alt: 'Handmade bag made from an Egyptian car license banner, black strap, white and blue', name: 'Egyptian Car Banner Bag', sub: 'شنطة بنر العربية المصرية', meta: 'EGP 1,200 · Upcycled car banner · handmade', side: 'left', top: -4 },
    { n: '02', img: pBag69, key: 'p-bag69', alt: 'The ح ر 69 bag, a license-plate style bag with black straps', name: '69 رحرحة Bag', sub: 'شنطة ٦٩', meta: 'EGP 6,900 · Upcycled · handmade', side: 'right', top: 0 },
    { n: '03', img: pHoodie, key: 'p-hoodie', alt: 'Dark fleece hoodie with a floral blanket hood and pocket', name: 'Dreamy Flower Blanket Hoodie', sub: 'هودي بطانية الزهور', meta: 'EGP 2,500 · Upcycled blanket fabric · handmade', side: 'left', top: 6 },
    { n: '04', img: pChetah, key: 'p-chetah', alt: 'White long-sleeve with a gold graphic and leopard-print sleeves', name: '69 X Chetah Sleeve', sub: 'كم الشيتا', meta: 'EGP 1,500 · Long-sleeve with leopard sleeves', side: 'right', top: -8 },
    { n: '05', img: pVest, key: 'p-vest', alt: 'Colorful patchwork collage vest with a front zipper', name: 'Contemporary Greek Vest', sub: 'فيست باتشورك', meta: 'EGP 9,600 · Upcycled patchwork vest · handmade', side: 'left', top: 2 },
    { n: '06', img: pBelt, key: 'p-belt', alt: 'Black studded leather belt with a silver HR buckle', name: 'The Belt', sub: 'الحزام', meta: 'EGP 2,200 · Studded leather · HR buckle', side: 'right', top: 4 },
    { n: '07', img: qSmartbag, key: 'q-smartbag', alt: 'White canvas shoulder bag with a red wolf print', name: 'Smart Guard Bag', sub: 'شنطة الجارد', meta: 'EGP 1,500 · Upcycled · handmade', side: 'left', top: 0 },
    { n: '08', img: qCap, key: 'q-cap', alt: 'Dark denim cap hand-painted with white-blue flames', name: 'Sparkle Light Cap', sub: 'كاب سباركل', meta: 'EGP 1,500 · Upcycled · handmade', side: 'right', top: 0 },
    { n: '09', img: qChetah2, key: 'q-chetah2', alt: 'Black long-sleeve with leopard-print sleeves', name: '69 X Chetah Sleeve 2', sub: 'كم الشيتا ٢', meta: 'EGP 1,500 · Upcycled · handmade', side: 'left', top: 0 },
    { n: '10', img: qSkirt, key: 'q-skirt', alt: 'Long skirt patched from black fabric and denim', name: '69 Jeans Skirt', sub: 'جيبة جينز ٦٩', meta: 'EGP 2,800 · Upcycled · handmade', side: 'right', top: 0 },
    { n: '11', img: qMahrousa, key: 'q-mahrousa2', alt: 'Black long-sleeve with a mirrored print', name: 'Long Sleeve Black Mahroussa', sub: 'لونج سليف محروسة', meta: 'EGP 690 · Upcycled · handmade', side: 'left', top: 0 },
    { n: '12', img: qGuardBlack, key: 'q-guard-black', alt: 'Black long-sleeve with a wolf print and text down the sleeve', name: 'Black Long Sleeve Guard', sub: 'لونج سليف جارد أسود', meta: 'EGP 750 · Upcycled · handmade', side: 'right', top: 0 },
    { n: '13', img: qGuardWhite, key: 'q-guard-white', alt: 'White long-sleeve with a black wolf print', name: 'White Guard Sleeved T-shirt', sub: 'تيشيرت جارد أبيض', meta: 'EGP 750 · Upcycled · handmade', side: 'left', top: 0 },
    { n: '14', img: qGuardGreen, key: 'q-guard-green', alt: 'Green top with light denim sleeves and a wolf print', name: 'Green Guard T-shirt', sub: 'تيشيرت جارد أخضر', meta: 'EGP 1,500 · Upcycled · handmade', side: 'right', top: 0 },
    { n: '15', img: qMrt, key: 'q-mrt', alt: 'Black top with dark grey sleeves', name: 'Mr. Tshirt', sub: 'مستر تيشيرت', meta: 'EGP 1,500 · Upcycled · handmade', side: 'left', top: 0 },
    { n: '16', img: qSchool, key: 'q-school', alt: 'Blue top with cream sleeves and a wolf print', name: 'Back To School T-shirt', sub: 'باك تو سكول', meta: 'EGP 1,500 · Upcycled · handmade', side: 'right', top: 0 },
    { n: '17', img: qLighter, key: 'q-lighter', alt: 'Handmade lighter case with a clip', name: 'Oceanduntelle Lighter Case', sub: 'جراب ولاعة', meta: 'EGP 450 · Upcycled · handmade', side: 'left', top: 0 },
    { n: '18', img: qGlitch, key: 'q-glitch', alt: 'Blue top with striped sleeves and a green print', name: 'Glitch T-shirt', sub: 'تيشيرت جلتش', meta: 'EGP 1,500 · Upcycled · handmade · sold out', side: 'right', top: 0, sold: true },
    { n: '19', img: qRedpop, key: 'q-redpop', alt: 'Red top with plaid sleeves and a gold wolf print', name: 'Red Pop Guard T-shirt', sub: 'ريد بوب جارد', meta: 'EGP 1,500 · Upcycled · handmade · sold out', side: 'left', top: 0, sold: true },
    { n: '20', img: qRedgraph, key: 'q-redgraph', alt: 'Red top with olive sleeves and a gold wolf print', name: 'Red Graph T-shirt', sub: 'ريد جراف', meta: 'EGP 1,500 · Upcycled · handmade · sold out', side: 'right', top: 0, sold: true },
    { n: '21', img: qN21, key: 'q-n21', alt: 'Mr. Sayed The Cool Sleeved', name: 'Mr. Sayed The Cool Sleeved', sub: 'مستر سيد', meta: 'EGP 1,500 · Black tee with printed cream sleeves · handmade', side: 'left', top: 0 },
    { n: '22', img: qN22, key: 'q-n22', alt: 'The Garden Hoodie', name: 'The Garden Hoodie', sub: 'هودي الجاردن', meta: 'EGP 3,200 · Blanket fabric · handmade', side: 'right', top: 0 },
    { n: '23', img: qN23, key: 'q-n23', alt: 'Lines Guard T-shirt', name: 'Lines Guard T-shirt', sub: 'تيشيرت لاينز جارد', meta: 'EGP 1,500 · Layered long-sleeve, printed guard graphic · handmade', side: 'left', top: 0 },
    { n: '24', img: qN24, key: 'q-n24', alt: 'White Mahroussa Sleeved T-shirt', name: 'White Mahroussa Sleeved T-shirt', sub: 'محروسة أبيض', meta: 'EGP 750 · White long-sleeve with the Mahroussa print · handmade', side: 'right', top: 0 },
    { n: '25', img: qN25, key: 'q-n25', alt: 'R7R7A Lighter Case', name: 'R7R7A Lighter Case', sub: 'جراب ولاعة ر٧ر٧ا', meta: 'EGP 450 · Denim lighter case with metal rings and a carabiner · handmade', side: 'left', top: 0 },
    { n: '26', img: qN26, key: 'q-n26', alt: 'Ice Tower Coverta Jacket', name: 'Ice Tower Coverta Jacket', sub: 'جاكت أيس تاور', meta: 'EGP 16,900 · Jacket cut from a vintage blanket · handmade', side: 'right', top: 0 },
    { n: '27', img: qN27, key: 'q-n27', alt: 'Red Mahroussa Long Sleeved T-shirt', name: 'Red Mahroussa Long Sleeved T-shirt', sub: 'محروسة أحمر', meta: 'EGP 750 · Black long-sleeve with the Mahroussa print · handmade', side: 'left', top: 0 },
    { n: '28', img: qN28, key: 'q-n28', alt: 'Hacker Skirt', name: 'Hacker Skirt', sub: 'جيبة هاكر', meta: 'EGP 3,500 · Denim skirt printed with numbers · handmade', side: 'right', top: 0 },
    { n: '29', img: qN29, key: 'q-n29', alt: 'Greenland Pocket', name: 'Greenland Pocket', sub: 'جيب جرينلاند', meta: 'EGP 800 · Patchwork pocket from old textile · handmade', side: 'left', top: 0 },
    { n: '30', img: qN30, key: 'q-n30', alt: 'Pack of Cigarettes Bag', name: 'Pack of Cigarettes Bag', sub: 'شنطة علبة سجاير', meta: 'EGP 1,000 · Shoulder bag in the shape of a cigarette pack · handmade', side: 'right', top: 0 },
    { n: '31', img: qN31, key: 'q-n31', alt: 'المحروسة', name: 'المحروسة', sub: 'ستيكرز المحروسة', meta: 'EGP 30 · Sticker pack', side: 'left', top: 0 },
    { n: '32', img: qN32, key: 'q-n32', alt: 'The Guard الحارس', name: 'The Guard الحارس', sub: 'ستيكرز الحارس', meta: 'EGP 30 · Sticker pack', side: 'right', top: 0 },
    { n: '33', img: qN33, key: 'q-n33', alt: 'R7R7A Tags', name: 'R7R7A Tags', sub: 'ر٧ر٧ا تاجز', meta: 'EGP 30 · Sticker pack', side: 'left', top: 0 },
    { n: '34', img: qN34, key: 'q-n34', alt: '69 Flag', name: '69 Flag', sub: 'علم ٦٩', meta: 'EGP 300 · Cotton · 40 × 40 cm', side: 'right', top: 0 },
    { n: '35', img: qN35, key: 'q-n35', alt: 'أقوال مأثورة', name: 'أقوال مأثورة', sub: 'أقوال مأثورة', meta: 'EGP 30 · Sticker pack', side: 'left', top: 0 },
    { n: '36', img: qN36, key: 'q-n36', alt: 'Mahroussa 69 Bag', name: 'Mahroussa 69 Bag', sub: 'شنطة محروسة ٦٩', meta: 'EGP 1,200 · Cream shoulder bag, hand-printed · handmade', side: 'right', top: 0 },
];

export type Edit = { price?: string; name?: string; sub?: string; desc?: string; sold?: boolean; psz?: number };
export type Layout = { order?: string[]; gaps?: number[]; edits?: Record<string, Edit>; added?: string[]; cats?: { en: string; ar: string }[]; photos?: Record<string, string[]>; archive?: { sub?: string; ar?: string[]; en?: string[] }; delivery?: Record<string, number> };
export const BAKED: Layout = {"order": ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36"], "gaps": [1000, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300, 1300], "edits": {"10": {"price": "EGP 2,800", "name": "69 Jeans Skirt", "sub": "جيبة جينز ٦٩", "desc": "Upcycled · handmade", "sold": false}, "11": {"price": "EGP 690", "name": "Long Sleeve Black Mahroussa", "sub": "لونج سليف محروسة", "desc": "Upcycled · handmade", "sold": false}, "12": {"price": "EGP 750", "name": "Black Long Sleeve Guard", "sub": "لونج سليف جارد أسود", "desc": "Upcycled · handmade", "sold": false}, "13": {"price": "EGP 750", "name": "White Guard Sleeved T-shirt", "sub": "تيشيرت جارد أبيض", "desc": "Upcycled · handmade", "sold": false}, "14": {"price": "EGP 1,500", "name": "Green Guard T-shirt", "sub": "تيشيرت جارد أخضر", "desc": "Upcycled · handmade", "sold": false}, "15": {"price": "EGP 1,500", "name": "Mr. Tshirt", "sub": "مستر تيشيرت", "desc": "Upcycled · handmade", "sold": false}, "16": {"price": "EGP 1,500", "name": "Back To School T-shirt", "sub": "باك تو سكول", "desc": "Upcycled · handmade", "sold": false}, "17": {"price": "EGP 450", "name": "Oceanduntelle Lighter Case", "sub": "جراب ولاعة", "desc": "Upcycled · handmade", "sold": false}, "18": {"price": "EGP 1,500", "name": "Glitch T-shirt", "sub": "تيشيرت جلتش", "desc": "Upcycled · handmade", "sold": true}, "19": {"price": "EGP 1,500", "name": "Red Pop Guard T-shirt", "sub": "ريد بوب جارد", "desc": "Upcycled · handmade", "sold": true}, "20": {"price": "EGP 1,500", "name": "Red Graph T-shirt", "sub": "ريد جراف", "desc": "Upcycled · handmade", "sold": true}, "21": {"price": "EGP 1,500", "name": "Mr. Sayed The Cool Sleeved", "sub": "مستر سيد", "desc": "Black tee with printed cream sleeves · handmade", "sold": false}, "22": {"price": "EGP 3,200", "name": "The Garden Hoodie", "sub": "هودي الجاردن", "desc": "Blanket fabric · handmade", "sold": false}, "23": {"price": "EGP 1,500", "name": "Lines Guard T-shirt", "sub": "تيشيرت لاينز جارد", "desc": "Layered long-sleeve, printed guard graphic · handmade", "sold": false}, "24": {"price": "EGP 750", "name": "White Mahroussa Sleeved T-shirt", "sub": "محروسة أبيض", "desc": "White long-sleeve with the Mahroussa print · handmade", "sold": false}, "25": {"price": "EGP 450", "name": "R7R7A Lighter Case", "sub": "جراب ولاعة ر٧ر٧ا", "desc": "Denim lighter case with metal rings and a carabiner · handmade", "sold": false}, "26": {"price": "EGP 16,900", "name": "Ice Tower Coverta Jacket", "sub": "جاكت أيس تاور", "desc": "Jacket cut from a vintage blanket · handmade", "sold": false}, "27": {"price": "EGP 750", "name": "Red Mahroussa Long Sleeved T-shirt", "sub": "محروسة أحمر", "desc": "Black long-sleeve with the Mahroussa print · handmade", "sold": false}, "28": {"price": "EGP 3,500", "name": "Hacker Skirt", "sub": "جيبة هاكر", "desc": "Denim skirt printed with numbers · handmade", "sold": false}, "29": {"price": "EGP 800", "name": "Greenland Pocket", "sub": "جيب جرينلاند", "desc": "Patchwork pocket from old textile · handmade", "sold": false}, "30": {"price": "EGP 1,000", "name": "Pack of Cigarettes Bag", "sub": "شنطة علبة سجاير", "desc": "Shoulder bag in the shape of a cigarette pack · handmade", "sold": false}, "31": {"price": "EGP 30", "name": "المحروسة", "sub": "ستيكرز المحروسة", "desc": "Sticker pack", "sold": false}, "32": {"price": "EGP 30", "name": "The Guard الحارس", "sub": "ستيكرز الحارس", "desc": "Sticker pack", "sold": false}, "33": {"price": "EGP 30", "name": "R7R7A Tags", "sub": "ر٧ر٧ا تاجز", "desc": "Sticker pack", "sold": false}, "34": {"price": "EGP 300", "name": "69 Flag", "sub": "علم ٦٩", "desc": "Cotton · 40 × 40 cm", "sold": false}, "35": {"price": "EGP 30", "name": "أقوال مأثورة", "sub": "أقوال مأثورة", "desc": "Sticker pack", "sold": false}, "36": {"price": "EGP 1,200", "name": "Mahroussa 69 Bag", "sub": "شنطة محروسة ٦٩", "desc": "Cream shoulder bag, hand-printed · handmade", "sold": false}, "01": {"price": "EGP 1,200", "name": "Egyptian Car Banner Bag", "sub": "شنطة بنر العربية المصرية", "desc": "Upcycled car banner · handmade", "sold": false}, "02": {"price": "EGP 6,900", "name": "69 رحرحة Bag", "sub": "شنطة ٦٩", "desc": "Upcycled · handmade", "sold": false}, "03": {"price": "EGP 2,500", "name": "Dreamy Flower Blanket Hoodie", "sub": "هودي بطانية الزهور", "desc": "Upcycled blanket fabric · handmade", "sold": false}, "04": {"price": "EGP 1,500", "name": "69 X Chetah Sleeve", "sub": "كم الشيتا", "desc": "Long-sleeve with leopard sleeves", "sold": false}, "05": {"price": "EGP 9,600", "name": "Contemporary Greek Vest", "sub": "فيست باتشورك", "desc": "Upcycled patchwork vest · handmade", "sold": false}, "06": {"price": "EGP 2,200", "name": "The Belt", "sub": "الحزام", "desc": "Studded leather · HR buckle", "sold": false}, "07": {"price": "EGP 1,500", "name": "Smart Guard Bag", "sub": "شنطة الجارد", "desc": "Upcycled · handmade", "sold": false}, "08": {"price": "EGP 1,500", "name": "Sparkle Light Cap", "sub": "كاب سباركل", "desc": "Upcycled · handmade", "sold": false}, "09": {"price": "EGP 1,500", "name": "69 X Chetah Sleeve 2", "sub": "كم الشيتا ٢", "desc": "Upcycled · handmade", "sold": false}}};

// What the shop actually shows for each piece: the published layout's edit wins over the base list.
export type PieceCard = { n: string; img: string; name: string; sub: string; price: string };
export const pieceCards = (): PieceCard[] => PIECES.map((p) => {
    const e = (BAKED.edits || {})[p.n];
    const meta = (p.meta || '').split(' · ')[0];
    return { n: p.n, img: p.img, name: (e && e.name) || p.name, sub: (e && e.sub) || p.sub, price: (e && e.price) || meta };
});
