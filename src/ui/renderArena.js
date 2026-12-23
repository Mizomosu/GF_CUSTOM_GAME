import { gameState } from '../core/state.js';
import { TIME_CYCLE, BASE_RULES } from '../data/rules.js';
import { FIELDS, getFieldById } from '../data/fields.js';
import { getCardById } from '../data/cards.js';
import { getSummonById } from '../data/summons.js';
import { SHOP_STOCK, ENCOUNTERS, SEVEN_SINS } from '../data/encounters.js';
import { commitSelectedCards, clearSelection, endTurn, unlockSummonSlot, addLog, getActivePlayer, getPlayerById } from '../engine/turnManager.js';
import { emit } from '../core/events.js';

export function renderArena() {
  const panel = document.getElementById('arena-panel');
  const banner = document.getElementById('field-banner');
  const stage = document.getElementById('arena-stage');
  const actions = document.getElementById('arena-actions');
  const summonBar = document.getElementById('summon-bar');
  if (!panel || !banner || !stage || !actions || !summonBar) return;

  const field = getFieldById(gameState.field.id);
  const timeObj = TIME_CYCLE.find((t) => t.id === gameState.field.timeOfDay) || TIME_CYCLE[0];
  panel.className = field.cssClass || '';
  if (gameState.field.fog) panel.classList.add('field-fog');
  if (gameState.field.domain) panel.classList.add('field-domain');

  banner.innerHTML = `
    <span style="font-size:12px;color:var(--ink-muted)">${field.effect}</span>
    <div class="field-center-pill">
      <span>${field.icon} ${field.name}</span>
      <span>•</span>
      <span>${timeObj.icon} ${timeObj.label}</span>
      ${gameState.field.fog ? '<span>• 🌫️ หมอก</span>' : ''}
      ${gameState.field.domain ? `<span>• ⛩️ ${gameState.field.domain.name} (${gameState.field.domain.turnsLeft})</span>` : ''}
    </div>
    <button class="btn" id="btn-cycle-field">เปลี่ยนสนาม</button>
  `;
  banner.querySelector('#btn-cycle-field').onclick = () => {
    const idx = FIELDS.findIndex((f) => f.id === gameState.field.id);
    const next = FIELDS[(idx + 1) % FIELDS.length];
    gameState.field.id = next.id;
    gameState.field.name = next.name;
    gameState.field.fog = !!next.fog;
    addLog(`เปลี่ยนสนามเป็น ${next.icon} ${next.name}`);
    emit('STATE_CHANGED');
  };

  if (gameState.arenaMode === 'shop') {
    stage.innerHTML = `
      <div class="arena-mode-box">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>🛒 ร้านค้าพเนจร</strong>
          <button class="btn" id="btn-close-mode">กลับสู่สนาม</button>
        </div>
        <div class="arena-mode-grid">
          ${SHOP_STOCK.map((item) => {
            const c = getCardById(item.cardId);
            return `
              <div class="mode-item">
                <strong>${c.icon} ${c.name}</strong>
                <span style="font-size:11px;color:var(--ink-muted)">${c.lore}</span>
                <button class="btn" data-buy="${c.id}" data-price="${item.price}">ซื้อ ¥ ${item.price} GP</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    stage.querySelector('#btn-close-mode').onclick = () => { gameState.arenaMode = null; emit('ARENA_CHANGED'); };
    stage.querySelectorAll('[data-buy]').forEach((b) => {
      b.onclick = () => {
        const player = getPlayerById('player');
        const price = Number(b.dataset.price);
        if (player.gp < price) { addLog('GP ไม่พอซื้อของชิ้นนี้'); return; }
        player.gp -= price;
        player.hand.push(b.dataset.buy);
        addLog(`ซื้อ ${getCardById(b.dataset.buy)?.name} สำเร็จ (-${price} GP)`);
        emit('STATE_CHANGED');
      };
    });
  } else if (gameState.arenaMode === 'encounter' || gameState.arenaMode === 'sins') {
    const list = gameState.arenaMode === 'encounter' ? ENCOUNTERS : SEVEN_SINS;
    const title = gameState.arenaMode === 'encounter' ? '🎲 อีเวนต์สุ่มในสนาม' : '🔥 เหตุการณ์ 7 บาป';
    stage.innerHTML = `
      <div class="arena-mode-box">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>${title}</strong>
          <button class="btn" id="btn-close-mode">กลับสู่สนาม</button>
        </div>
        <div class="arena-mode-grid">
          ${list.map((ev, i) => `
            <div class="mode-item">
              <strong>${ev.icon} ${ev.name}</strong>
              <span style="font-size:11px;color:var(--ink-muted)">${ev.desc}</span>
              <button class="btn btn-primary" data-ev="${i}">เลือกเหตุการณ์นี้</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    stage.querySelector('#btn-close-mode').onclick = () => { gameState.arenaMode = null; emit('ARENA_CHANGED'); };
    stage.querySelectorAll('[data-ev]').forEach((b) => {
      b.onclick = () => {
        const ev = list[Number(b.dataset.ev)];
        const p = getPlayerById('player');
        if (ev.effect.heal) p.hp = Math.min(p.maxHp, p.hp + ev.effect.heal);
        if (ev.effect.mpGain) p.mp = Math.min(p.maxMp, p.mp + ev.effect.mpGain);
        if (ev.effect.soulGain) p.soul = Math.max(0, Math.min(p.maxSoul, p.soul + ev.effect.soulGain));
        if (ev.effect.gpGain) p.gp += ev.effect.gpGain;
        if (ev.effect.fog) gameState.field.fog = true;
        if (ev.effect.allHpDelta) {
          for (const pl of gameState.players) if (pl.alive) pl.hp = Math.max(0, pl.hp + ev.effect.allHpDelta);
        }
        addLog(`เกิดเหตุการณ์: ${ev.name}`);
        gameState.arenaMode = null;
        emit('STATE_CHANGED');
      };
    });
  } else {
    const actor = getActivePlayer();
    const target = getPlayerById(gameState.targetPlayerId);
    const selCards = gameState.selection.attackerCards.map((i) => getCardById(actor?.hand[i])).filter(Boolean);
    const lastCards = gameState.lastExchange?.cards?.map(getCardById).filter(Boolean) || [];

    stage.innerHTML = `
      <div class="stage-slot">
        <div class="stage-slot-head">
          <span>ฝ่ายรุก: ${actor?.name || '-'}</span>
          <span>เลือกไว้ ${selCards.length} ใบ</span>
        </div>
        <div class="stage-cards">
          ${selCards.length
            ? selCards.map((c) => `<span class="mini-card">${c.icon} ${c.name}</span>`).join('')
            : '<span style="color:var(--ink-muted);font-size:12px">คลิกเลือกการ์ดในมือด้านล่าง</span>'}
        </div>
      </div>

      <div class="vs-core">
        <div class="vs-circle">VS</div>
        <span class="vs-sub">${gameState.lastExchange ? `ล่าสุด: ${gameState.lastExchange.damage} DMG` : 'รอปะทะ'}</span>
      </div>

      <div class="stage-slot">
        <div class="stage-slot-head">
          <span>เป้าหมาย: ${target?.name || '-'}</span>
          <span>ผลล่าสุด</span>
        </div>
        <div class="stage-cards">
          ${lastCards.length
            ? lastCards.map((c) => `<span class="mini-card">${c.icon} ${c.name}</span>`).join('')
            : '<span style="color:var(--ink-muted);font-size:12px">คลิกที่การ์ดผู้เล่นเพื่อเปลี่ยนเป้า</span>'}
        </div>
      </div>
    `;
  }

  const isPlayerTurn = getActivePlayer()?.id === 'player' && gameState.phase === 'SELECT';
  actions.innerHTML = `
    <span class="action-hint">${gameState.phase === 'ENDED' ? 'จบการแข่งขันแล้ว กดเริ่มใหม่เพื่อเล่นต่อ' : isPlayerTurn ? 'เทิร์นของคุณ — เลือกการ์ดหลัก + คอมโบ แล้วกดยืนยัน' : `กำลังรอ ${getActivePlayer()?.name || ''}...`}</span>
    <div style="display:flex;gap:6px">
      <button class="btn btn-primary" id="btn-commit" ${!isPlayerTurn || !gameState.selection.attackerCards.length ? 'disabled' : ''}>ใช้การ์ดที่เลือก</button>
      <button class="btn" id="btn-clear" ${!gameState.selection.attackerCards.length ? 'disabled' : ''}>ล้าง</button>
      <button class="btn" id="btn-end" ${!isPlayerTurn ? 'disabled' : ''}>จบเทิร์น</button>
    </div>
  `;
  actions.querySelector('#btn-commit').onclick = () => commitSelectedCards();
  actions.querySelector('#btn-clear').onclick = () => clearSelection();
  actions.querySelector('#btn-end').onclick = () => endTurn();

  const me = getPlayerById('player');
  let slotsHtml = '';
  for (let i = 0; i < BASE_RULES.maxSummonSlots; i++) {
    if (i < me.summonSlots) {
      const s = getSummonById(me.summons[i]);
      slotsHtml += s
        ? `<div class="summon-slot filled">${s.icon} ${s.name}</div>`
        : `<div class="summon-slot">ว่าง ช่อง ${i + 1}</div>`;
    } else {
      slotsHtml += `<button class="btn" style="font-size:11px;padding:3px 8px" data-unlock-summon="1">🔓 ปลดล็อกช่อง ${i + 1} (¥${BASE_RULES.unlockSummonSlotCost})</button>`;
    }
  }
  summonBar.innerHTML = `<strong style="font-size:12px">ซัมมอน (${me.summons.length}/${me.summonSlots}):</strong> ${slotsHtml}`;
  summonBar.querySelectorAll('[data-unlock-summon]').forEach((b) => {
    b.onclick = () => unlockSummonSlot();
  });
}
