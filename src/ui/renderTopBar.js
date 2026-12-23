import { gameState } from '../core/state.js';
import { emit } from '../core/events.js';
import { saveSettings } from '../core/storage.js';
import { startNewGame } from '../engine/turnManager.js';

export function renderTopBar() {
  const el = document.getElementById('top-bar');
  if (!el) return;
  el.innerHTML = `
    <div class="brand">
      <span class="brand-badge">GF</span>
      <span>GF Custom</span>
      <span class="round-pill">รอบ ${gameState.round} • เทิร์น ${gameState.turn}</span>
    </div>
    <div class="top-actions">
      <button class="btn" id="btn-swap-side">⇄ สลับฝั่งผู้เล่น</button>
      <button class="btn" id="btn-bible">📘 คลังการ์ด</button>
      <button class="btn" id="btn-shop">🛒 ร้านค้า</button>
      <button class="btn" id="btn-enc">🎲 อีเวนต์</button>
      <button class="btn" id="btn-sins">🔥 7 บาป</button>
      <button class="btn" id="btn-settings">⚙️ ตั้งค่า</button>
      <button class="btn btn-danger" id="btn-restart">↻ เริ่มใหม่</button>
    </div>
  `;

  el.querySelector('#btn-swap-side').onclick = () => {
    gameState.ui.playersSide = gameState.ui.playersSide === 'left' ? 'right' : 'left';
    saveSettings({ ...gameState.settings, playersSide: gameState.ui.playersSide });
    const shell = document.getElementById('game-shell');
    shell.classList.toggle('layout-players-right', gameState.ui.playersSide === 'right');
  };
  el.querySelector('#btn-bible').onclick = () => { gameState.ui.modal = 'bible'; emit('MODAL_CHANGED'); };
  el.querySelector('#btn-settings').onclick = () => { gameState.ui.modal = 'settings'; emit('MODAL_CHANGED'); };
  el.querySelector('#btn-shop').onclick = () => {
    gameState.arenaMode = gameState.arenaMode === 'shop' ? null : 'shop';
    emit('ARENA_CHANGED');
  };
  el.querySelector('#btn-enc').onclick = () => {
    gameState.arenaMode = gameState.arenaMode === 'encounter' ? null : 'encounter';
    emit('ARENA_CHANGED');
  };
  el.querySelector('#btn-sins').onclick = () => {
    gameState.arenaMode = gameState.arenaMode === 'sins' ? null : 'sins';
    emit('ARENA_CHANGED');
  };
  el.querySelector('#btn-restart').onclick = () => startNewGame();
}
