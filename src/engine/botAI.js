import { gameState } from '../core/state.js';
import { safeTimeout, cancelTimer } from '../core/timers.js';
import { BASE_RULES } from '../data/rules.js';
import { getActivePlayer, endTurn, addLog } from './turnManager.js';
import { resolvePlay } from './combat.js';
import { emit } from '../core/events.js';

let watchdogId = null;

export function runBotTurn(botId) {
  cancelTimer(watchdogId);

  // Watchdog กันบอทค้าง
  watchdogId = safeTimeout(() => {
    const cur = getActivePlayer();
    if (cur && cur.id === botId && gameState.phase === 'SELECT') {
      addLog(`(Watchdog) ${cur.name} หมดเวลาคิด ข้ามเทิร์นอัตโนมัติ`);
      endTurn();
    }
  }, BASE_RULES.botWatchdogMs);

  safeTimeout(() => {
    const bot = getActivePlayer();
    if (!bot || bot.id !== botId || !bot.alive || gameState.phase !== 'SELECT') {
      cancelTimer(watchdogId);
      return;
    }

    const targets = gameState.players.filter((p) => p.id !== bot.id && p.alive);
    const target = targets[Math.floor(Math.random() * targets.length)] || null;
    if (bot.hand.length > 0) {
      const idx = Math.floor(Math.random() * bot.hand.length);
      const cardId = bot.hand.splice(idx, 1)[0];
      const res = resolvePlay(gameState, bot, target, [cardId]);
      gameState.lastExchange = res;
      addLog(`${bot.name}: ${res.summary}`);
    } else {
      addLog(`${bot.name} ไม่มีการ์ดในมือ ข้ามเทิร์น`);
    }

    cancelTimer(watchdogId);
    emit('STATE_CHANGED');
    endTurn();
  }, gameState.settings.botDelayMs);
}
