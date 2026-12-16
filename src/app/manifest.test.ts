import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from './manifest';

// A PNG's width and height are the two big-endian 32-bit words after the IHDR tag.
function pngSize(publicPath: string) {
  const png = readFileSync(join(process.cwd(), 'public', publicPath));
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

describe('web manifest', () => {
  it('names the site and uses the page background for the splash and the theme', () => {
    expect(manifest()).toMatchObject({
      name: 'Victor Algranti',
      short_name: 'Victor Algranti',
      start_url: '/',
      background_color: '#0a0b10',
      theme_color: '#0a0b10',
    });
  });

  it('lists the 192px and 512px icons, each file in public/ at its declared size', () => {
    const icons = manifest().icons ?? [];
    expect(icons.map((icon) => icon.sizes)).toEqual(['192x192', '512x512']);
    for (const icon of icons) {
      expect(icon.type).toBe('image/png');
      expect(pngSize(icon.src)).toBe(icon.sizes);
    }
  });
});
