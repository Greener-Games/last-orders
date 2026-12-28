// Builds content/packs/*.md (Obsidian-friendly source) into src/content/packs.json.
// Fails on any content-policy breach, so a bad pack can't reach the app.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'content/packs');
const outFile = join(root, 'src/content/packs.json');

const MIN_CARDS = 50;
const MAX_DRINK = 3;
const TYPES = ['prompt', 'target', 'duel', 'rule', 'timer', 'vote'];
const PLACEHOLDERS = {
  solo: ['p1', 'p2', 'p3', 'anyone'],
  team: ['p1', 'p2', 'p3', 'anyone', 'teammate'],
};
const ARTS = ['badger', 'rooster', 'fox', 'owl', 'monkey', 'magpie'];
const MIN_QUIPS = 5;
const pubsDir = join(root, 'public/pubs');
// Sign size from docs/ART_GUIDE.md: the whole generation resized, never cropped.
const SIGN_SIZE = { width: 600, height: 804 };

/** Reads a WebP's pixel size from its header, so art can be checked without an image library. */
function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP')
    return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8 ')
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8X')
    return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  return null;
}

/** Checks a pub's sign and painting exist and the sign matches the shared template size. */
function checkArt(art, errors) {
  for (const kind of ['sign', 'paint']) {
    if (!existsSync(join(pubsDir, `${art}-${kind}.webp`)))
      errors.push(`missing public/pubs/${art}-${kind}.webp (see docs/ART_GUIDE.md)`);
  }
  const sign = join(pubsDir, `${art}-sign.webp`);
  if (!existsSync(sign)) return;
  const size = webpSize(readFileSync(sign));
  if (!size || size.width !== SIGN_SIZE.width || size.height !== SIGN_SIZE.height)
    errors.push(
      `${art}-sign.webp must be ${SIGN_SIZE.width}x${SIGN_SIZE.height}, is ${size ? `${size.width}x${size.height}` : 'unreadable'} (see docs/ART_GUIDE.md)`,
    );
}

function parseFrontmatter(text, file) {
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const meta = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const raw = line.slice(idx + 1).trim();
    if (raw === 'true' || raw === 'false') meta[key] = raw === 'true';
    else if (/^\d+$/.test(raw)) meta[key] = Number(raw);
    else meta[key] = raw;
  }
  return meta;
}

function parseCards(text) {
  const cards = [];
  for (const line of text.split('\n')) {
    if (!/^\|\s*[a-z]+\.\d+\s*\|/.test(line)) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    const [id, type, intensity, minPlayers, drinkUnits, life, sec, ...rest] = cells;
    const card = {
      id,
      type,
      intensity: Number(intensity),
      minPlayers: Number(minPlayers),
      drinkUnits: Number(drinkUnits),
      text: rest.join('|'),
    };
    if (life !== '-') card.expiresAfter = Number(life);
    if (sec !== '-') card.duration = Number(sec);
    cards.push(card);
  }
  return cards;
}

function parseQuips(text) {
  const section = text.split(/^## Landlord lines\s*$/m)[1] ?? '';
  return section
    .split('\n')
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).trim());
}

function validate(pack, file) {
  const errors = [];
  const ids = new Set();
  if (!['solo', 'team'].includes(pack.mode)) errors.push(`mode must be solo or team`);
  if (!ARTS.includes(pack.art)) errors.push(`art must be one of ${ARTS.join(', ')}`);
  else checkArt(pack.art, errors);
  for (const key of ['pub', 'landlord', 'landlordIntro'])
    if (!pack[key]) errors.push(`missing ${key} in frontmatter`);
  if (pack.quips.length < MIN_QUIPS)
    errors.push(`needs at least ${MIN_QUIPS} landlord lines, has ${pack.quips.length}`);
  if (pack.cards.length < MIN_CARDS)
    errors.push(`has ${pack.cards.length} cards, minimum is ${MIN_CARDS}`);
  const allowed = PLACEHOLDERS[pack.mode] ?? [];
  for (const c of pack.cards) {
    const where = `${c.id}:`;
    if (ids.has(c.id)) errors.push(`${where} duplicate id`);
    ids.add(c.id);
    if (!TYPES.includes(c.type)) errors.push(`${where} unknown type "${c.type}"`);
    if (!(c.intensity >= 1 && c.intensity <= 4)) errors.push(`${where} intensity must be 1-4`);
    if (!(c.minPlayers >= 2)) errors.push(`${where} minPlayers must be 2+`);
    if (c.drinkUnits > MAX_DRINK) errors.push(`${where} drinkUnits above ${MAX_DRINK}`);
    if (c.type === 'rule' && !c.expiresAfter) errors.push(`${where} rule needs a Life`);
    if (c.type === 'timer' && !c.duration) errors.push(`${where} timer needs Sec`);
    for (const [, name] of c.text.matchAll(/\{(\w+)\}/g)) {
      if (!allowed.includes(name))
        errors.push(`${where} {${name}} not allowed in ${pack.mode} packs`);
    }
    if (pack.mode === 'solo' && ['prompt', 'vote'].includes(c.type) && pack.price === 'free')
      errors.push(`${where} starter pack can't contain group cards (prompt or vote)`);
  }
  if (errors.length) throw new Error(`${file}\n  - ${errors.join('\n  - ')}`);
}

const packs = readdirSync(srcDir)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((file) => {
    const text = readFileSync(join(srcDir, file), 'utf8');
    const pack = {
      ...parseFrontmatter(text, file),
      quips: parseQuips(text),
      cards: parseCards(text),
    };
    validate(pack, file);
    return pack;
  });

writeFileSync(outFile, JSON.stringify(packs, null, 2) + '\n');
console.info(
  `Built ${packs.length} packs: ${packs.map((p) => `${p.name} (${p.cards.length})`).join(', ')}`,
);
