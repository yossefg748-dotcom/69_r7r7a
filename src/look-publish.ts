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

export type Diff = { look: Record<string, unknown>; archive?: Record<string, unknown> };

export function settingsText(diff: Diff): string {
    const body: Record<string, unknown> = {};
    if (Object.keys(diff.look).length) body.look = diff.look;
    if (diff.archive && Object.keys(diff.archive).length) body.archive = diff.archive;
    return `إعدادات الموقع — 69 رحرحة\n${JSON.stringify(body)}`;
}

export async function shareSettings(text: string): Promise<'shared' | 'sms' | 'none'> {
    const nav = navigator as Navigator & { share?: (d: { title?: string; text?: string }) => Promise<void> };
    if (typeof nav.share === 'function') {
        try { await nav.share({ title: 'إعدادات الموقع', text }); return 'shared'; }
        catch (e) { if ((e as Error).name === 'AbortError') return 'none'; }
    }
    try { window.location.href = `sms:${INSTINCT_SMS}?&body=${encodeURIComponent(text)}`; return 'sms'; } catch { return 'none'; }
}
