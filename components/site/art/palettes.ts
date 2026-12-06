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
  /** A deep wall colour: window light is warmer and softer on it. */
  dim?: boolean;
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


/**
 * Signature looks: each service gets its own bold colour story so the grid of
 * illustrations reads like a set of styled rooms rather than one beige room.
 */
export const SIGNATURE = {
  forest: {
    ...base,
    wall: '#f1e8dc', wallLow: '#e7dccd', floor: '#d6bd9b', line: '#d3c6b4',
    body: '#2f4b40', bodyShade: '#223a31', interior: '#e9e2d6', grain: false,
    counter: '#f8f6f2', counterEdge: '#dcd6cc', splash: '#ece4d7',
    hardware: '#c9a063', hood: '#ebe2d5', hoodShade: '#d9cdbd',
    wood: '#c79d6f', woodShade: '#a77e53', accentSoft: '#e0874f', leaf: '#6f8c5e',
  },
  harbor: {
    ...base,
    wall: '#f2ede5', wallLow: '#e8e1d6', floor: '#d3bb99', line: '#d6cbbb',
    body: '#6f8fa9', bodyShade: '#5a7a94', interior: '#e6ebee', shaker: true,
    counter: '#dcbc8f', counterEdge: '#bf9c6f', splash: '#eef0ef',
    hardware: '#c49a5a', hood: '#eee8df', hoodShade: '#ddd5c9',
    wood: '#cfa577', woodShade: '#b08659', accentSoft: '#e8855a',
  },
  clay: {
    ...base,
    wall: '#cf8462', wallLow: '#bd7253', floor: '#c9a582', line: '#b06a4c', dim: true,
    body: '#e9dccb', bodyShade: '#d5c4ae', interior: '#f2e9dc',
    counter: '#f6f2ec', counterEdge: '#ddd5ca', splash: '#ead9c7',
    hardware: '#2a2622', hood: '#e9dccb', hoodShade: '#d5c4ae',
    wood: '#7f5638', woodShade: '#5a3b25', grain: true,
    ceramic: '#f3ece2', accentSoft: '#2f4b40', leaf: '#5f7f4f', pot: '#efe6da',
  },
  emerald: {
    ...base,
    wall: '#ece4d9', wallLow: '#e2d8ca', floor: '#cfb595', line: '#244a41',
    body: '#8d603d', bodyShade: '#6c4729', interior: '#efe4d4', grain: true,
    counter: '#f6f3ee', counterEdge: '#dbd4c9', splash: '#2f5f55',
    hardware: '#caa064', hood: '#ece4d9', hoodShade: '#d8cdbd',
    wood: '#a8774c', woodShade: '#7d5534', ceramic: '#efe8dd', accentSoft: '#e9a15c',
  },
  olive: {
    ...base,
    wall: '#5b6550', wallLow: '#4c5543', floor: '#c4a888', line: '#434b3a', dim: true,
    body: '#eee7dc', bodyShade: '#d8cebf', interior: '#f6f1e9',
    counter: '#f4f0ea', counterEdge: '#dcd4c8', splash: '#e8e0d4',
    hardware: '#2a2622', hood: '#eee7dc', hoodShade: '#d8cebf',
    wood: '#a06f47', woodShade: '#4a3020', ceramic: '#efe6d8', accentSoft: '#e3a24c', leaf: '#86a070',
  },
  zellige: {
    ...base,
    wall: '#efe9e0', wallLow: '#e6ded2', floor: '#d5bf9f', line: '#d3c8b8',
    body: '#e9e1d4', bodyShade: '#d3c8b7', interior: '#efe8dd',
    counter: '#f7f4ef', counterEdge: '#ddd6cc', splash: '#e6dfd3',
    hardware: '#2a2622', hood: '#e9e1d4', hoodShade: '#d3c8b7',
    wood: '#c79d6f', woodShade: '#a77e53',
    tile: '#3f8b86', grout: '#e4ddd1', niche: '#2c6764', accentSoft: '#eba25c',
  },
  blush: {
    ...base,
    wall: '#f4ede7', wallLow: '#ebe1d8', floor: '#d7c0a2', line: '#dcc7ba',
    body: '#8ea58b', bodyShade: '#788f75', interior: '#eef0e8', shaker: false,
    counter: '#f8f6f2', counterEdge: '#e0d9cf', splash: '#f1e4dc',
    hardware: '#b98f4e', hood: '#f4ede7', hoodShade: '#e2d6cb',
    wood: '#c9a27a', woodShade: '#ad875f',
    tile: '#efd6c9', grout: '#faf6f2', niche: '#e3c3b3', accentSoft: '#d9774a',
  },
  walnut: {
    ...base,
    wall: '#cdd3c2', wallLow: '#bfc6b2', floor: '#cfb391', line: '#aab296',
    body: '#7b5539', bodyShade: '#5e3f29', interior: '#f2e8da', grain: true,
    counter: '#f4efe8', counterEdge: '#dcd3c6', splash: '#e8e0d4',
    hardware: '#caa064', metal: '#c9a56d', hood: '#e8e0d4', hoodShade: '#d6cbbb',
    wood: '#9a6a44', woodShade: '#6f4a2e', accentSoft: '#d9774a',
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
