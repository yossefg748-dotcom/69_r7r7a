#!/usr/bin/env node
// One command that ships the site: build it, put the build on gh-pages, and prove Pages serves it.
// Credentials come from the environment (GIT_USER, GIT_TOKEN) or from a token file whose path is in
// GH_TOKEN_FILE. Nothing is ever printed from them.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const REPO = 'https://github.com/yossefg748-dotcom/69_r7r7a.git';
const PAGES = 'https://69r7r7a.shop/';
const WORK = '.gh-pages';

const token = process.env.GIT_TOKEN || (process.env.GH_TOKEN_FILE && existsSync(process.env.GH_TOKEN_FILE)
    ? readFileSync(process.env.GH_TOKEN_FILE, 'utf8').trim() : '');
const user = process.env.GIT_USER || 'x-access-token';
if (!token) {
    console.error('ship: no credential. Set GIT_TOKEN, or GH_TOKEN_FILE to a file holding the token.');
    process.exit(2);
}

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });

console.log('ship: building');
run('npm', ['run', 'build']);

const assetRefs = (html) => {
    const base = new URL(PAGES);
    const refs = new Set();
    for (const [, raw] of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
        try {
            const u = new URL(raw, base);
            if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) continue;
            if (!u.pathname.includes('/assets/')) continue;
            if (!u.pathname.endsWith('.js') && !u.pathname.endsWith('.css')) continue;
            refs.add(u.href);
        } catch { /* ignore malformed or non-URL attributes */ }
    }
    return [...refs];
};
const assetName = (url) => new URL(url).pathname.split('/').pop();

const rootAssets = assetRefs(readFileSync('dist/index.html', 'utf8'));
if (!rootAssets.length) {
    console.error('ship: dist/index.html has no local JS/CSS asset references');
    process.exit(4);
}
const rootAssetNames = rootAssets.map(assetName);
console.log('ship: root assets', rootAssetNames.join(', '));

// .gh-pages must be its own git clone. If it is not (a checked-in folder, a broken clone),
// `git -C .gh-pages commit` silently resolves to the project repo and force-pushes the source
// tree onto gh-pages, which took the live site down once. Always prove the git dir first.
const gitDirOk = () => {
    if (!existsSync(join(WORK, '.git'))) return false;
    try {
        const gd = execFileSync('git', ['-C', WORK, 'rev-parse', '--git-dir']).toString().trim();
        return /(^|\.\/)gh-pages\/\.git$/.test(gd) || gd === '.git';
    } catch { return false; }
};
if (!gitDirOk()) {
    console.log('ship: cloning gh-pages worktree fresh');
    rmSync(WORK, { recursive: true, force: true });
    run('git', ['clone', '--branch', 'gh-pages', '--single-branch', REPO, WORK]);
}
if (!gitDirOk()) {
    console.error('ship: .gh-pages is not its own git repo - refusing to commit');
    process.exit(3);
}
// empty the worktree but keep its .git: deleting the clone would make git fall back to the
// project repo and commit the source tree onto gh-pages
for (const f of readdirSync(WORK)) if (f !== '.git') rmSync(join(WORK, f), { recursive: true, force: true });
cpSync('dist', WORK, { recursive: true });

const cred = `credential.helper=!f() { echo username=${user}; echo password=${token}; }; f`;
const git = (args) => run('git', ['-C', WORK, ...args]);
git(['add', '-A']);
try { git(['-c', 'user.email=agent@instinct', '-c', 'user.name=Instinct', 'commit', '-m', `site build ${rootAssetNames.join(' ')}`]); }
catch { console.log('ship: nothing new to commit'); }
run('git', ['-C', WORK, '-c', cred, 'push', '-f', REPO, 'HEAD:refs/heads/gh-pages']);

const httpCode = (url) => {
    try {
        return execFileSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', url], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch { return '000'; }
};
const readUrl = (url) => {
    try { return execFileSync('curl', ['-fsS', url], { stdio: ['ignore', 'pipe', 'ignore'] }).toString(); }
    catch { return ''; }
};

console.log('ship: waiting for Pages root assets', rootAssetNames.join(', '));
let ok = false;
for (let i = 0; i < 20 && !ok; i++) {
    const html = readUrl(PAGES);
    const liveAssets = assetRefs(html);
    const currentRefs = rootAssets.every((url) => liveAssets.includes(url));
    const assetsOK = liveAssets.length > 0 && liveAssets.every((url) => httpCode(url) === '200');
    ok = currentRefs && assetsOK;
    if (!ok) execFileSync('sleep', ['6']);
}
const code = httpCode(PAGES);
console.log(`ship: ${ok ? 'Pages serves the current root assets' : 'Pages has NOT caught up yet'} (status ${code}) — ${PAGES}`);
process.exit(ok ? 0 : 1);
