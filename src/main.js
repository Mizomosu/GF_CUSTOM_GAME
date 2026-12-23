import { on } from './core/events.js';
import { gameState } from './core/state.js';
import { getAllCardArt } from './core/storage.js';
import { unlockAudio } from './audio/sfx.js';
import { startNewGame } from './engine/turnManager.js';
import { runBotTurn } from './engine/botAI.js';
import { renderTopBar } from './ui/renderTopBar.js';
import { renderPlayers } from './ui/renderPlayers.js';
import { renderArena } from './ui/renderArena.js';
import { renderHand } from './ui/renderHand.js';
import { renderInfo } from './ui/renderInfo.js';
import { renderModals } from './ui/renderModals.js';

function renderAll() {
  const shell = document.getElementById('game-shell');
  shell.classList.toggle('layout-players-right', gameState.ui.playersSide === 'right');
  renderTopBar();
  renderPlayers();
  renderArena();
  renderHand();
  renderInfo();
  renderModals();
}

on('STATE_CHANGED', renderAll);
on('PLAYERS_CHANGED', renderPlayers);
on('ARENA_CHANGED', renderArena);
on('HAND_CHANGED', renderHand);
on('SELECTION_CHANGED', () => { renderArena(); renderHand(); });
on('INFO_CHANGED', renderInfo);
on('LOG_UPDATED', renderInfo);
on('MODAL_CHANGED', renderModals);
on('BOT_TURN_REQUESTED', (botId) => runBotTurn(botId));

window.addEventListener('pointerdown', () => unlockAudio(), { once: true });

(async function boot() {
  try {
    gameState.customArt = await getAllCardArt();
  } catch {
    gameState.customArt = {};
  }
  startNewGame();
})();
