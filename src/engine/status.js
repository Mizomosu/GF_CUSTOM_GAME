export function addStatus(player, statusId) {
  if (!player.statuses.includes(statusId)) player.statuses.push(statusId);
}

export function clearStatuses(player) {
  player.statuses = [];
}

export function checkDeath(player) {
  if (!player.alive) return null;
  if (player.soul <= 0) {
    player.soul = 0;
    player.alive = false;
    player.deathType = 'soul';
    return 'soul';
  }
  if (player.hp <= 0) {
    player.hp = 0;
    player.alive = false;
    player.deathType = 'hp';
    return 'hp';
  }
  return null;
}

export function applyEndOfTurnStatuses(player) {
  const notes = [];
  if (!player.alive) return notes;
  if (player.statuses.includes('burn')) {
    player.hp = Math.max(0, player.hp - 3);
    notes.push(`${player.name} เสีย HP 3 จากเผาไหม้`);
  }
  if (player.statuses.includes('curse')) {
    player.soul = Math.max(0, player.soul - 2);
    notes.push(`${player.name} เสีย Soul 2 จากคำสาป`);
  }
  if (player.statuses.includes('bleed')) {
    player.hp = Math.max(0, player.hp - 2);
    notes.push(`${player.name} เสีย HP 2 จากเลือดไหล`);
  }
  const died = checkDeath(player);
  if (died === 'soul') notes.push(`💀 ${player.name} วิญญาณสลาย!`);
  if (died === 'hp') notes.push(`😵 ${player.name} HP หมด (สลบ)!`);
  return notes;
}
