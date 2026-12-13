(() => {
// main.js — keyboard turns, gear gating, quest, changed return, death.
const { buildWorld, stormPass, GEAR, rng } = window.World;
const { resolveChoice } = window.Combat;
const { draw } = window.Render;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 42);
const shot = params.get('shot');
function newState() {
  const world = buildWorld(seed);
  return { seed, world, x: world.start.x, y: world.start.y, hp: 12,
    turn: 0, gear: [], foe: null, phase: 'outward', over: null,
    log: ['The mountain calls. Nine regions. One quest.',
      world.quest.clue] };
}
let state = newState();
const rand = rng(seed * 31 + 7);
function say(s) { state.log.push(s); }
function foeAt(x, y) {
  return state.world.foes.find(f => f.hp > 0 && f.x === x && f.y === y);
}
function move(dx, dy) {
  if (state.over || state.foe) return;
  const nx = state.x + dx, ny = state.y + dy;
  const cell = state.world.grid[ny]?.[nx];
  if (!cell || cell === '#' || cell === '*') {
    say(cell === '*' ? 'Rockfall blocks the way back.' : 'Rock. No way through.');
    return;
  }
  const gate = GEAR.find(g => g.gates === cell);
  if (gate && !state.gear.includes(gate.id)) {
    say(`Danger: ${cell} needs the ${gate.name} first. Gear gates this road.`);
    return;
  }
  const foe = foeAt(nx, ny);
  state.turn++;
  if (foe) { state.foe = foe; say(`A ${foe.name} blocks the pass! Choose 1-4.`); return; }
  state.x = nx; state.y = ny;
  const found = GEAR.find(g => g.mark === cell);
  if (found && !state.gear.includes(found.id)) {
    state.gear.push(found.id);
    state.world.grid[ny][nx] = '.';
    say(`Picked up ${found.name}: ${found.why}.`);
  }
  if (cell === state.world.quest.mark && state.phase === 'outward') {
    if (state.world.quest.id === 'curse' && !state.gear.includes('salt')) {
      say('The curse-stone burns bare hands. Bring salt.'); return;
    }
    if (state.world.quest.id === 'beast' && !state.gear.includes('lantern')) {
      say('The beast shrugs off your blade. It fears lantern-light.'); return;
    }
    state.phase = 'return';
    const falls = stormPass(state.world, seed);
    say(`Quest done! Storm rises: ${falls} rockfalls change the pass. Get home!`);
  }
  if (state.phase === 'return' && nx <= 2 && ny === 4) {
    state.over = { title: 'YOU CAME BACK DOWN',
      text: `Quest complete in ${state.turn} turns with ${state.hp} HP left. ` +
        'The changed pass could not keep you. The mountain remembers.' };
  }
  wander();
}
function wander() {
  for (const foe of state.world.foes) {
    if (foe.hp <= 0 || foe === state.foe) continue;
    if (Math.abs(foe.x - state.x) + Math.abs(foe.y - state.y) <= 5 && rand() < 0.6) {
      const nx = foe.x + Math.sign(state.x - foe.x);
      const ny = foe.y + Math.sign(state.y - foe.y);
      if (state.world.grid[foe.y][nx] === '.') foe.x = nx;
      else if (state.world.grid[ny][foe.x] === '.') foe.y = ny;
      if (foe.x === state.x && foe.y === state.y) {
        state.foe = foe; say(`The ${foe.name} is on you! Choose 1-4.`);
      }
    }
  }
}
function choose(key) {
  if (!state.foe) return;
  const foe = state.foe;
  const { log, fled } = resolveChoice(state, foe, key, rand);
  log.forEach(say);
  state.turn++;
  if (foe.hp <= 0 || fled) state.foe = null;
  if (state.hp <= 0) {
    state.over = { title: 'THE MOUNTAIN KEEPS YOU',
      text: `Death ends the run at turn ${state.turn}, region ` +
        `${1 + ((state.y / 9) | 0) * 3 + ((state.x / 15) | 0)}/9. ` +
        `Quest unfinished: ${state.world.quest.name}.` };
  }
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'r' && state.over) { state = newState(); }
  else if (['1', '2', '3', '4'].includes(k)) choose(k);
  else if (k === 'arrowup' || k === 'w') move(0, -1);
  else if (k === 'arrowdown' || k === 's') move(0, 1);
  else if (k === 'arrowleft' || k === 'a') move(-1, 0);
  else if (k === 'arrowright' || k === 'd') move(1, 0);
  else return;
  e.preventDefault(); paint();
});
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
function paint() { draw(ctx, state); }
// Screenshot presets: real states of the game's own code.
if (shot === 'play') {
  state.gear = ['rope', 'lantern']; state.x = 20; state.y = 13; state.turn = 41;
  state.foe = { x: 21, y: 13, ch: 'w', hp: 4, name: 'snow wolf' };
  state.log = ['Picked up storm lantern: lantern lights the dark cut (:).',
    'A snow wolf blocks the pass! Choose 1-4.'];
} else if (shot === 'return') {
  state.gear = ['rope', 'lantern', 'crampons', 'salt'];
  state.phase = 'return'; stormPass(state.world, seed);
  state.x = 30; state.y = 22; state.turn = 96; state.hp = 8;
  state.log = ['Quest done! Storm rises: rockfalls change the pass.',
    'The way back is not the way you came. Get home!'];
} else if (shot === 'end') {
  state.gear = ['rope', 'lantern', 'crampons', 'salt'];
  state.phase = 'return'; state.x = 2; state.y = 4; state.turn = 121; state.hp = 7;
  state.over = { title: 'YOU CAME BACK DOWN',
    text: 'Quest complete in 121 turns with 7 HP left. The changed pass ' +
      'could not keep you. The mountain remembers.' };
}
paint();

})();
