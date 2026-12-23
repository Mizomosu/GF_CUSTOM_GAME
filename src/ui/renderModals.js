import { gameState } from '../core/state.js';
import { CARD_DB } from '../data/cards.js';
import { saveCardArt, saveSettings } from '../core/storage.js';
import { getPlayerById, addLog } from '../engine/turnManager.js';
import { emit } from '../core/events.js';

export function renderModals() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const mode = gameState.ui.modal;
  if (!mode) { root.innerHTML = ''; return; }

  if (mode === 'bible') {
    root.innerHTML = `
      <div class="modal-backdrop" id="m-bg">
        <div class="modal-card">
          <div class="modal-head">
            <strong>📘 คลังการ์ด (${CARD_DB.length} ใบ) — เสกใส่มือ & อัปโหลดรูปลง IndexedDB</strong>
            <button class="btn" id="m-close">ปิด</button>
          </div>
          <div class="bible-grid">
            ${CARD_DB.map((c) => `
              <div class="bible-item">
                <strong>${c.icon} ${c.name}</strong>
                <span style="color:var(--ink-muted)">${c.lore}</span>
                <div style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap">
                  <button class="btn" style="font-size:11px;padding:2px 6px" data-give="${c.id}">เสกใส่มือ</button>
                  <label class="btn" style="font-size:11px;padding:2px 6px">
                    รูปการ์ด
                    <input type="file" accept="image/*" hidden data-art="${c.id}" />
                  </label>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    root.querySelector('#m-close').onclick = () => { gameState.ui.modal = null; emit('MODAL_CHANGED'); };
    root.querySelectorAll('[data-give]').forEach((b) => {
      b.onclick = () => {
        const me = getPlayerById('player');
        me.hand.push(b.dataset.give);
        addLog(`(คลังการ์ด) เสกการ์ดเข้ามือแล้ว`);
        emit('HAND_CHANGED');
        emit('PLAYERS_CHANGED');
      };
    });
    root.querySelectorAll('[data-art]').forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = reader.result;
          gameState.customArt[inp.dataset.art] = dataUrl;
          await saveCardArt(inp.dataset.art, dataUrl);
          emit('HAND_CHANGED');
          emit('INFO_CHANGED');
        };
        reader.readAsDataURL(file);
      };
    });
  } else if (mode === 'settings') {
    root.innerHTML = `
      <div class="modal-backdrop" id="m-bg">
        <div class="modal-card" style="max-width:420px">
          <div class="modal-head">
            <strong>⚙️ ตั้งค่าเกม</strong>
            <button class="btn" id="m-close">ปิด</button>
          </div>
          <label style="display:flex;justify-content:space-between;align-items:center">
            <span>เปิดเสียง SFX</span>
            <input type="checkbox" id="s-sfx" ${gameState.settings.sfxEnabled ? 'checked' : ''} />
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center">
            <span>จำนวนไพ่ในมือ</span>
            <input type="number" id="s-hand" min="4" max="12" value="${gameState.settings.handSize}" style="width:70px;padding:3px" />
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center">
            <span>หน่วงเวลาบอท (ms)</span>
            <input type="number" id="s-bot" min="200" max="2000" step="100" value="${gameState.settings.botDelayMs}" style="width:80px;padding:3px" />
          </label>
          <button class="btn btn-primary" id="s-save">บันทึกตั้งค่า</button>
        </div>
      </div>
    `;
    root.querySelector('#m-close').onclick = () => { gameState.ui.modal = null; emit('MODAL_CHANGED'); };
    root.querySelector('#s-save').onclick = () => {
      gameState.settings.sfxEnabled = root.querySelector('#s-sfx').checked;
      gameState.settings.handSize = Math.max(4, Math.min(12, Number(root.querySelector('#s-hand').value) || 8));
      gameState.settings.botDelayMs = Math.max(200, Math.min(2000, Number(root.querySelector('#s-bot').value) || 700));
      saveSettings({ ...gameState.settings, playersSide: gameState.ui.playersSide });
      gameState.ui.modal = null;
      emit('MODAL_CHANGED');
    };
  }
}
