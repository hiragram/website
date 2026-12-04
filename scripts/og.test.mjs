import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import opentype from 'opentype.js';
import { getOgImage, titleHash } from '../libs/og.mjs';
import { layoutTitle } from './og-title.mjs';

const file = readFileSync(new URL('../assets/og/NotoSerifJP-SemiBold.woff', import.meta.url));
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const measure = (text, size) => font.getAdvanceWidth(text, size, { kerning: false });

test('lays out a short title on one line', () => {
    assert.deepEqual(layoutTitle('就職しました', measure), { lines: ['就職しました'], size: 76 });
});

test('balances a real long title without orphan lines or breaking identifier words', () => {
    const title = 'claude-code-actionの設定でsettings.json側にmcp__github_inline_comment__create_inline_commentを許可してもMCPサーバーが起動しない件を調べた';
    const { lines, size } = layoutTitle(title, measure);

    assert.equal(lines.join(''), title);
    assert.equal(lines.length, 4);
    assert.ok(lines.every((line) => line.length > 1 && measure(line, size) <= 980));
    assert.ok(lines.some((line) => line.includes('create_inline_comment')));
    assert.ok(lines.some((line) => line.endsWith('comment__')));
});

test('uses the same versioned image only for the current title', () => {
    const id = 'article';
    const title = '就職 しました';
    const manifest = { article: { name: id, title: titleHash(title), version: 'abc123' } };

    assert.match(getOgImage(manifest, { id, title: ' 就職　しました ' }), /^https:\/\/[^/]+\/og\/article\.png\?v=abc123$/);
    assert.equal(getOgImage(manifest, { id, title: '改題しました' }), null);
    assert.equal(getOgImage(manifest, { id: 'new-post', title }), null);
});
