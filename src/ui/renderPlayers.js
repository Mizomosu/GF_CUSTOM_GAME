import { gameState } from '../core/state.js';
import { STATUS_META } from '../data/rules.js';
import { emit } from '../core/events.js';

export function renderPlayers() {
  const el = document.getElementById('players-panel');
  if (!el) return;
  const activeId = gameState.players[gameState.activePlayerIndex]?.id;
  const fogOn = gameState.field.fog;

  el.innerHTML = gameState.players.map((p) => {
    const isTarget = gameState.targetPlayerId === p.id;
    const isActive = activeId === p.id;
    const mask = fogOn && p.isBot && p.alive;
    const hpText = mask ? '???' : `${p.hp}/${p.maxHp}`;
    const mpText = mask ? '???' : `${p.mp}/${p.maxMp}`;
    const soulText = mask ? '???' : `${p.soul}/${p.maxSoul}`;
    const gpText = mask ? '???' : `¥ ${p.gp} GP`;

    const badge = !p.alive
      ? `<span class="badge badge-dead">${p.deathType === 'soul' ? 'วิญญาณสลาย' : 'สลบ'}</span>`
      : isTarget
      ? '<span class="badge badge-target">เป้า</span>'
      : p.form
      ? `<span class="badge">ACT ${p.form.act}</span>`
      : '';

    const sts = p.statuses.map((s) => `<span class="st-chip">${STATUS_META[s]?.icon || '•'} ${STATUS_META[s]?.label || s}</span>`).join('');

    return `
      <div class="player-card ${isActive ? 'active' : ''} ${isTarget ? 'target' : ''} ${!p.alive ? 'dead' : ''}" data-pid="${p.id}">
        <div class="pc-head">
          <div class="pc-name-wrap">
            <span class="avatar">${p.avatar}</span>
            <span>${p.name}</span>
          </div>
          ${badge}
        </div>
        <div class="stat-row">
          <span style="color:var(--hp);font-weight:700">HP</span>
          <div class="bar bar-hp"><i style="width:${Math.round((p.hp / p.maxHp) * 100)}%"></i></div>
          <span style="text-align:right;font-weight:600">${hpText}</span>
        </div>
        <div class="stat-row">
          <span style="color:var(--mp);font-weight:700">MP</span>
          <div class="bar bar-mp"><i style="width:${Math.round((p.mp / p.maxMp) * 100)}%"></i></div>
          <span style="text-align:right;font-weight:600">${mpText}</span>
        </div>
        <div class="stat-row">
          <span style="color:var(--soul);font-weight:700">Soul</span>
          <div class="bar bar-soul"><i style="width:${Math.round((p.soul / p.maxSoul) * 100)}%"></i></div>
          <span style="text-align:right;font-weight:600">${soulText}</span>
        </div>
        <div class="pc-foot">
          <span style="color:var(--gp)">${gpText}</span>
          <span>ไพ่ ${p.hand.length} • S ${p.summons.length}/${p.summonSlots}</span>
        </div>
        ${sts ? `<div class="pc-statuses">${sts}</div>` : ''}
      </div>
    `;
  }).join('');

  el.querySelectorAll('.player-card').forEach((node) => {
    node.onclick = () => {
      const pid = node.dataset.pid;
      const p = gameState.players.find((x) => x.id === pid);
      if (p && p.alive && pid !== activeId) {
        gameState.targetPlayerId = pid;
        emit('PLAYERS_CHANGED');
        emit('ARENA_CHANGED');
      }
    };
  });
}
