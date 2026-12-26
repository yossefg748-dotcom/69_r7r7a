/* Live settings, saved without a credential.

   Jo is not going to create a GitHub token, and a repo-write token kept in a public page is a
   persistent write credential sitting where anyone can reach it. So there is none: «حفظ» hands the
   settings to the phone's own share sheet, he taps our chat, it lands with Instinct and settings.json
   is published from the other side within a minute. Only what differs from the defaults travels.

   If the share sheet is not there, an iMessage to Instinct's own line is the fallback. That is the
   line he actually talks to Instinct on; the WhatsApp route to it was retired on Dec 12. */
/* The save without a token.

   Jo is not going to create a GitHub token, and the save must never dead-end on him. With no token
   in the browser, «حفظ» hands the settings to the phone's own share sheet: he taps our chat and it
   lands, one tap, nothing copied and nothing technical on the page. Only what differs from the
   defaults travels, so the message stays short.

   If the share sheet is not there, an iMessage to Instinct's own line is the fallback. That is the
   line he actually talks to Instinct on; the WhatsApp route to it was retired on Dec 12. */
export const INSTINCT_SMS = '+16503829469';

export type Diff = { look: Record<string, unknown>; archive?: Record<string, unknown>; photos?: string[]; slots?: Record<string, number[]> };

export function settingsText(diff: Diff): string {
    const body: Record<string, unknown> = {};
    if (Object.keys(diff.look).length) body.look = diff.look;
    if (diff.archive && Object.keys(diff.archive).length) body.archive = diff.archive;
    // Jo, 22 Dec: the original photos ride along with the save. The numbers say which pieces they
    // are, and each file is named q-<number> so the other side never has to guess.
    if (diff.photos && diff.photos.length) body.photos = diff.photos;
    // which slots of each piece the files belong to, when a piece carries more than its first photo
    if (diff.slots && Object.keys(diff.slots).length) body.photoSlots = diff.slots;
    return `إعدادات الموقع — 69 رحرحة\n${JSON.stringify(body)}`;
}

type ShareData = { title?: string; text?: string; files?: File[] };
type ShareNav = Navigator & { share?: (d: ShareData) => Promise<void>; canShare?: (d: ShareData) => boolean };

/* A save that carries photos has exactly one way out: the phone's own share sheet, completed. There
   is no fallback for it, because the sms: route carries text only - a photo save sent that way would
   lose the files while the page said it went, and nothing on the other side would ever know. So with
   photos the answer is either 'shared', meaning the sheet finished, or 'failed', meaning it was
   cancelled, blocked, or this browser will not hand files over. The page says plainly that it did not
   go and keeps the photos in place. */
export type ShareResult = 'shared' | 'sms' | 'none' | 'failed';

export async function shareSettings(text: string, files: File[] = []): Promise<ShareResult> {
    const nav = navigator as ShareNav;
    const title = 'إعدادات الموقع';
    if (files.length) {
        if (typeof nav.share !== 'function') return 'failed';
        const data: ShareData = { title, text, files };
        const can = typeof nav.canShare === 'function' ? nav.canShare(data) : false;
        if (!can) return 'failed';
        try { await nav.share(data); return 'shared'; }
        catch { return 'failed'; }
    }
    if (typeof nav.share === 'function') {
        try { await nav.share({ title, text }); return 'shared'; }
        catch (e) { if ((e as Error).name === 'AbortError') return 'none'; }
    }
    try {
        window.location.href = `sms:${INSTINCT_SMS}?&body=${encodeURIComponent(text)}`;
        return 'sms';
    } catch { return 'none'; }
}
