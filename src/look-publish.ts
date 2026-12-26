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

/* 'files-kept' means the settings went but the photos could not: the browser on this phone will not
   hand files to the share sheet. The page says so plainly and keeps them, rather than pretending. */
export type ShareResult = 'shared' | 'sms' | 'none' | 'files-kept';

export async function shareSettings(text: string, files: File[] = []): Promise<ShareResult> {
    const nav = navigator as ShareNav;
    const title = 'إعدادات الموقع';
    if (typeof nav.share === 'function') {
        if (files.length) {
            const data: ShareData = { title, text, files };
            const can = typeof nav.canShare === 'function' ? nav.canShare(data) : false;
            if (can) {
                try { await nav.share(data); return 'shared'; }
                catch (e) { if ((e as Error).name === 'AbortError') return 'none'; }
            }
            try { await nav.share({ title, text }); return 'files-kept'; }
            catch (e) { if ((e as Error).name === 'AbortError') return 'none'; }
        }
        try { await nav.share({ title, text }); return 'shared'; }
        catch (e) { if ((e as Error).name === 'AbortError') return 'none'; }
    }
    try {
        window.location.href = `sms:${INSTINCT_SMS}?&body=${encodeURIComponent(text)}`;
        return files.length ? 'files-kept' : 'sms';
    } catch { return 'none'; }
}
