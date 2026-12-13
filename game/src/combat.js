(() => {
// combat.js — ordinary encounters with a real tactical choice:
// strike (fast, risky), feint (safe, slow), gear (spend the right
// tool), or flee (give ground). The right answer changes per foe.
function foeOptions(state, foe) {
  const gear = state.gear;
  return [
    { key: '1', label: 'Strike', hint: '2 dmg, foe hits back hard' },
    { key: '2', label: 'Feint', hint: '1 dmg, foe usually misses' },
    { key: '3', label: gear.includes('lantern') && foe.ch === 'w'
        ? 'Lantern flare' : gear.includes('salt') && foe.ch === 'o'
        ? 'Salt in its eyes' : 'Throw a stone',
      hint: '3 dmg vs the right foe, else 1' },
    { key: '4', label: 'Flee', hint: 'step back, foe keeps the road' },
  ];
}
function resolveChoice(state, foe, key, rand) {
  const log = [];
  const hurt = (n, why) => { state.hp -= n; log.push(why); };
  if (key === '1') {
    foe.hp -= 2; log.push(`You strike the ${foe.name} for 2.`);
    if (foe.hp > 0) hurt(2, `It answers for 2. HP ${state.hp}.`);
  } else if (key === '2') {
    foe.hp -= 1; log.push(`You feint; the ${foe.name} lunges past. 1 dmg.`);
    if (foe.hp > 0 && rand() < 0.3) hurt(1, `A claw grazes you. HP ${state.hp}.`);
  } else if (key === '3') {
    const right = (foe.ch === 'w' && state.gear.includes('lantern')) ||
      (foe.ch === 'o' && state.gear.includes('salt'));
    foe.hp -= right ? 3 : 1;
    log.push(right ? `The right gear ends it: 3 dmg to the ${foe.name}.`
      : `A stone clatters off the ${foe.name}. 1 dmg.`);
    if (foe.hp > 0 && rand() < 0.5) hurt(1, `It swipes back. HP ${state.hp}.`);
  } else if (key === '4') {
    state.x = Math.max(1, state.x - 2);
    log.push(`You give ground; the ${foe.name} keeps the road.`);
    return { log, fled: true };
  }
  if (foe.hp <= 0) log.push(`The ${foe.name} falls. The pass is quieter.`);
  return { log, fled: false };
}

window.Combat={foeOptions,resolveChoice};

})();
