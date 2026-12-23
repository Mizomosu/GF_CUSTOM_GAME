import { gameState, resetState } from '../core/state.js';
import { emit } from '../core/events.js';
import { clearAllTimers, safeTimeout } from '../core/timers.js';
import { BASE_RULES, TIME_CYCLE } from '../data/rules.js';
import { drawRandomCardId, getCardById } from '../data/cards.js';
import { getSummonById } from '../data/summons.js';
import { resolvePlay } from './combat.js';
import { applyEndOfTurnStatuses } from './status.js';
import { playSfx } from '../audio/sfx.js';

export function addLog(text) {
  gameState.logs.unshift({
    round: gameState.round,
    turn: gameState.turn,
    text
  });
  if (gameState.logs.length > 60) gameState.logs.pop();
  emit('LOG_UPDATED');
}

export function dealHands() {
  for (const p of gameState.players) {
    while (p.hand.length < gameState.settings.handSize) {
      p.hand.push(drawRandomCardId());
    }
  }
}

export function getActivePlayer() {
  return gameState.players[gameState.activePlayerIndex];
}

export function getPlayerById(id) {
  return gameState.players.find((p) => p.id === id) || null;
}

export function startNewGame() {
  clearAllTimers();
  resetState();
  dealHands();
  addLog('เริ่มศึกใหม่! เลือกการ์ดในมือแล้วกดยืนยันใช้การ์ด หรือคลิกผู้เล่นฝั่งตรงข้ามเพื่อเปลี่ยนเป้า');
  emit('STATE_CHANGED');
}

export function toggleSelectCard(handIndex) {
  const actor = getActivePlayer();
  if (!actor || actor.isBot || gameState.phase !== 'SELECT') return;
  const cardId = actor.hand[handIndex];
  const card = getCardById(cardId);
  if (!card) return;

  const sel = gameState.selection.attackerCards;
  const existingPos = sel.indexOf(handIndex);
  if (existingPos >= 0) {
    sel.splice(existingPos, 1);
    playSfx('click', gameState.settings.sfxEnabled);
    emit('SELECTION_CHANGED');
    return;
  }

  // ถ้าเลือกใบแรกหรือเป็น combo เพิ่มได้
  if (sel.length === 0 || card.type === 'combo') {
    sel.push(handIndex);
  } else {
    gameState.selection.attackerCards = [handIndex];
  }
  playSfx('click', gameState.settings.sfxEnabled);
  emit('SELECTION_CHANGED');
}

export function clearSelection() {
  gameState.selection.attackerCards = [];
  emit('SELECTION_CHANGED');
}

export function commitSelectedCards() {
  const actor = getActivePlayer();
  if (!actor || actor.isBot) return;
  const indices = [...gameState.selection.attackerCards].sort((a, b) => b - a);
  if (!indices.length) {
    playSfx('error', gameState.settings.sfxEnabled);
    return;
  }

  const cardIds = indices.map((i) => actor.hand[i]);
  const target = getPlayerById(gameState.targetPlayerId);
  const result = resolvePlay(gameState, actor, target, cardIds);
  if (!result.ok) return;

  for (const idx of indices) actor.hand.splice(idx, 1);
  gameState.selection.attackerCards = [];
  gameState.lastExchange = result;

  playSfx(result.damage > 0 ? 'attack' : 'heal', gameState.settings.sfxEnabled);
  addLog(`${actor.name}: ${result.summary}`);
  endTurn();
}

export function unlockSummonSlot() {
  const player = getPlayerById('player');
  if (!player || player.summonSlots >= BASE_RULES.maxSummonSlots) return;
  if (player.gp < BASE_RULES.unlockSummonSlotCost) {
    playSfx('error', gameState.settings.sfxEnabled);
    addLog('GP ไม่พอปลดล็อกช่องซัมมอน (ต้องใช้ 45 GP)');
    return;
  }
  player.gp -= BASE_RULES.unlockSummonSlotCost;
  player.summonSlots += 1;
  playSfx('heal', gameState.settings.sfxEnabled);
  addLog(`ปลดล็อกช่องซัมมอนช่องที่ ${player.summonSlots} เรียบร้อย!`);
  emit('STATE_CHANGED');
}

export function triggerSummons(player) {
  for (const sId of player.summons) {
    const s = getSummonById(sId);
    if (!s) continue;
    if (s.onTurn === 'damage') {
      const target = gameState.players.find((p) => p.id !== player.id && p.alive);
      if (target) {
        target.hp = Math.max(0, target.hp - s.value);
        addLog(`ซัมมอน ${s.name} โจมตี ${target.name} ${s.value}`);
      }
    } else if (s.onTurn === 'heal') {
      player.hp = Math.min(player.maxHp, player.hp + s.value);
      addLog(`ซัมมอน ${s.name} ฟื้น HP ${player.name} +${s.value}`);
    } else if (s.onTurn === 'soul') {
      player.soul = Math.min(player.maxSoul, player.soul + s.value);
    }
  }
}

export function checkWinCondition() {
  const alive = gameState.players.filter((p) => p.alive);
  if (alive.length <= 1) {
    gameState.phase = 'ENDED';
    const winner = alive[0];
    addLog(winner ? `🏆 จบศึก! ผู้ชนะคือ ${winner.name}` : '🏆 จบศึกแบบเสมอกัน!');
    emit('STATE_CHANGED');
    return true;
  }
  return false;
}

export function advanceClockAndDomain() {
  const idx = TIME_CYCLE.findIndex((t) => t.id === gameState.field.timeOfDay);
  gameState.field.timeOfDay = TIME_CYCLE[(idx + 1) % TIME_CYCLE.length].id;
  if (gameState.field.domain) {
    gameState.field.domain.turnsLeft -= 1;
    if (gameState.field.domain.turnsLeft <= 0) {
      addLog(`อาณาเขต ${gameState.field.domain.name} สลายลง`);
      gameState.field.domain = null;
    }
  }
}

export function endTurn() {
  const actor = getActivePlayer();
  if (actor) {
    triggerSummons(actor);
    const stNotes = applyEndOfTurnStatuses(actor);
    for (const n of stNotes) addLog(n);
    while (actor.hand.length < gameState.settings.handSize) actor.hand.push(drawRandomCardId());
  }

  if (checkWinCondition()) return;

  let next = (gameState.activePlayerIndex + 1) % gameState.players.length;
  let guard = 0;
  while (!gameState.players[next].alive && guard < 10) {
    next = (next + 1) % gameState.players.length;
    guard++;
  }

  if (next <= gameState.activePlayerIndex) {
    gameState.round += 1;
    advanceClockAndDomain();
  }
  gameState.activePlayerIndex = next;
  gameState.turn += 1;

  // เลือกเป้าหมายเริ่มต้นที่ยังมีชีวิต
  const curTarget = getPlayerById(gameState.targetPlayerId);
  if (!curTarget || !curTarget.alive || curTarget.id === gameState.players[next].id) {
    const fallback = gameState.players.find((p) => p.id !== gameState.players[next].id && p.alive);
    if (fallback) gameState.targetPlayerId = fallback.id;
  }

  gameState.selection.attackerCards = [];
  emit('STATE_CHANGED');

  const nextPlayer = getActivePlayer();
  if (nextPlayer?.isBot && gameState.phase === 'SELECT') {
    emit('BOT_TURN_REQUESTED', nextPlayer.id);
  }
}
