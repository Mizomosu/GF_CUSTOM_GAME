import { ELEMENT_ADVANTAGE, ELEMENTS } from '../data/rules.js';
import { getCardById } from '../data/cards.js';
import { getFieldById } from '../data/fields.js';
import { addStatus, clearStatuses, checkDeath } from './status.js';

export function hasElementAdvantage(atkEl, defEl) {
  if (!atkEl || !defEl || atkEl === 'none' || defEl === 'none') return false;
  return (ELEMENT_ADVANTAGE[atkEl] || []).includes(defEl);
}

export function resolvePlay(state, attacker, target, cardIds) {
  const cards = cardIds.map(getCardById).filter(Boolean);
  if (!cards.length) return { ok: false, message: 'ยังไม่ได้เลือกการ์ด' };

  const field = getFieldById(state.field.id);
  let totalMpCost = cards.reduce((s, c) => s + (c.mp || 0), 0);
  if (attacker.mp >= totalMpCost) {
    attacker.mp -= totalMpCost;
  } else {
    const shortage = totalMpCost - attacker.mp;
    attacker.mp = 0;
    attacker.soul = Math.max(0, attacker.soul - shortage);
  }

  let totalAtk = 0;
  let totalSoulDmg = 0;
  let totalHeal = 0;
  let totalMpGain = 0;
  let totalSoulGain = 0;
  let totalGpGain = 0;
  const primary = cards[0];
  const logParts = [];

  for (const c of cards) {
    if (c.power) {
      let p = c.power;
      if (field.boostElement && field.boostElement === c.element) p += 4;
      totalAtk += p;
    }
    if (c.soulDmg) totalSoulDmg += c.soulDmg;
    if (c.heal) totalHeal += c.heal;
    if (c.mpGain) totalMpGain += c.mpGain;
    if (c.soulGain) totalSoulGain += c.soulGain;
    if (c.gpGain) totalGpGain += c.gpGain;

    if (c.keywords?.includes('cleanse')) {
      clearStatuses(attacker);
      logParts.push('ล้างสถานะทั้งหมด');
    }
    if (c.keywords?.includes('shield')) {
      addStatus(attacker, 'shield');
      logParts.push('ได้เกราะแสง');
    }
    if (c.keywords?.includes('fog')) {
      state.field.fog = true;
      logParts.push('เปิดหมอกทั่วสนาม');
    }
    if (c.keywords?.includes('burn') && target && target.alive) {
      addStatus(target, 'burn');
      logParts.push(`${target.name} ติดเผาไหม้`);
    }
    if (c.type === 'domain' && c.domainName) {
      state.field.domain = { name: c.domainName, ownerId: attacker.id, turnsLeft: 3 };
      logParts.push(`กางอาณาเขต ${c.domainName}`);
    }
    if (c.type === 'summon' && c.summonId) {
      if (attacker.summons.length < attacker.summonSlots) {
        attacker.summons.push(c.summonId);
        logParts.push(`เรียกซัมมอน ${c.name.replace('เรียก: ', '')}`);
      } else {
        logParts.push('ช่องซัมมอนเต็มแล้ว');
      }
    }
    if (c.actLevel) {
      attacker.form = { id: 'tusk', act: Math.max(attacker.form?.act || 0, c.actLevel) };
      logParts.push(`เข้าฟอร์ม Tusk ACT ${c.actLevel}`);
    }
  }

  if (totalHeal > 0) {
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + totalHeal);
    logParts.push(`ฟื้น HP +${totalHeal}`);
  }
  if (totalMpGain > 0) {
    attacker.mp = Math.min(attacker.maxMp, attacker.mp + totalMpGain);
    logParts.push(`ฟื้น MP +${totalMpGain}`);
  }
  if (totalSoulGain > 0) {
    attacker.soul = Math.min(attacker.maxSoul, attacker.soul + totalSoulGain);
    logParts.push(`ฟื้น Soul +${totalSoulGain}`);
  }
  if (totalGpGain > 0) {
    attacker.gp += totalGpGain;
    logParts.push(`รับ GP +${totalGpGain}`);
  }

  let dealt = 0;
  if (totalAtk > 0 && target && target.alive) {
    if (target.statuses.includes('shield')) {
      totalAtk = Math.max(0, totalAtk - 5);
      target.statuses = target.statuses.filter((s) => s !== 'shield');
      logParts.push('เกราะแสงลดดาเมจ 5');
    }
    target.hp = Math.max(0, target.hp - totalAtk);
    dealt = totalAtk;
    if (totalSoulDmg > 0) {
      target.soul = Math.max(0, target.soul - totalSoulDmg);
      logParts.push(`Soul -${totalSoulDmg}`);
    }
    logParts.push(`โจมตี ${target.name} ${dealt} (${ELEMENTS[primary.element]?.name || 'ไร้ธาตุ'})`);
  }

  const targetDied = target ? checkDeath(target) : null;
  const atkDied = checkDeath(attacker);
  if (targetDied === 'soul') logParts.push(`💀 ${target.name} วิญญาณสลาย!`);
  if (targetDied === 'hp') logParts.push(`😵 ${target.name} HP หมด (สลบ)!`);
  if (atkDied === 'soul') logParts.push(`💀 ${attacker.name} วิญญาณสลายจากค่า MP!`);

  return {
    ok: true,
    attackerId: attacker.id,
    targetId: target?.id || null,
    cards: cards.map((c) => c.id),
    damage: dealt,
    soulDamage: totalSoulDmg,
    summary: logParts.join(' • ') || `${attacker.name} ใช้ ${primary.name}`
  };
}
