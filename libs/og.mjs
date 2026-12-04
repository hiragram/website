import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const ogWidth = 1200;
export const ogHeight = 630;

export const normalizeTitle = (title) => String(title).normalize('NFC').replace(/\s+/gu, ' ').trim();
export const titleHash = (title) => createHash('sha256').update(normalizeTitle(title)).digest('hex');

export const readOgManifest = () => {
    try {
        return JSON.parse(readFileSync(path.join(process.cwd(), '.generated/og-manifest.json'), 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        return {};
    }
};

export const getOgImage = (manifest, post) => {
    if (!Object.hasOwn(manifest, post.id)) return null;
    const entry = manifest[post.id];
    if (entry.title !== titleHash(post.title)) return null;

    const origin = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : 'https://hiragram.app';
    return `${origin}/og/${entry.name}.png?v=${entry.version}`;
};
