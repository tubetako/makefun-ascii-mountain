(() => {
// render.js — one legible screen: ASCII pass left, quest panel right.
const { REGIONS, GEAR, W, H, regionOf } = window.World;
const { foeOptions } = window.Combat;
const COLORS = {
  '#': '#5b6b7f', '^': '#8fa3bf', 'T': '#3f7d4e', '.': '#22303f',
  '@': '#ffd75e', '~': '#4db2ff', ':': '#b48cff', '=': '#cfe8ff',
  '%': '#ff9d5c', '*': '#a0522d', 'g': '#ff6b6b', 'w': '#e8e8e8',
  'o': '#ff9d5c', 'R': '#ffe27a', 'C': '#ff7ad9', 'B': '#ff5252',
  'r': '#7dff8a', 'l': '#ffe27a', 'c': '#7ad9ff', 's': '#ffffff',
};
function draw(ctx, state) {
  const { world } = state;
  ctx.fillStyle = state.phase === 'return' ? '#101722' : '#0d141d';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.font = 'bold 21px monospace';
  ctx.fillStyle = '#ffd75e';
  ctx.fillText('WHEN THE MOUNTAIN CALLS', 24, 36);
  ctx.font = '15px monospace'; ctx.fillStyle = '#9fb4c8';
  ctx.fillText('an ASCII roguelike of nine regions — arrows/WASD move, 1-4 choose in a fight', 24, 58);
  const cw = 17, chh = 24, ox = 24, oy = 92;
  ctx.font = 'bold 20px monospace';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let ch = world.grid[y][x];
    const foe = world.foes.find(f => f.hp > 0 && f.x === x && f.y === y);
    if (foe) ch = foe.ch;
    if (state.x === x && state.y === y) ch = '@';
    ctx.fillStyle = COLORS[ch] || '#c8d6e5';
    ctx.fillText(ch, ox + x * cw, oy + y * chh);
  }
  const px = 820;
  ctx.fillStyle = '#16222f'; ctx.fillRect(px - 16, 76, 452, 660);
  ctx.strokeStyle = '#33506e'; ctx.strokeRect(px - 16, 76, 452, 660);
  ctx.font = 'bold 19px monospace'; ctx.fillStyle = '#ffd75e';
  const region = regionOf(state.x, state.y);
  const lines = [
    `Seed ${state.seed}   Turn ${state.turn}`,
    `Region ${region + 1}/9: ${REGIONS[region]}`,
    `HP ${state.hp}/12   Phase: ${state.phase}`,
    '',
    `Quest: ${world.quest.name}`,
    world.quest.clue,
    '',
    'Gear (gates danger):',
    ...GEAR.map(g => `${state.gear.includes(g.id) ? '[x]' : '[ ]'} ${g.name} — ${g.why}`),
    '',
  ];
  if (state.foe) {
    lines.push(`ENCOUNTER: ${state.foe.name} (HP ${state.foe.hp})`,
      'Choose — the right answer depends on the foe:',
      ...foeOptions(state, state.foe).map(o => ` ${o.key} ${o.label}: ${o.hint}`), '');
  }
  lines.push(...state.log.slice(-5));
  ctx.font = '16px monospace';
  let ly = 112;
  lines.forEach((line, i) => {
    ctx.fillStyle = i < 3 ? '#e8f2fb' : '#b9cbdd';
    ly += wrap(ctx, line, px, ly, 428) + 3;
  });
  if (state.over) {
    ctx.fillStyle = 'rgba(5,10,16,0.82)'; ctx.fillRect(120, 250, 1040, 300);
    ctx.strokeStyle = '#ffd75e'; ctx.strokeRect(120, 250, 1040, 300);
    ctx.font = 'bold 44px monospace'; ctx.fillStyle = '#ffd75e';
    ctx.fillText(state.over.title, 180, 350);
    ctx.font = '22px monospace'; ctx.fillStyle = '#e8f2fb';
    wrap(ctx, state.over.text, 180, 410, 920);
    ctx.fillText('Press R for a new seed.', 180, 510);
  }
  ctx.font = '14px monospace'; ctx.fillStyle = '#7d93ab';
  ctx.fillText('Original ASCII art & code by 2b for Tako — no external assets. Seed in URL: ?seed=42', 24, 782);
}
function wrap(ctx, text, x, y, max) {
  const words = String(text).split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > max && line) {
      ctx.fillText(line, x, yy); yy += 22; line = '';
    }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
  return yy - y + 22;
}

window.Render={draw};

})();
