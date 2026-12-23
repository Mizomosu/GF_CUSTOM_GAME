import { gameState } from '../core/state.js';
import { getCardById } from '../data/cards.js';
import { ELEMENTS, CHANGELOG } from '../data/rules.js';
import { emit } from '../core/events.js';

export function renderInfo() {
  const el = document.getElementById('info-panel');
  if (!el) return;
  const tab = gameState.ui.activeInfoTab;
  const card = getCardById(gameState.ui.pinnedCardId || gameState.ui.hoveredCardId);

  let bodyHtml = '';
  if (tab === 'card') {
    bodyHtml = card
      ? `
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">
          <div style="width:48px;height:48px;border:1.5px solid var(--border);border-radius:8px;display:grid;place-items:center;font-size:24px;background:var(--surface-alt);overflow:hidden">
            ${gameState.customArt[card.id] ? `<img src="${gameState.customArt[card.id]}" style="width:100%;height:100%;object-fit:cover" />` : card.icon}
          </div>
          <div>
            <div style="font-weight:700;font-size:14px">${card.name}</div>
            <div style="font-size:11px;color:var(--ink-muted)">ธาตุ: ${ELEMENTS[card.element]?.name || 'ไร้ธาตุ'} • ประเภท: ${card.type}</div>
          </div>
        </div>
        <p style="margin-bottom:6px;color:var(--ink-muted)">"${card.lore || '-'}"</p>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          ${card.power ? `<span class="badge">พลัง ${card.power}</span>` : ''}
          ${card.defense ? `<span class="badge">ป้องกัน ${card.defense}</span>` : ''}
          ${card.heal ? `<span class="badge">ฟื้น HP +${card.heal}</span>` : ''}
          ${card.soulDmg ? `<span class="badge">Soul -${card.soulDmg}</span>` : ''}
          ${card.mp ? `<span class="badge">ใช้ MP ${card.mp}</span>` : ''}
          <span class="badge">ราคา ¥${card.gp}</span>
        </div>
      `
      : '<p style="color:var(--ink-muted)">ชี้เมาส์หรือคลิกการ์ดในมือเพื่อดูรายละเอียด</p>';
  } else if (tab === 'log') {
    bodyHtml = gameState.logs.map((l) => `<div class="log-item"><strong>[รอบ ${l.round}]</strong> ${l.text}</div>`).join('');
  } else {
    bodyHtml = CHANGELOG.map((ch) => `
      <div style="margin-bottom:8px">
        <strong>${ch.version}</strong>
        <ul style="padding-left:18px;margin-top:4px">
          ${ch.notes.map((n) => `<li>${n}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  }

  el.innerHTML = `
    <div class="tab-bar">
      <button class="pill ${tab === 'card' ? 'active' : ''}" data-it="card">ข้อมูลการ์ด</button>
      <button class="pill ${tab === 'log' ? 'active' : ''}" data-it="log">บันทึกศึก</button>
      <button class="pill ${tab === 'changelog' ? 'active' : ''}" data-it="changelog">Changelog</button>
    </div>
    <div class="info-body">${bodyHtml}</div>
  `;

  el.querySelectorAll('[data-it]').forEach((b) => {
    b.onclick = () => {
      gameState.ui.activeInfoTab = b.dataset.it;
      emit('INFO_CHANGED');
    };
  });
}
