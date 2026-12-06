/**
 * What SmartHome Residential does, the stages of the lead pipeline, and the shapes the
 * site, the dashboard and the API share. Pure data: safe in the browser.
 */

export const BUSINESS = {
  name: 'SmartHome Residential',
  short: 'SmartHome',
  tagline: 'Kitchens, cabinets & bathrooms — installed right the first time.',
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || '',
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || '',
  area: process.env.NEXT_PUBLIC_SERVICE_AREA || 'San Diego County & North County',
  license: process.env.NEXT_PUBLIC_LICENSE_NO || '',
  partner: 'SolidHauz',
  partnerUrl: 'https://solidhauz.com',
};

export interface Service {
  key: string;
  title: string;
  short: string;
  blurb: string;
  long: string;
  points: string[];
  group: 'install' | 'bath';
  /** Inspiration shown on the service page, each drawn in one of the illustration palettes. */
  ideas: { title: string; body: string; palette: 'oak' | 'sage' | 'midnight' | 'white'; tweak?: Record<string, string> }[];
}

export const SERVICES: Service[] = [
  {
    key: 'kitchen-installation',
    title: 'Kitchen installation',
    short: 'Kitchens',
    blurb: 'Full kitchen installs. Cabinets set plumb and level, fillers scribed tight, and panels, crown and hardware adjusted.',
    long: 'A kitchen is only as good as its install. We set every box plumb, level and in plane, scribe fillers and panels to the walls you actually have, and adjust every door and drawer until the reveals run straight down the whole run. Demo, layout, set, trim-out and final adjustment are all done by one crew.',
    points: ['Demo & haul-away', 'Layout from your plan', 'Cabinet set & leveling', 'Panels, fillers & crown', 'Hardware & door alignment', 'Final walkthrough'],
    group: 'install',
    ideas: [
      { title: 'Wood that warms the room', body: 'Oak fronts, black pulls and lights under the uppers. It feels finished without trying.', palette: 'oak' },
      { title: 'A painted classic', body: 'Shaker doors in soft sage with brushed brass. Timeless, and kind to fingerprints.', palette: 'sage' },
      { title: 'Go dark', body: 'Charcoal fronts under a light stone top. Bold, and the counter really stands out.', palette: 'midnight' },
    ],
  },
  {
    key: 'cabinet-installation',
    title: 'Cabinet installation',
    short: 'Cabinets',
    blurb: 'Laundry rooms, garages, offices and pantries. Frameless or face-frame cabinets, flat-pack or assembled, set straight and secure on the wall.',
    long: 'Frameless European boxes, face-frame, RTA flat-pack or fully assembled: we assemble, hang and adjust them all. Uppers go into studs on a ledger, bases get leveled off the high point, and every soft-close hinge and slide is tuned before we leave.',
    points: ['Frameless & face-frame', 'Flat-pack assembly', 'Uppers, talls & islands', 'Scribing to uneven walls', 'Soft-close adjustment', 'Garage & laundry systems'],
    group: 'install',
    ideas: [
      { title: 'A laundry room that works', body: 'Uppers over the machines, a counter for folding and a rod for hanging shirts.', palette: 'oak' },
      { title: 'Utility, but pretty', body: 'Painted doors and brass pulls make a work room feel like part of the house.', palette: 'sage' },
      { title: 'Tough for the garage', body: 'Dark, durable fronts with a light worktop for a garage, mudroom or shop.', palette: 'midnight' },
    ],
  },
  {
    key: 'floating-shelves',
    title: 'Floating shelves',
    short: 'Floating shelves',
    blurb: 'Clean shelves with no visible brackets. Anchored into studs or blocking and rated for dishes, books and decor.',
    long: 'Floating shelves only look effortless when the hard part is hidden. We locate studs or add blocking, set concealed steel brackets dead level, and sleeve the shelf so it sits tight to the wall with no droop. We can also prep for under-shelf LED channels.',
    points: ['Hidden steel brackets', 'Stud & blocking anchoring', 'Laser-level alignment', 'LED channel prep', 'Kitchen, bath & living'],
    group: 'install',
    ideas: [
      { title: 'Lit from below', body: 'A warm LED strip under each shelf turns everyday dishes into a display.', palette: 'oak' },
      { title: 'Match your cabinets', body: 'Shelves in the same finish as your doors so the wall reads as one design.', palette: 'sage', tweak: { wood: '#a9b5a0', woodShade: '#8f9c86', wall: '#eef0e9', wallLow: '#e3e7dd' } },
      { title: 'Warm wood, dark wall', body: 'Walnut-toned shelves against a deep wall make the objects on them glow.', palette: 'midnight', tweak: { wall: '#3b4046', wallLow: '#33383d', wood: '#a57b52', woodShade: '#835f3c', line: '#4a5057' } },
    ],
  },
  {
    key: 'bathroom-vanities',
    title: 'Bathroom vanities',
    short: 'Vanities',
    blurb: 'Floating or floor-standing vanities. We set the top and sink, reconnect the plumbing and seal it.',
    long: 'Wall-hung vanities need real backing and freestanding ones need a level floor. We handle both, set stone or solid-surface tops, mount the sinks and faucets, reconnect supply and drain, and caulk and seal everything so it is ready to use the same day.',
    points: ['Wall-hung & freestanding', 'Top & sink setting', 'Faucet & drain hookup', 'Mirror & lighting mount', 'Same-day ready'],
    group: 'bath',
    ideas: [
      { title: 'Float it', body: 'A wall-hung vanity with light underneath makes a small bath feel bigger.', palette: 'oak' },
      { title: 'Soft green and brass', body: 'A painted vanity with brass taps and a round mirror. Calm and classic.', palette: 'sage' },
      { title: 'Spa after dark', body: 'Dark fronts, warm sconces and a lit mirror for a bathroom that unwinds you.', palette: 'midnight' },
    ],
  },
  {
    key: 'entertainment-centers',
    title: 'Entertainment centers',
    short: 'Media walls',
    blurb: 'Living room media walls and built-ins. TV mounted, cables hidden and everything lined up.',
    long: 'Media walls, fireplace surrounds and living-room built-ins installed as one piece. We mount the TV, run power and low-voltage in-wall where code allows, and line up the cabinetry, shelving and panels so the whole wall reads as one clean unit.',
    points: ['Built-in media walls', 'TV mounting', 'In-wall cable routing', 'Fireplace surrounds', 'Floating consoles'],
    group: 'install',
    ideas: [
      { title: 'A slatted wood wall', body: 'Vertical slats behind the TV hide the cables and warm up the whole room.', palette: 'oak' },
      { title: 'Built-ins either side', body: 'Open shelves for books and objects, with closed storage below.', palette: 'sage' },
      { title: 'Dark and cinematic', body: 'Charcoal cabinetry that disappears when the lights go down.', palette: 'midnight' },
    ],
  },
  {
    key: 'tile',
    title: 'Tile & backsplash',
    short: 'Tile',
    blurb: 'Showers, floors and backsplashes laid on a waterproofed, flat substrate, with tight, even grout lines.',
    long: 'Good tile starts with what goes under it. We flatten and waterproof the substrate, plan the layout so cuts land where they should, and set large-format, mosaic or subway tile with tight, consistent joints. Shower walls, pans, floors and kitchen backsplashes.',
    points: ['Shower walls & pans', 'Floors & large format', 'Kitchen backsplash', 'Waterproofing systems', 'Niches & benches'],
    group: 'bath',
    ideas: [
      { title: 'Classic subway', body: 'Offset white tile with tight, even joints. It never goes out of style.', palette: 'oak' },
      { title: 'A hint of color', body: 'Muted green tile with light grout feels fresh but still calm.', palette: 'sage' },
      { title: 'Deep and seamless', body: 'Dark tile with matching grout for a moody, uninterrupted wall.', palette: 'midnight' },
    ],
  },
  {
    key: 'bathroom-renovation',
    title: 'Full bathroom renovation',
    short: 'Bath remodels',
    blurb: 'Down to the studs and back. Layout, plumbing, waterproofing, tile, vanity, glass and fixtures, managed start to finish.',
    long: 'One crew from demo to the final walkthrough: layout changes, plumbing, waterproofing, tile, vanity, glass, lighting and paint. You get a clear scope and price up front, a schedule you can plan around, and a bathroom that is built to last.',
    points: ['Demo to finish', 'Tub-to-shower conversions', 'Plumbing & fixtures', 'Waterproofing & tile', 'Glass, paint & trim', 'One point of contact'],
    group: 'bath',
    ideas: [
      { title: 'Curbless and open', body: 'A walk-in shower with no curb is easier to clean and easier to use.', palette: 'oak' },
      { title: 'Muted and natural', body: 'Soft green tile, brass fixtures and warm wood for a bath that feels gentle.', palette: 'sage' },
      { title: 'Dark and warm', body: 'Deep tile, a lit mirror and brass for a bathroom with real presence.', palette: 'midnight' },
    ],
  },
  {
    key: 'closets-built-ins',
    title: 'Closets & built-ins',
    short: 'Built-ins',
    blurb: 'Closet systems, mudroom lockers, window seats and wall units fitted to the room.',
    long: 'Reach-in and walk-in closet systems, mudroom lockers, window seats, office wall units and pantry systems. Each one is scribed to the room, so it looks built-in instead of added later.',
    points: ['Walk-in & reach-in closets', 'Mudroom lockers', 'Window seats', 'Office wall units', 'Pantry systems'],
    group: 'install',
    ideas: [
      { title: 'See everything', body: 'LED strips at the top of each bay, so you can actually see what you own.', palette: 'oak' },
      { title: 'A painted built-in', body: 'Shaker-style doors and drawers make a closet feel like furniture.', palette: 'sage' },
      { title: 'Dark and tailored', body: 'Charcoal interiors with brass rails, like a boutique.', palette: 'midnight' },
    ],
  },
];

export const SERVICE_KEYS = SERVICES.map((s) => s.key);
export const serviceByKey = (k: string | null | undefined) => SERVICES.find((s) => s.key === k) ?? null;
export const serviceLabel = (k: string | null | undefined) => serviceByKey(k)?.title ?? (k || 'General inquiry');

export const STAGES = [
  { key: 'new', label: 'New', hint: 'Reach out today' },
  { key: 'contacted', label: 'Contacted', hint: 'Next step set' },
  { key: 'site_visit', label: 'Site visit', hint: 'Measure booked' },
  { key: 'quoted', label: 'Quoted', hint: 'Waiting on a yes' },
  { key: 'scheduled', label: 'Scheduled', hint: 'Won, on the calendar' },
  { key: 'completed', label: 'Completed', hint: 'Job done' },
  { key: 'lost', label: 'Lost', hint: 'Not moving forward' },
] as const;

export type Stage = (typeof STAGES)[number]['key'];
export const STAGE_KEYS = STAGES.map((s) => s.key) as Stage[];
export const isStage = (s: unknown): s is Stage => typeof s === 'string' && (STAGE_KEYS as string[]).includes(s);
export const stageLabel = (s: string) => STAGES.find((x) => x.key === s)?.label ?? s;
export const OPEN_STAGES: Stage[] = ['new', 'contacted', 'site_visit', 'quoted'];

export type Source = 'website' | 'solidhauz' | 'manual';
export const SOURCE_LABEL: Record<Source, string> = { website: 'Website', solidhauz: 'SolidHauz', manual: 'Added' };

export interface Lead {
  id: string;
  source: Source;
  stage: Stage;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  zip: string | null;
  service: string | null;
  message: string | null;
  timeline: string | null;
  value_cents: number | null;
  scheduled_at: string | null;
  lost_reason: string | null;
  /** The SolidHauz lead this came from, when SolidHauz sent it. */
  external_id: string | null;
  external_note: string | null;
  created_at: string;
  updated_at: string;
  last_activity_at: string;
}

export interface LeadEvent {
  id: string;
  lead_id: string;
  kind: 'created' | 'stage' | 'note' | 'update' | 'quote';
  body: string | null;
  actor: string | null;
  created_at: string;
}

export const QUOTE_STATUSES = ['draft', 'sent', 'viewed', 'accepted', 'declined'] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export interface QuoteItem {
  description: string;
  qty: number;
  unit_cents: number;
}

export interface Quote {
  id: string;
  number: string;
  lead_id: string;
  token: string;
  status: QuoteStatus;
  title: string;
  items: QuoteItem[];
  /** Sales tax in basis points (775 = 7.75%), on taxable materials if any. Usually 0 for labor. */
  tax_bps: number;
  deposit_pct: number;
  notes: string | null;
  terms: string | null;
  valid_until: string | null;
  sent_at: string | null;
  viewed_at: string | null;
  accepted_at: string | null;
  accepted_name: string | null;
  declined_at: string | null;
  decline_reason: string | null;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_TERMS =
  'Price covers the labor and materials listed above. Work that is hidden or not shown at the walkthrough (rot, out-of-code plumbing or electrical, out-of-level floors past 1/4") is quoted separately before we go ahead. A deposit holds your date; the balance is due on completion. Workmanship is guaranteed for 1 year.';

export function quoteTotals(q: Pick<Quote, 'items' | 'tax_bps' | 'deposit_pct'>) {
  const subtotal = q.items.reduce((s, i) => s + Math.round(i.qty * i.unit_cents), 0);
  const tax = Math.round((subtotal * q.tax_bps) / 10000);
  const total = subtotal + tax;
  const deposit = Math.round((total * q.deposit_pct) / 100);
  return { subtotal, tax, total, deposit };
}

export const money = (cents: number | null | undefined, opts: { exact?: boolean } = {}) =>
  cents == null
    ? '—'
    : (cents / 100).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: opts.exact ? 2 : 0,
        maximumFractionDigits: opts.exact ? 2 : 0,
      });

export function pipelineTotals(leads: Pick<Lead, 'stage' | 'value_cents' | 'source'>[]) {
  const open = leads.filter((l) => OPEN_STAGES.includes(l.stage));
  const won = leads.filter((l) => l.stage === 'scheduled' || l.stage === 'completed');
  const decided = won.length + leads.filter((l) => l.stage === 'lost').length;
  return {
    total: leads.length,
    open: open.length,
    fresh: leads.filter((l) => l.stage === 'new').length,
    fromPartner: leads.filter((l) => l.source === 'solidhauz').length,
    openValue: open.reduce((s, l) => s + (l.value_cents ?? 0), 0),
    wonValue: won.reduce((s, l) => s + (l.value_cents ?? 0), 0),
    winRate: decided ? Math.round((won.length / decided) * 100) : null,
  };
}
