(() => {
// world.js — seeded mountain pass: nine connected regions, one quest,
// one true clue, gear that gates danger, and a pass that changes.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const REGIONS = [
  'Trailhead Pines', 'Goat Ledge', 'Frozen Tarn',
  'Lantern Cut', 'The Howling Saddle', 'Salt Flats',
  'Chasm Bridge', 'Beast Hollow', 'Summit Shrine',
];
const QUESTS = [
  { id: 'relic', name: 'Recover the Sun Relic', mark: 'R',
    clue: 'Clue: the relic glints where the ninth region kisses the sky.' },
  { id: 'curse', name: 'Break the Summit Curse', mark: 'C',
    clue: 'Clue: salt circles the curse-stone; carry salt before you touch it.' },
  { id: 'beast', name: 'Drive Out the Hollow Beast', mark: 'B',
    clue: 'Clue: the beast fears lantern-light more than any blade.' },
];
const GEAR = [
  { id: 'rope', mark: 'r', name: 'climbing rope', gates: '~',
    why: 'rope crosses the chasm (~)' },
  { id: 'lantern', mark: 'l', name: 'storm lantern', gates: ':',
    why: 'lantern lights the dark cut (:)' },
  { id: 'crampons', mark: 'c', name: 'crampons', gates: '=',
    why: 'crampons grip the ice (=)' },
  { id: 'salt', mark: 's', name: 'pouch of salt', gates: '%',
    why: 'salt breaks the curse-ring (%)' },
];
const W = 45, H = 27; // 3x3 regions of 15x9
function regionOf(x, y) {
  return Math.min(2, (y / 9) | 0) * 3 + Math.min(2, (x / 15) | 0);
}
function buildWorld(seed) {
  const rand = rng(seed);
  const quest = QUESTS[seed % 3];
  const grid = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      const seam = x % 15 === 0 || y % 9 === 0;
      row.push(edge ? '#' : seam && rand() < 0.55 ? '#' :
        rand() < 0.06 ? '^' : rand() < 0.05 ? 'T' : '.');
    }
    grid.push(row);
  }
  // Carve guaranteed corridors between all nine regions.
  for (let ry = 0; ry < 3; ry++) for (let x = 1; x < W - 1; x++)
    grid[ry * 9 + 4][x] = '.';
  for (let rx = 0; rx < 3; rx++) for (let y = 1; y < H - 1; y++)
    grid[y][rx * 15 + 7] = '.';
  const put = (ch, rx, ry) => {
    for (let tries = 0; tries < 200; tries++) {
      const x = rx * 15 + 1 + ((rand() * 13) | 0);
      const y = ry * 9 + 1 + ((rand() * 7) | 0);
      if (grid[y][x] === '.') { grid[y][x] = ch; return { x, y }; }
    }
    grid[ry * 9 + 4][rx * 15 + 7] = ch;
    return { x: rx * 15 + 7, y: ry * 9 + 4 };
  };
  // Hazards gate the direct corridors; gear sits before them.
  for (let y = 1; y < H - 1; y++) if (y % 9 !== 4) grid[y][22] = '~';
  grid[4][22] = '~';                       // chasm on the middle road
  for (let x = 16; x < 29; x++) grid[13][x] = x === 22 ? ':' : grid[13][x];
  for (let x = 31; x < 44; x++) grid[13][x] = '=';
  for (let x = 31; x < 44; x++) grid[22][x] = x % 3 ? grid[22][x] : '%';
  const gearAt = [put('r', 0, 0), put('l', 1, 0), put('c', 1, 1), put('s', 2, 1)];
  const goal = put(quest.mark, 2, 2);
  const foes = [];
  const foeKinds = ['g', 'w', 'o'];
  for (let i = 0; i < 9; i++) {
    const p = put('.', i % 3, (i / 3) | 0);
    foes.push({ x: p.x, y: p.y, ch: foeKinds[i % 3], hp: 3 + (i % 3),
      name: ['goat-bandit', 'snow wolf', 'stone ogre'][i % 3] });
  }
  return { grid, quest, gearAt, goal, foes, start: { x: 2, y: 4 } };
}
// The return journey: storm rockfalls and fresh foes change the pass.
function stormPass(world, seed) {
  const rand = rng(seed * 7 + 13);
  let falls = 0;
  for (let y = 1; y < H - 1 && falls < 26; y++)
    for (let x = 1; x < W - 1 && falls < 26; x++)
      if (world.grid[y][x] === '.' && rand() < 0.05 && y % 9 !== 4) {
        world.grid[y][x] = '*'; falls++;
      }
  world.foes.push(
    { x: 22, y: 13, ch: 'w', hp: 4, name: 'storm wolf' },
    { x: 7, y: 22, ch: 'g', hp: 3, name: 'rockfall bandit' });
  return falls;
}

window.World={rng,REGIONS,QUESTS,GEAR,W,H,regionOf,buildWorld,stormPass};

})();
