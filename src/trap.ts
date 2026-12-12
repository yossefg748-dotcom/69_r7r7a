// First import in main.tsx, so it registers before anything else evaluates.
// Paints any uncaught error on screen instead of leaving a white page, and
// shows a friendly fallback if the app never mounts. Written in the oldest
// syntax Safari understands on purpose.
(function () {
    function show(msg: string) {
        try {
            var el = document.getElementById('gl-err') as HTMLDivElement | null;
            if (!el) {
                el = document.createElement('div');
                el.id = 'gl-err';
                el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;background:#16130f;color:#f6f3ee;padding:12px 14px;font:12px/1.6 Menlo,monospace;border-radius:8px;white-space:pre-wrap;max-height:45vh;overflow:auto;';
                (document.body || document.documentElement).appendChild(el);
            }
            el.textContent = msg;
        } catch (e) { /* nothing else we can do */ }
    }
    window.addEventListener('error', function (ev: ErrorEvent) {
        show('Something went wrong while loading.\n' + (ev.message || ev.type) + (ev.filename ? '\n' + ev.filename.split('/').pop() + ':' + ev.lineno : ''));
    });
    window.addEventListener('unhandledrejection', function (ev: PromiseRejectionEvent) {
        var r: any = ev.reason;
        show('Something went wrong while loading.\n' + ((r && r.message) || String(r)));
    });
    window.setTimeout(function () {
        try {
            var root = document.getElementById('root');
            if (root && root.children.length === 0 && !document.getElementById('gl-err')) {
                show('رحرحة · الموقع واخد وقت أطول من المعتاد في التحميل. افتح اللينك في سفاري لو فضل كده.\nStill loading — if nothing shows, try opening the link in Safari.');
            }
        } catch (e) { /* ignore */ }
    }, 9000);
})();
