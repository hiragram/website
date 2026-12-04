import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from '@vercel/og';
import nextEnv from '@next/env';
import opentype from 'opentype.js';
import { normalizeTitle, ogHeight, ogWidth, titleHash } from '../libs/og.mjs';
import { layoutTitle } from './og-title.mjs';

const root = process.cwd();
const outputDir = path.join(root, 'public/og');
const generatedDir = path.join(root, '.generated');
const cacheDir = path.join(root, '.vercel/cache/hiragram-og');
const require = createRequire(import.meta.url);

const element = (type, style, props) => ({ type, props: { ...props, style } });
const fontFamily = 'Noto Serif JP';

const render = async (title, background, font, measure) => {
    const { lines, size } = layoutTitle(title, measure);
    const card = element('div', {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: ogWidth,
        height: ogHeight,
    }, {
        children: [
            element('img', { position: 'absolute', top: 0, left: 0 }, {
                src: background,
                width: ogWidth,
                height: ogHeight,
            }),
            element('div', {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                lineHeight: 1.25,
                color: '#222',
                fontFamily,
                fontSize: size,
                fontWeight: 600,
            }, { children: lines.map((line) => element('div', { whiteSpace: 'pre' }, { children: line })) }),
        ],
    });
    const response = new ImageResponse(card, {
        width: ogWidth,
        height: ogHeight,
        fonts: [{ name: fontFamily, data: font, weight: 600, style: 'normal' }],
    });
    return Buffer.from(await response.arrayBuffer());
};

const isOgPng = (file) => file.length >= 45
    && file.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
    && file.readUInt32BE(16) === ogWidth
    && file.readUInt32BE(20) === ogHeight
    && file.subarray(-12).equals(Buffer.from('0000000049454e44ae426082', 'hex'));

const loadCached = async (filename) => {
    try {
        return isOgPng(await readFile(filename));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        return false;
    }
};

const writeAtomic = async (filename, contents) => {
    const temporary = `${filename}.${process.pid}.tmp`;
    await writeFile(temporary, contents);
    await rename(temporary, filename);
};

const started = Date.now();
nextEnv.loadEnvConfig(root);
const { getAllPosts } = await import('../libs/posts.js');
const [posts, template, font, renderer, layout] = await Promise.all([
    getAllPosts(),
    readFile(path.join(root, 'assets/og/template.png')),
    readFile(path.join(root, 'assets/og/NotoSerifJP-SemiBold.woff')),
    readFile(new URL(import.meta.url)),
    readFile(new URL('./og-title.mjs', import.meta.url)),
]);
const design = createHash('sha256')
    .update(template)
    .update(font)
    .update(renderer)
    .update(layout)
    .update(require('@vercel/og/package.json').version)
    .update(require('opentype.js/package.json').version)
    .digest('hex');
const background = `data:image/png;base64,${template.toString('base64')}`;
await Promise.all([cacheDir, outputDir, generatedDir].map((directory) => mkdir(directory, { recursive: true })));

const manifest = Object.create(null);
let generated = 0;
let reused = 0;
let measure;
for (const post of posts) {
    const id = String(post.id);
    const title = titleHash(post.title);
    const version = createHash('sha256').update(JSON.stringify([id, title, design])).digest('hex');
    const name = /^[a-z\d_-]{1,100}$/i.test(id) ? id : `~${createHash('sha256').update(id).digest('hex')}`;
    const cached = path.join(cacheDir, `${version}.png`);
    if (await loadCached(cached)) {
        reused++;
    } else {
        if (!measure) {
            const parsed = opentype.parse(font.buffer.slice(font.byteOffset, font.byteOffset + font.byteLength));
            measure = (text, size) => parsed.getAdvanceWidth(text, size, { kerning: false });
        }
        const png = await render(normalizeTitle(post.title), background, font, measure);
        if (!isOgPng(png)) throw new Error(`Invalid OGP PNG for post ${id}`);
        await writeAtomic(cached, png);
        generated++;
    }
    await copyFile(cached, path.join(outputDir, `${name}.png`));
    manifest[id] = { name, title, version: version.slice(0, 16) };
}

await writeAtomic(path.join(generatedDir, 'og-manifest.json'), JSON.stringify(manifest));
console.log(`OGP images: ${generated} generated, ${reused} reused (${Date.now() - started} ms)`);
