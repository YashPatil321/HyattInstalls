/** Colour schemes for the illustrations. Plain data, so server pages can pick one by key. */

export interface Palette {
  wall: string;
  wallLow: string;
  floor: string;
  line: string;
  body: string;
  bodyShade: string;
  interior: string;
  toe: string;
  counter: string;
  counterEdge: string;
  splash: string;
  hardware: string;
  metal: string;
  appliance: string;
  dark: string;
  hood: string;
  hoodShade: string;
  wood: string;
  woodShade: string;
  ceramic: string;
  pot: string;
  leaf: string;
  accentSoft: string;
  tile: string;
  grout: string;
  niche: string;
  shaker?: boolean;
  /** Wood-grain texture on the cabinet fronts. */
  grain?: boolean;
}

const base = {
  wall: '#f3eee7',
  wallLow: '#ece5db',
  floor: '#e4dacd',
  line: '#d9d0c4',
  toe: '#2b2825',
  metal: '#b9b4ad',
  appliance: '#2f2c29',
  dark: '#2b2825',
  ceramic: '#e6dccd',
  pot: '#c98d6a',
  leaf: '#7f9170',
  accentSoft: '#e9a27a',
  tile: '#f8f6f2',
  grout: '#e2dbd1',
  niche: '#e9e2d8',
};

export const PALETTES = {
  oak: {
    ...base,
    grain: true,
    body: '#dcc6a6',
    bodyShade: '#c8ae8b',
    interior: '#efe6d8',
    counter: '#f7f4ef',
    counterEdge: '#e3ddd3',
    splash: '#efe9e0',
    hardware: '#2a2622',
    hood: '#e4dcd0',
    hoodShade: '#d3c9bb',
    wood: '#cfa97f',
    woodShade: '#b58e64',
  },
  sage: {
    ...base,
    wall: '#f1eee7',
    body: '#a9b5a0',
    bodyShade: '#93a08a',
    interior: '#e9ebe2',
    counter: '#f8f6f2',
    counterEdge: '#e5e1da',
    splash: '#f3efe8',
    hardware: '#b08a4e',
    hood: '#f1ede6',
    hoodShade: '#e1dcd3',
    wood: '#c9a27a',
    woodShade: '#ad875f',
    accentSoft: '#d8b48a',
    tile: '#e6ece2',
    shaker: true,
  },
  midnight: {
    ...base,
    wall: '#ede8e0',
    wallLow: '#e4ddd2',
    body: '#30353b',
    bodyShade: '#23272c',
    interior: '#3a4047',
    counter: '#ece8e1',
    counterEdge: '#d6d0c6',
    splash: '#e6e0d6',
    hardware: '#c7a26a',
    hood: '#30353b',
    hoodShade: '#23272c',
    wood: '#9b7652',
    woodShade: '#7e5d3f',
    accentSoft: '#c7a26a',
    tile: '#3a4148',
    grout: '#2b3036',
    niche: '#2b3036',
  },
  white: {
    ...base,
    wall: '#f4f2ee',
    wallLow: '#ebe8e2',
    body: '#f6f4f0',
    bodyShade: '#e2ddd5',
    interior: '#ece8e1',
    counter: '#3b3633',
    counterEdge: '#2a2623',
    splash: '#eae6df',
    hardware: '#1f1d1b',
    hood: '#f6f4f0',
    hoodShade: '#e2ddd5',
    wood: '#d8bb92',
    woodShade: '#bf9f74',
    accentSoft: '#cfc6b8',
  },
} satisfies Record<string, Palette>;

export type PaletteKey = keyof typeof PALETTES;

export const STYLES: { key: PaletteKey; name: string; mood: string; details: string[] }[] = [
  { key: 'oak', name: 'Warm oak', mood: 'Natural grain, soft light and black pulls. Calm, warm and easy to live with.', details: ['Rift-cut white oak fronts', 'Matte black hardware', 'White quartz top', 'Warm under-cabinet LEDs'] },
  { key: 'sage', name: 'Sage shaker', mood: 'A painted shaker door in muted green with brushed brass. Classic, but not fussy.', details: ['Shaker doors, painted sage', 'Brushed brass pulls', 'Pale marble-look top', 'Zellige-style backsplash'] },
  { key: 'midnight', name: 'Midnight', mood: 'Deep charcoal fronts with brass and a light top. Moody without feeling dark.', details: ['Charcoal matte fronts', 'Aged brass hardware', 'Light stone top', 'Walnut accents'] },
  { key: 'white', name: 'Gallery white', mood: 'Crisp white slab doors with a dark top for contrast. Bright, clean and modern.', details: ['White slab fronts', 'Slim black pulls', 'Dark honed top', 'Oak open shelving'] },
];

/** Lighten (amt > 0) or darken (amt < 0) a hex colour by mixing toward white or black. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
