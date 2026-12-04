const graphemes = new Intl.Segmenter('ja', { granularity: 'grapheme' });
const words = new Intl.Segmenter('ja', { granularity: 'word' });
const technical = /^[\p{Script=Latin}\p{Number}_./:+-]$/u;
const separator = /^[_./:+-]$/u;
const closing = /^[、。，．！？：；）」』】〉》!?)]$/u;
const opening = /^[（「『【〈《(]$/u;
const maxWidth = 980;

const findLines = (title, measure, size) => {
    const chars = [...graphemes.segment(title)];
    const wordStarts = new Set([...words.segment(title)].map(({ index }) => index));
    const widths = [0];
    for (const { segment } of chars) widths.push(widths.at(-1) + measure(segment, size));

    const breaks = [0];
    for (let i = 1; i < chars.length; i++) {
        const before = chars[i - 1].segment;
        const after = chars[i].segment;
        if (after === ' ' || closing.test(after) || opening.test(before)) continue;
        if (technical.test(before) && technical.test(after) && (!separator.test(before) || separator.test(after))) continue;
        breaks.push(i);
    }
    breaks.push(chars.length);

    for (let count = 1; count <= 4; count++) {
        const target = widths.at(-1) / count;
        let previous = new Map([[0, { cost: 0, lines: [] }]]);
        for (let row = 0; row < count; row++) {
            const next = new Map();
            for (const end of breaks.slice(1)) {
                const trimmedEnd = chars[end - 1].segment === ' ' ? end - 1 : end;
                for (const [start, state] of previous) {
                    if (trimmedEnd - start < (count > 1 ? 2 : 1)) continue;
                    const width = widths[trimmedEnd] - widths[start];
                    if (width > maxWidth) continue;
                    const atWord = end === chars.length || wordStarts.has(chars[end].index);
                    const cost = state.cost + (width - target) ** 2 + (atWord ? 0 : 1700);
                    if (cost >= (next.get(end)?.cost ?? Infinity)) continue;
                    const line = title.slice(chars[start].index, chars[trimmedEnd]?.index ?? title.length);
                    next.set(end, { cost, lines: [...state.lines, line] });
                }
            }
            previous = next;
        }
        const result = previous.get(chars.length);
        if (result) return result.lines;
    }
    return null;
};

export const layoutTitle = (title, measure) => {
    const chars = [...graphemes.segment(title)].map(({ segment }) => segment);
    if (!chars.length) return { lines: [], size: 76 };
    const base = chars.length <= 24 ? 76 : chars.length <= 47 ? 60 : 50;
    const sizes = [base, 46, 42, 38];
    if (chars.length <= 240) {
        for (const size of sizes) {
            const lines = findLines(title, measure, size);
            if (lines) return { lines, size };
        }
    }
    let low = 0;
    let high = Math.min(chars.length - 1, 240);
    let best = ['…'];
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const lines = findLines(`${chars.slice(0, mid).join('').trimEnd()}…`, measure, 38);
        if (lines) {
            best = lines;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return { lines: best, size: 38 };
};
