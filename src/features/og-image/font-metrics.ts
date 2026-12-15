/*
 * Satori (next/og) draws the glyphs of a word with the font's kerning but lays
 * the word out at its unkerned width, so the next word or color run starts too
 * far right. The OG image corrects each box with these metrics, read from the
 * same TrueType file it hands to Satori. Values are in em.
 */
export type FontMetrics = {
  advance: (char: string) => number;
  kerning: (left: string, right: string) => number;
};

const PAIR_ADJUSTMENT = 2;
const EXTENSION = 9;
const X_ADVANCE = 0x4;

export function readFontMetrics(font: Uint8Array): FontMetrics {
  const view = new DataView(font.buffer, font.byteOffset, font.byteLength);
  const u16 = (offset: number) => view.getUint16(offset);
  const i16 = (offset: number) => view.getInt16(offset);
  const u32 = (offset: number) => view.getUint32(offset);
  const tag = (offset: number) => String.fromCharCode(...font.subarray(offset, offset + 4));

  const tables = new Map<string, number>();
  for (let i = 0; i < u16(4); i++) tables.set(tag(12 + i * 16), u32(12 + i * 16 + 8));
  const table = (name: string) => {
    const offset = tables.get(name);
    if (offset === undefined) throw new Error(`font: no ${name} table`);
    return offset;
  };

  const unitsPerEm = u16(table('head') + 18);

  const cmap = table('cmap');
  const charMap = Array.from(
    { length: u16(cmap + 2) },
    (_, i) => cmap + u32(cmap + 8 + i * 8),
  ).find((subtable) => u16(subtable) === 4);
  if (charMap === undefined) throw new Error('font: no format 4 cmap');
  const segments = u16(charMap + 6) / 2;
  const ends = charMap + 14;
  const starts = ends + segments * 2 + 2;
  const deltas = starts + segments * 2;
  const rangeOffsets = deltas + segments * 2;

  function glyphId(char: string) {
    const code = char.codePointAt(0) ?? 0;
    for (let s = 0; s < segments; s++) {
      if (code > u16(ends + s * 2)) continue;
      const start = u16(starts + s * 2);
      if (code < start) return 0;
      const rangeOffset = u16(rangeOffsets + s * 2);
      if (rangeOffset === 0) return (code + u16(deltas + s * 2)) & 0xffff;
      const glyph = u16(rangeOffsets + s * 2 + rangeOffset + (code - start) * 2);
      return glyph === 0 ? 0 : (glyph + u16(deltas + s * 2)) & 0xffff;
    }
    return 0;
  }

  const metricsCount = u16(table('hhea') + 34);
  const hmtx = table('hmtx');
  const advance = (glyph: number) => u16(hmtx + Math.min(glyph, metricsCount - 1) * 4);

  function coverageIndex(coverage: number, glyph: number) {
    const count = u16(coverage + 2);
    for (let i = 0; i < count; i++) {
      if (u16(coverage) === 1) {
        if (u16(coverage + 4 + i * 2) === glyph) return i;
      } else {
        const range = coverage + 4 + i * 6;
        if (glyph >= u16(range) && glyph <= u16(range + 2))
          return u16(range + 4) + glyph - u16(range);
      }
    }
    return -1;
  }

  function glyphClass(classDef: number, glyph: number) {
    if (u16(classDef) === 1) {
      const first = u16(classDef + 2);
      const inRange = glyph >= first && glyph < first + u16(classDef + 4);
      return inRange ? u16(classDef + 6 + (glyph - first) * 2) : 0;
    }
    for (let i = 0; i < u16(classDef + 2); i++) {
      const range = classDef + 4 + i * 6;
      if (glyph >= u16(range) && glyph <= u16(range + 2)) return u16(range + 4);
    }
    return 0;
  }

  // A value record holds one int16 per bit set in its format, in bit order.
  const valueSize = (format: number) => (format.toString(2).match(/1/g)?.length ?? 0) * 2;
  const xAdvance = (record: number, format: number) =>
    format & X_ADVANCE ? i16(record + valueSize(format & (X_ADVANCE - 1))) : 0;

  /* undefined: this subtable doesn't apply, the next one in the lookup may. */
  function pairAdjustment(subtable: number, left: number, right: number) {
    const index = coverageIndex(subtable + u16(subtable + 2), left);
    if (index < 0) return undefined;
    const format1 = u16(subtable + 4);
    const format2 = u16(subtable + 6);
    if (u16(subtable) === 1) {
      const pairSet = subtable + u16(subtable + 10 + index * 2);
      const recordSize = 2 + valueSize(format1) + valueSize(format2);
      for (let i = 0; i < u16(pairSet); i++) {
        const record = pairSet + 2 + i * recordSize;
        if (u16(record) === right) return xAdvance(record + 2, format1);
      }
      return undefined;
    }
    const class1 = glyphClass(subtable + u16(subtable + 8), left);
    const class2 = glyphClass(subtable + u16(subtable + 10), right);
    const recordSize = valueSize(format1) + valueSize(format2);
    return xAdvance(subtable + 16 + (class1 * u16(subtable + 14) + class2) * recordSize, format1);
  }

  const gpos = table('GPOS');
  const featureList = gpos + u16(gpos + 6);
  const lookupList = gpos + u16(gpos + 8);
  const kernLookups = new Set<number>();
  for (let i = 0; i < u16(featureList); i++) {
    const record = featureList + 2 + i * 6;
    if (tag(record) !== 'kern') continue;
    const feature = featureList + u16(record + 4);
    for (let j = 0; j < u16(feature + 2); j++) kernLookups.add(u16(feature + 4 + j * 2));
  }
  const pairLookups = [...kernLookups].flatMap((index) => {
    const lookup = lookupList + u16(lookupList + 2 + index * 2);
    const subtables = Array.from(
      { length: u16(lookup + 4) },
      (_, i) => lookup + u16(lookup + 6 + i * 2),
    );
    if (u16(lookup) === PAIR_ADJUSTMENT) return [subtables];
    if (u16(lookup) !== EXTENSION) return [];
    const extended = subtables.filter((subtable) => u16(subtable + 2) === PAIR_ADJUSTMENT);
    return extended.length > 0 ? [extended.map((subtable) => subtable + u32(subtable + 4))] : [];
  });

  return {
    advance: (char) => advance(glyphId(char)) / unitsPerEm,
    kerning(left, right) {
      const [first, second] = [glyphId(left), glyphId(right)];
      let total = 0;
      for (const subtables of pairLookups) {
        for (const subtable of subtables) {
          const value = pairAdjustment(subtable, first, second);
          if (value !== undefined) {
            total += value;
            break;
          }
        }
      }
      return total / unitsPerEm;
    },
  };
}
