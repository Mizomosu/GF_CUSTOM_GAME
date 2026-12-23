import { gameState } from '../core/state.js';
import { getCardById } from '../data/cards.js';
import { ELEMENTS } from '../data/rules.js';
import { toggleSelectCard, getPlayerById } from '../engine/turnManager.js';
import { emit } from '../core/events.js';

const FILTERS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'attack', label: 'โจมตี/คอมโบ' },
  { id: 'defense', label: 'ป้องกัน' },
  { id: 'magic', label: 'เวท/อาณาเขต' },
  { id: 'item', label: 'ของใช้/ซัมมอน' }
];

export function renderHand() {
  const el = document.getElementById('hand-panel');
  if (!el) return;
  const me = getPlayerById('player');
  const filter = gameState.ui.handFilter;

  const cardsWithIdx = me.hand.map((cid, idx) => ({ card: getCardById(cid), idx })).filter((x) => {
    if (!x.card) return false;
    if (filter === 'all') return true;
    if (filter === 'attack') return x.card.type === 'attack' || x.card.type === 'combo';
    if (filter === 'magic') return x.card.type === 'magic' || x.card.type === 'domain';
    if (filter === 'item') return x.card.type === 'item' || x.card.type === 'summon';
    return x.card.type === filter;
  });

  el.innerHTML = `
    <div class="hand-toolbar">
      <div class="filter-pills">
        ${FILTERS.map((f) => `<button class="pill ${filter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.label}</button>`).join('')}
      </div>
      <span style="font-size:12px;font-weight:700;color:var(--ink-muted)">มือ ${me.hand.length} ใบ</span>
    </div>
    <div class="hand-grid">
      ${cardsWithIdx.map(({ card, idx }) => {
        const isSel = gameState.selection.attackerCards.includes(idx);
        const elInfo = ELEMENTS[card.element] || ELEMENTS.none;
        const customImg = gameState.customArt[card.id];
        const statText = card.power ? `⚔ ${card.power}` : card.defense ? `🛡 ${card.defense}` : card.heal ? `♥ +${card.heal}` : card.mpGain ? `MP +${card.mpGain}` : 'เอฟเฟกต์';
        return `
          <div class="gcard type-${card.type} ${isSel ? 'selected' : ''}" data-hidx="${idx}" data-cid="${card.id}">
            <div class="gcard-top">
              <span style="color:${elInfo.color}">${elInfo.name}</span>
              ${card.mp ? `<span style="color:var(--mp)">MP ${card.mp}</span>` : ''}
            </div>
            <div class="gcard-art">${customImg ? `<img src="${customImg}" alt="${card.name}" />` : card.icon}</div>
            <div class="gcard-name">${card.name}</div>
            <div class="gcard-foot">
              <span>${statText}</span>
              <span>¥${card.gp}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  el.querySelectorAll('[data-filter]').forEach((b) => {
    b.onclick = () => {
      gameState.ui.handFilter = b.dataset.filter;
      emit('HAND_CHANGED');
    };
  });
  el.querySelectorAll('.gcard').forEach((node) => {
    node.onclick = () => toggleSelectCard(Number(node.dataset.hidx));
    node.onmouseenter = () => {
      gameState.ui.hoveredCardId = node.dataset.cid;
      emit('INFO_CHANGED');
    };
  });
}
