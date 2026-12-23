// engine.js — ศึกวนนรก v2.0 Core Engine (State Machine, 3 Timers, Combat, Parry, Summons, Forms, Sins, Ghost, Shop Draft)
window.GF_ENGINE = (function () {
  const CORE = window.GF_CORE;
  const SF = window.GF_SUMMONS_FORMS;
  const WORLD = window.GF_WORLD;
  const ALL_CARDS = [
    ...(window.GF_CARDS_BASE || []),
    ...(window.GF_CARDS_FRANCHISES_A || []),
    ...(window.GF_CARDS_FRANCHISES_B || [])
  ];
  const CARD_MAP = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));
  const STATUS_MAP = Object.fromEntries(CORE.statuses.map((s) => [s.id, s]));
  const SUMMON_MAP = Object.fromEntries(SF.summons.map((s) => [s.id, s]));
  const SIN_MAP = Object.fromEntries(CORE.sins.map((s) => [s.id, s]));
  const FORM_MAP = Object.fromEntries(SF.forms.map((f) => [f.id, f]));
  const ELEM_MAP = Object.fromEntries(CORE.elements.map((e) => [e.id, e]));

  const DEFAULT_PREFS = {
    theme: "hell",
    pixelMode: false,
    cardSize: "md",
    tenElements: true,
    playerCount: 4,
    randomGender: true,
    fixedGender: "male",
    turnTimer: 30,
    defenseTimer: 15,
    choiceTimer: 20,
    heavenFallOn: true,
    heavenFallStart: 32,
    heavenFallInterval: 3,
    heavenFallIntensity: "normal",
    botDifficulty: "normal",
    enabledPacks: Object.fromEntries(CORE.packs.map((p) => [p.id, p.defaultOn]))
  };

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem("gf_v2_prefs") || "{}");
      return {
        ...DEFAULT_PREFS,
        ...saved,
        enabledPacks: { ...DEFAULT_PREFS.enabledPacks, ...(saved.enabledPacks || {}) }
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_PREFS));
    }
  }

  function savePrefs(p) {
    localStorage.setItem("gf_v2_prefs", JSON.stringify(p));
  }

  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem("gf_v2_stats") || "null") || {
        matches: 0, wins: 0, dmgDealt: 0, maxTurnDmg: 0, heals: 0,
        achievements: {}, unlockedForms: {}, activeTitle: "ผู้ท้าทายใหม่",
        carryGold: 0, carryBuffs: [], bibSecretClicks: 0
      };
    } catch (_) {
      return { matches: 0, wins: 0, dmgDealt: 0, maxTurnDmg: 0, heals: 0, achievements: {}, unlockedForms: {}, activeTitle: "ผู้ท้าทายใหม่", carryGold: 0, carryBuffs: [], bibSecretClicks: 0 };
    }
  }

  function saveStats(st) {
    localStorage.setItem("gf_v2_stats", JSON.stringify(st));
  }

  let listeners = [];
  function onUpdate(fn) { listeners.push(fn); }
  function emit() { listeners.forEach((fn) => { try { fn(state); } catch (e) { console.error(e); } }); }

  let watchdogId = null;
  let botTimeoutId = null;
  let impactTimeoutId = null;
  let impactSeq = 0;

  let state = {
    screen: "title",
    prevScreen: "title",
    prefs: loadPrefs(),
    stats: loadStats(),
    matchActive: false,
    round: 1,
    turnIndex: 0,
    phase: "idle", // idle | action | defense | modal | over
    field: WORLD.fields[0],
    boss: null,
    domain: null,
    players: [],
    selectedMainIdx: null,
    selectedSubIdxs: [],
    targetId: 1,
    lastPlayedCard: null,
    pendingDefense: null,
    pendingModal: null, // sin_draft | encounter | shenron | scouter | match_over | shop_draft
    timerLeft: 0,
    timerMax: 0,
    timerKind: null,
    warned5: false,
    impact: null,
    log: [],
    devilShieldActive: false,
    drawsSinceCleanseMiss: 0,
    heavenFallHits: 0
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(v))); }
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function chance(p) { return Math.random() < p; }
  function alivePlayers() { return state.players.filter((p) => !p.dead); }
  function currentPlayer() { return state.players[state.turnIndex]; }

  function addLog(text, kind = "") {
    state.log.unshift({ t: state.round, text, kind });
    if (state.log.length > 90) state.log.pop();
  }

  function showImpact(title, deltas = [], tone = "dmg", sub = "") {
    impactSeq++;
    const mySeq = impactSeq;
    state.impact = { title, deltas, tone, sub, seq: mySeq };
    if (impactTimeoutId) clearTimeout(impactTimeoutId);
    impactTimeoutId = setTimeout(() => {
      if (state.impact && state.impact.seq === mySeq) {
        state.impact = null;
        emit();
      }
    }, 2400);
    emit();
  }

  function unlockAch(id) {
    if (!state.stats.achievements[id]) {
      state.stats.achievements[id] = true;
      const a = WORLD.achievements.find((x) => x.id === id);
      if (a) {
        addLog(`🏆 ปลดล็อกความสำเร็จ: ${a.name} (ฉายา "${a.title}")`, "ev");
        state.stats.activeTitle = a.title;
      }
      saveStats(state.stats);
    }
  }

  function destroyTimers() {
    if (watchdogId) { clearInterval(watchdogId); watchdogId = null; }
    if (botTimeoutId) { clearTimeout(botTimeoutId); botTimeoutId = null; }
    state.timerLeft = 0;
    state.timerKind = null;
  }

  function startTimer(kind, seconds, onExpire) {
    if (watchdogId) { clearInterval(watchdogId); watchdogId = null; }
    state.timerKind = kind;
    state.warned5 = false;
    if (!seconds || seconds <= 0) {
      state.timerLeft = 0;
      state.timerMax = 0;
      return;
    }
    state.timerLeft = seconds;
    state.timerMax = seconds;
    watchdogId = setInterval(() => {
      if (!state.matchActive) { destroyTimers(); return; }
      state.timerLeft--;
      if (state.timerLeft <= 5 && state.timerLeft > 0) {
        window.GF_AUDIO?.play("warning");
      }
      if (state.timerLeft <= 0) {
        clearInterval(watchdogId);
        watchdogId = null;
        state.timerKind = null;
        try { onExpire && onExpire(); } catch (e) { console.error(e); }
      }
      emit();
    }, 1000);
  }

  function getActivePool() {
    const packs = state.prefs.enabledPacks;
    return ALL_CARDS.filter((c) => packs[c.pack] !== false);
  }

  function computeDropRate(card) {
    const pool = getActivePool();
    const wMap = CORE.constants.tierWeights;
    const byTier = { C: 0, B: 0, A: 0, S: 0, SS: 0 };
    pool.forEach((c) => { byTier[c.tier] = (byTier[c.tier] || 0) + 1; });
    const count = Math.max(1, byTier[card.tier] || 1);
    const totalW = Object.entries(byTier).reduce((s, [t, n]) => s + (n > 0 ? wMap[t] : 0), 0);
    const prob = (wMap[card.tier] / Math.max(1, totalW)) * (1 / count);
    const denom = Math.max(2, Math.round(1 / Math.max(0.0005, prob)));
    return `1/${denom}`;
  }

  function pickTierWithPity(player) {
    if (player.pity >= CORE.constants.pityThreshold) {
      player.pity = 0;
      return rand(["A", "S", "SS"]);
    }
    const w = CORE.constants.tierWeights;
    const total = w.C + w.B + w.A + w.S + w.SS;
    let r = Math.random() * total;
    for (const t of ["C", "B", "A", "S", "SS"]) {
      r -= w[t];
      if (r <= 0) return t;
    }
    return "C";
  }

  function cloneCardForHand(tpl) {
    const copy = JSON.parse(JSON.stringify(tpl));
    copy.uid = tpl.id + "_" + Math.random().toString(36).slice(2, 8);
    if (tpl.evoChain) {
      copy.evoCurrent = 1;
      copy.evoUses = 0;
    }
    return copy;
  }

  function countDiseases(player) {
    return Object.keys(player.statuses).filter((id) => STATUS_MAP[id]?.kind === "disease").length;
  }
  function hasHeavyDisease(player) {
    return Object.keys(player.statuses).some((id) => STATUS_MAP[id]?.heavy);
  }

  function drawCard(player, forcedTier = null) {
    if (player.hand.length >= 10) return null;
    const pool = getActivePool();
    if (!pool.length) return null;

    // Cleanse sub-pool boost
    const disCnt = countDiseases(player);
    const heavy = hasHeavyDisease(player);
    let wantCleanse = false;
    if (!forcedTier) {
      if ((disCnt >= 2 || heavy) && player.drawsSinceCleanse >= 1) wantCleanse = true;
      else {
        const rate = CORE.constants.cleanseSubPoolBaseRate * (disCnt === 1 ? 2 : disCnt >= 2 ? 3 : 1);
        wantCleanse = chance(rate);
      }
    }

    if (wantCleanse) {
      const cleansers = pool.filter((c) => c.cleanse || c.kind === "cleanse").filter((c) => {
        const inHand = player.hand.filter((h) => h.id === c.id).length;
        return inHand < 2;
      });
      if (cleansers.length) {
        player.drawsSinceCleanse = 0;
        const picked = cloneCardForHand(rand(cleansers));
        player.hand.push(picked);
        return picked;
      }
    }
    if (disCnt > 0) player.drawsSinceCleanse++;

    const tier = forcedTier || pickTierWithPity(player);
    if (!["A", "S", "SS"].includes(tier)) player.pity++;
    else player.pity = Math.max(0, player.pity - 3);

    const eligible = (t) => pool.filter((c) => {
      if (c.tier !== t) return false;
      const inHand = player.hand.filter((h) => h.id === c.id).length;
      if (c.kind === "cleanse" || c.kind === "heal") return inHand < 2;
      if (t === "C" || t === "B") return inHand < 2;
      // A / S / SS Hard Cap 0% once obtained by THIS player (no 1-SS-per-table lock)
      return !player.obtainedHighIds[c.id];
    });

    let candidates = eligible(tier);
    if (!candidates.length) candidates = eligible("B");
    if (!candidates.length) candidates = eligible("C");
    if (!candidates.length) candidates = pool;

    const chosenTpl = rand(candidates);
    if (["A", "S", "SS"].includes(chosenTpl.tier) && chosenTpl.kind !== "cleanse" && chosenTpl.kind !== "heal") {
      player.obtainedHighIds[chosenTpl.id] = true;
    }
    const inst = cloneCardForHand(chosenTpl);
    player.hand.push(inst);
    return inst;
  }

  function makePlayer(id, name, isBot, gender) {
    return {
      id, name, isBot,
      hp: CORE.constants.startHp,
      maxHp: CORE.constants.maxHp,
      mp: CORE.constants.startMp,
      gold: CORE.constants.startGold,
      soul: CORE.constants.startSoul,
      pity: 0,
      dead: false,
      ghost: false,
      ghostUsedThisTurn: false,
      gender,
      statuses: {}, // statusId -> turns left (99 for permanent until cleansed)
      tempDef: 0,
      buffAtk: 0,
      dodgeNext: false,
      gutsActive: false,
      sinId: null,
      sinAwakenedTurns: 0,
      sinAwakenUsed: false,
      sinChoiceOffered: false,
      hand: [],
      obtainedHighIds: {},
      onceUsed: {},
      summonSlotsMax: CORE.constants.startSummonSlots,
      summons: [],
      usedTags: {},
      formsActive: [],
      songStacks: 0,
      spinPoints: 0,
      adaptWheelPts: 0,
      adaptLastElem: null,
      rankFUses: 0,
      exodiaCount: 0,
      dragonBalls: 0,
      timeBomb: null, // { turns, dmg, ownerId }
      charging: null, // { card, targetId, turnsLeft }
      yuriPartnerId: null,
      yuriTurns: 0,
      maidAura: false,
      drawsSinceCleanse: 0,
      lastElemHit: null,
      shieldBuffTurns: 0
    };
  }

  function getTimePeriod() {
    const mod = state.round % 10;
    return CORE.constants.timeCycle.find((t) => t.turns.includes(mod)) || CORE.constants.timeCycle[0];
  }

  function startMatch() {
    destroyTimers();
    const count = clamp(state.prefs.playerCount, 2, 4);
    const botNames = ["บอทอสูรแดง", "บอทจอมเวท", "บอทซามูไร", "บอทแม่มด"];
    state.players = [];
    for (let i = 0; i < count; i++) {
      const gender = i === 0
        ? (state.prefs.randomGender ? rand(["male", "female"]) : state.prefs.fixedGender)
        : rand(["male", "female"]);
      state.players.push(makePlayer(i, i === 0 ? "คุณ" : botNames[i - 1], i > 0, gender));
    }

    // Apply carry-over shop_draft buffs to Player 0
    const p0 = state.players[0];
    if (state.stats.carryBuffs && state.stats.carryBuffs.length) {
      state.stats.carryBuffs.forEach((ef) => {
        if (ef === "start_blessed") p0.statuses.blessed = 2;
        if (ef === "start_hp_10") p0.hp = clamp(p0.hp + 10, 0, p0.maxHp);
        if (ef === "start_mp_8") p0.mp = clamp(p0.mp + 8, 0, 99);
        if (ef === "start_pity_5") p0.pity += 5;
        if (ef === "start_slot_3") p0.summonSlotsMax = Math.max(p0.summonSlotsMax, 3);
        if (ef === "start_guts") p0.gutsActive = true;
      });
      state.stats.carryBuffs = [];
      saveStats(state.stats);
    }

    state.field = rand(WORLD.fields);
    state.boss = null;
    state.domain = null;
    state.matchActive = true;
    state.round = 1;
    state.turnIndex = 0;
    state.phase = "action";
    state.selectedMainIdx = null;
    state.selectedSubIdxs = [];
    state.targetId = 1;
    state.lastPlayedCard = null;
    state.pendingDefense = null;
    state.pendingModal = null;
    state.devilShieldActive = false;
    state.heavenFallHits = 0;
    state.log = [];

    state.players.forEach((p) => {
      for (let i = 0; i < CORE.constants.handSize; i++) drawCard(p);
    });

    state.stats.matches++;
    saveStats(state.stats);

    state.screen = "battle";
    addLog(`🔥 เริ่มศึกวนนรก! สนาม: ${state.field.name} (${state.field.desc})`, "ev");
    window.GF_AUDIO?.play("domain");
    beginTurn();
  }

  function leaveToScreen(target) {
    destroyTimers();
    state.matchActive = false;
    state.pendingDefense = null;
    state.pendingModal = null;
    state.screen = target;
    emit();
  }

  function openBible() {
    if (state.screen !== "bible") state.prevScreen = state.screen;
    state.screen = "bible";
    emit();
  }
  function closeBible() {
    state.screen = state.prevScreen || "title";
    emit();
  }

  function checkVictory() {
    const alive = alivePlayers();
    if (alive.length <= 1 && state.matchActive) {
      destroyTimers();
      state.matchActive = false;
      state.phase = "over";
      const winner = alive[0] || null;
      if (winner && winner.id === 0) {
        state.stats.wins++;
        state.stats.carryGold = clamp((state.stats.carryGold || 0) + winner.gold, 0, 99);
        unlockAch("ach_first_win");
        window.GF_AUDIO?.play("win");
      } else {
        state.stats.carryGold = clamp((state.stats.carryGold || 0) + Math.floor(state.players[0].gold * 0.5), 0, 99);
        window.GF_AUDIO?.play("lose");
      }
      saveStats(state.stats);
      state.pendingModal = { kind: "match_over", winner };
      emit();
      return true;
    }
    return false;
  }

  function elementMod(elem, targetElem = "Neutral") {
    const activeElem = state.prefs.tenElements ? elem : (["Blood", "Lightning", "Soul"].includes(elem) ? "Dark" : elem);
    const e = ELEM_MAP[activeElem] || ELEM_MAP.Neutral;
    let mod = 0;
    if (e.strong.includes(targetElem)) mod += 2;
    if (state.field.element === activeElem && activeElem !== "Neutral") mod += 2;
    const tp = getTimePeriod();
    if (tp.id === "day" && activeElem === "Light") mod += 1;
    if ((tp.id === "night" || state.field.id === "f_eclipse") && (activeElem === "Dark" || activeElem === "Soul")) mod += 1;
    if (state.field.id === "f_arena_colosseum") mod += 1;
    return mod;
  }

  function applyStatus(target, statusId, turns = 3) {
    if (!statusId || !STATUS_MAP[statusId] || target.dead) return;
    if (target.statuses.blessed && STATUS_MAP[statusId].kind !== "buff") {
      addLog(`${target.name} ได้รับพร Blessed กันสถานะ ${STATUS_MAP[statusId].label}!`, "heal");
      return;
    }
    if (statusId === "poison" && target.statuses.poison) {
      target.statuses.poison = Math.min(9, target.statuses.poison + 2);
      addLog(`${target.name} พิษทวีความรุนแรง!`, "dmg");
      return;
    }
    target.statuses[statusId] = turns;
    addLog(`${target.name} ติดสถานะ [${STATUS_MAP[statusId].label}]`, STATUS_MAP[statusId].kind === "buff" ? "heal" : "dmg");
  }

  function cleansePlayer(target, count = 1, tags = null, all = false) {
    const badIds = Object.keys(target.statuses).filter((id) => {
      const s = STATUS_MAP[id];
      if (!s || s.kind === "buff") return false;
      if (tags && tags.length) return tags.includes(id);
      return true;
    });
    const toRemove = all ? badIds : badIds.slice(0, count);
    toRemove.forEach((id) => delete target.statuses[id]);
    if (target.timeBomb && (all || toRemove.length < count)) {
      target.timeBomb = null;
      toRemove.push("time_bomb");
    }
    if (toRemove.length) {
      window.GF_AUDIO?.play("cleanse");
      addLog(`✨ ล้างสถานะให้ ${target.name} (${toRemove.length} อย่าง)`, "heal");
    }
    return toRemove.length;
  }

  function modifyHp(target, delta, reason = "", opts = {}) {
    if (target.dead && delta < 0) return 0;
    const before = target.hp;
    if (delta < 0 && target.statuses.sleep) {
      delete target.statuses.sleep;
      addLog(`${target.name} สะดุ้งตื่นจากการโจมตี!`, "sys");
    }
    let eff = delta;
    if (eff > 0) {
      if (target.statuses.rot) eff = Math.max(1, Math.floor(eff * 0.5));
      else if (target.statuses.curse) eff = Math.max(1, Math.floor(eff * 0.7));
      if (state.field.id === "f_sanctuary") eff += 2;
      state.stats.heals += eff;
    }
    if (eff < 0 && target.adaptLastElem && opts.elem === target.adaptLastElem) {
      eff = -Math.max(1, Math.floor(Math.abs(eff) * 0.5));
    }
    target.hp = clamp(target.hp + eff, 0, target.maxHp);
    if (target.hp === 0 && (target.gutsActive || target.statuses.guts)) {
      target.gutsActive = false;
      delete target.statuses.guts;
      target.hp = 1;
      addLog(`💪 ${target.name} Guts! รอดตายเหลือ 1 HP!`, "ev");
      showImpact("GUTS!! รอดเหลือ 1 HP!", [{ label: `${target.name} HP 1`, cls: "gold" }], "parry");
    }
    if (target.hp === 0 && !target.dead) {
      target.dead = true;
      target.ghost = true;
      target.charging = null;
      addLog(`💀 ${target.name} ล้มลง! เข้าสู่โหมด [วิญญาณอาฆาต]`, "dmg");
      checkVictory();
    }
    return target.hp - before;
  }

  function checkEvolution(player, card) {
    if (!card.evoChain) return;
    const evoDef = SF.evos[card.evoChain];
    if (!evoDef) return;
    card.evoUses = (card.evoUses || 0) + 1;
    let nextStage = card.evoCurrent || 1;
    if (card.evoChain === "tusk") {
      const total = card.evoUses + player.spinPoints;
      if (total >= 6) nextStage = 4;
      else if (total >= 4) nextStage = 3;
      else if (total >= 2) nextStage = 2;
    } else if (card.evoChain === "magikarp") {
      if (card.evoUses >= 2) nextStage = 2;
    }
    if (nextStage > (card.evoCurrent || 1)) {
      card.evoCurrent = nextStage;
      const st = evoDef.stages.find((s) => s.stage === nextStage);
      if (st) {
        card.name = st.name;
        card.atk = st.atk;
        card.element = st.element;
        if (st.pierceDef) card.pierceDef = st.pierceDef;
        if (st.piercePct) card.piercePct = st.piercePct;
        if (st.status) { card.status = st.status; card.statusChance = 0.85; }
        if (st.dodgeNext) card.dodgeNext = true;
        card.desc = st.desc;
        window.GF_AUDIO?.play("evo");
        addLog(`🌟 วิวัฒนาการ! ${player.name} ได้รับ [${st.name}]!`, "ev");
        showImpact(`วิวัฒนาการ! ${st.name}`, [], "heal");
        if (card.evoChain === "tusk" && nextStage === 4) unlockAch("ach_tusk_act4");
        if (card.evoChain === "magikarp" && nextStage === 2) unlockAch("ach_gyarados");
      }
    }
  }

  function checkForms(player, card) {
    if (card.formTag) {
      player.usedTags[card.formTag] = (player.usedTags[card.formTag] || 0) + 1;
      SF.forms.filter((f) => f.tag === card.formTag && !player.formsActive.includes(f.id)).forEach((f) => {
        if (player.usedTags[card.formTag] >= f.req) {
          player.formsActive.push(f.id);
          if (player.id === 0) state.stats.unlockedForms[f.id] = true;
          saveStats(state.stats);
          window.GF_AUDIO?.play("evo");
          addLog(`🔥 ${player.name} ปลดล็อกร่างใหม่: [${f.name}]!`, "ev");
          showImpact(`ปลดล็อกร่าง! ${f.name}`, [{ label: f.desc, cls: "gold" }], "parry");
        }
      });
    }
  }

  function addSummon(player, summonId) {
    const tpl = SUMMON_MAP[summonId];
    if (!tpl) return false;
    if (player.summons.length >= player.summonSlotsMax) {
      addLog(`ช่อง Summon ของ ${player.name} เต็ม (${player.summonSlotsMax} ช่อง) — ขยายช่องได้!`, "sys");
      return false;
    }
    player.summons.push({ ...JSON.parse(JSON.stringify(tpl)), curHp: tpl.hp });
    window.GF_AUDIO?.play("summon");
    addLog(`SUMMON! ${player.name} อัญเชิญ [${tpl.name}] (HP ${tpl.hp} / ATK ${tpl.atk})`, "ev");
    return true;
  }

  function unlockSummonSlot(player, free = false) {
    if (player.summonSlotsMax >= CORE.constants.maxSummonSlots) {
      addLog("ช่อง Summon เปิดครบสูงสุด 4 ช่องแล้ว!", "sys");
      return false;
    }
    const needGold = player.summonSlotsMax === 2 ? CORE.constants.slot3CostGold : CORE.constants.slot4CostGold;
    const needMp = player.summonSlotsMax === 2 ? CORE.constants.slot3CostMp : CORE.constants.slot4CostMp;
    if (!free && (player.gold < needGold || player.mp < needMp)) {
      addLog(`ต้องใช้ $${needGold} + ${needMp} MP เพื่อเปิดช่อง Summon ถัดไป`, "sys");
      return false;
    }
    if (!free) {
      player.gold = clamp(player.gold - needGold, 0, 99);
      player.mp = clamp(player.mp - needMp, 0, 99);
    }
    player.summonSlotsMax++;
    window.GF_AUDIO?.play("summon");
    addLog(`🔮 ${player.name} เปิดช่อง Summon ช่องที่ ${player.summonSlotsMax}!`, "ev");
    emit();
    return true;
  }

  function applyGenderTransform(player, from, to) {
    if (!state.prefs.enabledPacks.gender) return;
    if (player.gender === from) {
      player.gender = to;
      addLog(`🎀 gender_state: ${player.name} เปลี่ยนเป็น [${CORE.genders.all[to].label}]!`, "ev");
    }
  }

  function spawnBoss(specificBoss = null) {
    const bTpl = specificBoss || rand(WORLD.bosses);
    state.boss = { ...JSON.parse(JSON.stringify(bTpl)), curHp: bTpl.hp, turnCount: 0 };
    addLog(`👹 บอสปรากฏตัว! [${bTpl.name}] (HP ${bTpl.hp})`, "ev");
    showImpact(`BOSS: ${bTpl.name}`, [{ label: `HP ${bTpl.hp}`, cls: "red" }], "dmg");
    window.GF_AUDIO?.play("hell");
  }

  function triggerHeavenFall() {
    const intens = CORE.constants.heavenFallIntensities[state.prefs.heavenFallIntensity] || CORE.constants.heavenFallIntensities.normal;
    let dmg = intens.dmg + (state.field.id === "f_heaven_gate" ? 1 : 0);
    state.heavenFallHits++;
    addLog(`⚡ สวรรค์ลงมาถล่ม!! ทัณฑ์สวรรค์ ${dmg} DMG ทะลุเกราะทั้งโต๊ะ!`, "dmg");
    window.GF_AUDIO?.play("hell");
    const deltas = [];
    alivePlayers().forEach((p) => {
      if (state.devilShieldActive && p.sinId) {
        addLog(`🛡 ${p.name} โล่ปีศาจกันทัณฑ์สวรรค์ไว้ได้!`, "heal");
        return;
      }
      const d = modifyHp(p, -dmg, "heaven_fall", { elem: "Light" });
      deltas.push({ label: `${p.name} ${d}`, cls: "red" });
      if (p.id === 0 && !p.dead) unlockAch("ach_heavens_fall");
    });
    state.devilShieldActive = false;
    showImpact("⚡ สวรรค์ลงมาถล่ม!", deltas, "dmg", "ความแรงเพิ่มขึ้นเรื่อยๆ จนกว่าจะเหลือผู้ชนะ!");
  }

  function applyWorldEvent(ev) {
    addLog(`🎲 Event: [${ev.name}] — ${ev.desc}`, "ev");
    const alive = alivePlayers();
    switch (ev.kind) {
      case "gold_all": alive.forEach((p) => p.gold = clamp(p.gold + ev.val, 0, 99)); break;
      case "tax_all": alive.forEach((p) => p.gold = clamp(p.gold - ev.val, 0, 99)); break;
      case "heal_all": alive.forEach((p) => modifyHp(p, ev.val)); break;
      case "mp_all": alive.forEach((p) => p.mp = clamp(p.mp + ev.val, 0, 99)); break;
      case "mp_loss_all": alive.forEach((p) => p.mp = clamp(p.mp - ev.val, 0, 99)); break;
      case "soul_all": alive.forEach((p) => p.soul = clamp(p.soul + ev.val, 0, 10)); break;
      case "draw_all": alive.forEach((p) => { for (let i = 0; i < (ev.val || 1); i++) drawCard(p); }); break;
      case "pity_all": alive.forEach((p) => p.pity += ev.val); break;
      case "buff_all_atk": alive.forEach((p) => p.buffAtk += ev.val); break;
      case "def_all": alive.forEach((p) => p.tempDef += ev.val); break;
      case "cleanse_all": alive.forEach((p) => cleansePlayer(p, 1)); break;
      case "cleanse_burn": alive.forEach((p) => { delete p.statuses.burn; modifyHp(p, 3); }); break;
      case "dmg_all": alive.forEach((p) => modifyHp(p, -ev.val, ev.id, { elem: ev.elem || "Neutral" })); break;
      case "status_all": alive.forEach((p) => { if (chance(0.55)) applyStatus(p, ev.status, 2); }); break;
      case "status_rand": if (alive.length) applyStatus(rand(alive), ev.status, 3); break;
      case "gold_rand": if (alive.length) rand(alive).gold = clamp(rand(alive).gold + ev.val, 0, 99); break;
      case "pity_rand": if (alive.length) rand(alive).pity += ev.val; break;
      case "soul_rand_loss": if (alive.length) { const t = rand(alive); t.soul = clamp(t.soul - 1, 0, 10); } break;
      case "dmg_rand": if (alive.length) { const t = rand(alive); modifyHp(t, -ev.val); if (ev.status) applyStatus(t, ev.status, 2); } break;
      case "gold_low": if (alive.length) { const t = [...alive].sort((a, b) => a.gold - b.gold)[0]; t.gold = clamp(t.gold + ev.val, 0, 99); } break;
      case "tax_rich": if (alive.length) { const t = [...alive].sort((a, b) => b.gold - a.gold)[0]; t.gold = clamp(t.gold - ev.val, 0, 99); } break;
      case "heal_low": if (alive.length) { const t = [...alive].sort((a, b) => a.hp - b.hp)[0]; modifyHp(t, ev.val); } break;
      case "dmg_high": if (alive.length) { const t = [...alive].sort((a, b) => b.hp - a.hp)[0]; modifyHp(t, -ev.val); } break;
      case "heal_rich": if (alive.length) { const t = [...alive].sort((a, b) => b.gold - a.gold)[0]; modifyHp(t, ev.val); } break;
      case "status_low": if (alive.length) { const t = [...alive].sort((a, b) => a.hp - b.hp)[0]; applyStatus(t, ev.status, 2); } break;
      case "draw_low": if (alive.length) { const t = [...alive].sort((a, b) => a.hand.length - b.hand.length)[0]; for (let i = 0; i < (ev.val || 2); i++) drawCard(t); } break;
      case "swap_gold":
        if (alive.length >= 2) {
          const [a, b] = alive;
          const tmp = a.gold; a.gold = b.gold; b.gold = tmp;
        }
        break;
      case "rotate_gold":
        if (alive.length >= 2) {
          const last = alive[alive.length - 1].gold;
          for (let i = alive.length - 1; i > 0; i--) alive[i].gold = alive[i - 1].gold;
          alive[0].gold = last;
        }
        break;
      case "equalize_small":
        if (alive.length >= 2) {
          const sorted = [...alive].sort((a, b) => b.hp - a.hp);
          modifyHp(sorted[0], -4);
          modifyHp(sorted[sorted.length - 1], 4);
        }
        break;
      case "change_field": state.field = rand(WORLD.fields); addLog(`เปลี่ยนสนามเป็น: ${state.field.name}`, "ev"); break;
      case "spawn_boss": if (!state.boss) spawnBoss(); break;
      case "gender_swap_all":
        if (state.prefs.enabledPacks.gender) {
          alive.forEach((p) => {
            p.gender = p.gender === "male" ? "female" : p.gender === "female" ? "male" : p.gender === "femboy" ? "tomboy" : "femboy";
          });
        }
        break;
      case "purge_ghosts":
        state.players.forEach((p) => { if (p.ghost) { p.ghostUsedThisTurn = true; } });
        alive.forEach((p) => p.mp = clamp(p.mp + 2, 0, 99));
        break;
      case "buff_p0":
        if (alive.length) {
          const low = [...alive].sort((a, b) => a.hp - b.hp)[0];
          low.buffAtk += ev.val;
        }
        break;
    }
    showImpact(`🎲 ${ev.name}`, [], "ev", ev.desc);
  }

  function processStartOfTurn(p) {
    p.ghostUsedThisTurn = false;
    if (p.dead) return;

    // Field & Time Cycle perks
    const tp = getTimePeriod();
    if (tp.id === "dawn") p.mp = clamp(p.mp + 1, 0, 99);
    if (state.field.id === "f_casino") p.gold = clamp(p.gold + 2, 0, 99);
    if (state.field.id === "f_bazaar") p.pity += 1;
    if (state.field.id === "f_heaven_gate") modifyHp(p, 1);
    if (state.field.id === "f_abyss_sea") delete p.statuses.burn;
    if (state.field.id === "f_maid_cafe" && (p.gender === "female" || p.gender === "femboy" || p.maidAura)) modifyHp(p, 2);
    if (state.field.id === "f_thunder_peak" && chance(0.15)) modifyHp(p, -2);
    if (state.field.id === "f_arctic" && chance(0.15)) applyStatus(p, "frostbite", 2);

    // Forms regen
    p.formsActive.forEach((fid) => {
      const f = FORM_MAP[fid];
      if (f?.mpRegen) p.mp = clamp(p.mp + f.mpRegen, 0, 99);
      if (f?.healRegen) modifyHp(p, f.healRegen);
    });

    // Sins passive start
    if (p.sinId === "greed" && p.gold < 5) modifyHp(p, -1);
    if (p.sinAwakenedTurns > 0) {
      p.sinAwakenedTurns--;
      if (p.sinId === "sloth") modifyHp(p, 4);
      if (p.sinId === "gluttony") p.mp = clamp(p.mp + 2, 0, 99);
    }

    // Summon slot 3-4 upkeep (-1 MP each)
    const extraSlots = Math.max(0, p.summons.length - 2);
    if (extraSlots > 0) p.mp = clamp(p.mp - extraSlots, 0, 99);

    // Yuri ship bonus
    if (p.yuriTurns > 0) {
      p.yuriTurns--;
      const partner = state.players[p.yuriPartnerId];
      if (partner && !partner.dead) {
        modifyHp(p, 3);
        p.tempDef += 2;
      }
    }

    // Domain ticks
    if (state.domain) {
      if (state.domain.ownerId !== p.id && state.domain.dot) {
        modifyHp(p, -state.domain.dot, "domain", { elem: state.domain.elem || "Dark" });
        addLog(`อาณาเขต [${state.domain.name}] ตอด ${p.name} -${state.domain.dot} HP`, "dmg");
      }
      if (state.domain.ownerId === p.id) {
        state.domain.turns--;
        if (state.domain.turns <= 0) {
          addLog(`อาณาเขต [${state.domain.name}] สลายตัวลง`, "sys");
          state.domain = null;
        }
      }
    }

    // Time Bomb tick
    if (p.timeBomb) {
      p.timeBomb.turns--;
      addLog(`💣 ระเบิดเวลาบนตัว ${p.name} เหลือ ${p.timeBomb.turns} เทิร์น!`, "dmg");
      if (p.timeBomb.turns <= 0) {
        const dmg = p.timeBomb.dmg;
        p.timeBomb = null;
        addLog(`💥 ตูม!! ระเบิดเวลาทำงาน ${dmg} DMG หมู่!`, "dmg");
        alivePlayers().forEach((ap) => modifyHp(ap, -dmg, "time_bomb", { elem: "Fire" }));
        showImpact(`💥 ระเบิดเวลา! -${dmg} DMG`, [], "dmg");
        window.GF_AUDIO?.play("crit");
      }
    }

    // Status DoT + Escalation + Plague Spread
    Object.keys({ ...p.statuses }).forEach((sid) => {
      const s = STATUS_MAP[sid];
      if (!s) return;
      if (s.id === "heaven") { modifyHp(p, 3); p.mp = clamp(p.mp + 1, 0, 99); }
      if (s.dot) {
        const extra = (sid === "bleed" && state.field.id === "f_blood_moon") || (sid === "rot" && state.field.id === "f_rot_swamp") ? 1 : 0;
        modifyHp(p, -(s.dot + extra), sid);
      }
      if (s.soulDot && state.round % 2 === 0) {
        p.soul = clamp(p.soul - s.soulDot, 0, 10);
        if (p.soul <= 0) { p.hp = 0; p.dead = true; p.ghost = true; addLog(`💀 ${p.name} Soul หมดสิ้น!`, "dmg"); }
      }
      if (s.spread && chance(0.25)) {
        const others = alivePlayers().filter((x) => x.id !== p.id);
        if (others.length) applyStatus(rand(others), sid, 3);
      }
      p.statuses[sid]--;
      if (p.statuses[sid] <= 0) {
        delete p.statuses[sid];
        if (s.escalatesTo) {
          applyStatus(p, s.escalatesTo, 3);
          addLog(`⚠ โรคบนตัว ${p.name} ลุกลามเป็น [${STATUS_MAP[s.escalatesTo].label}]!`, "dmg");
        }
      }
    });

    // Summons turn actions
    p.summons.forEach((sm) => {
      const foes = alivePlayers().filter((x) => x.id !== p.id);
      if (sm.effect === "heal_owner_2") modifyHp(p, 2);
      if (sm.effect === "heal_owner_3") modifyHp(p, 3);
      if (sm.effect === "regen_mp_1") p.mp = clamp(p.mp + 1, 0, 99);
      if (sm.effect === "gold_1") p.gold = clamp(p.gold + 1, 0, 99);
      if (sm.effect === "quench_burn") delete p.statuses.burn;
      if (sm.effect === "adapt_heal") modifyHp(p, 2);
      if (foes.length && sm.atk > 0) {
        const f = rand(foes);
        const bonus = state.field.id === "f_shadow_realm" ? 1 : 0;
        const dmg = sm.atk + bonus;
        modifyHp(f, -dmg, "summon", { elem: sm.element });
        if (sm.effect === "burn_hit" && chance(0.35)) applyStatus(f, "burn", 2);
        if (sm.effect === "shock_hit" && chance(0.35)) applyStatus(f, "shock", 2);
        if (sm.effect === "bleed_hit" && chance(0.35)) applyStatus(f, "bleed", 2);
        if (sm.effect === "poison_hit" && chance(0.4)) applyStatus(f, "poison", 2);
        if (sm.effect === "curse_hit" && chance(0.3)) applyStatus(f, "curse", 2);
        if (sm.effect === "plague_hit" && chance(0.3)) { applyStatus(f, "plague", 2); modifyHp(p, 1); }
        if (sm.effect === "charm_hit" && chance(0.35)) applyStatus(f, "charm", 2);
        if (sm.effect === "steal_gold_2") { const st = Math.min(2, f.gold); f.gold -= st; p.gold = clamp(p.gold + st, 0, 99); }
        if (sm.effect === "lifesteal_1") modifyHp(p, 2);
        addLog(`🐾 [${sm.name}] ของ ${p.name} โจมตี ${f.name} -${dmg}`, "dmg");
      }
    });

    // Charging skill release
    if (p.charging) {
      p.charging.turnsLeft--;
      if (p.charging.turnsLeft <= 0) {
        const ch = p.charging;
        p.charging = null;
        addLog(`⚡ ${p.name} ปล่อยท่าชาร์จ [${ch.card.name}]!`, "ev");
        const tgt = state.players[ch.targetId] && !state.players[ch.targetId].dead
          ? state.players[ch.targetId]
          : rand(alivePlayers().filter((x) => x.id !== p.id));
        if (tgt) resolveAttack(p, tgt, ch.card, [], true);
      }
    }

    // Refill card if hand low
    while (p.hand.length < 5) drawCard(p);
  }

  function processBossTurn() {
    if (!state.boss || !state.matchActive) return;
    const b = state.boss;
    const alive = alivePlayers();
    if (!alive.length) return;
    const tgt = rand(alive);
    const dmg = b.atk;
    modifyHp(tgt, -dmg, "boss", { elem: b.element });
    addLog(`👹 บอส [${b.name}] โจมตี ${tgt.name} -${dmg} HP`, "dmg");
  }

  function resolveAttack(attacker, target, mainCard, subCards = [], bypassParry = false) {
    if (!target || target.dead) return;
    // Check taunt summon first
    if (!mainCard.aoe && !bypassParry) {
      const tauntIdx = target.summons.findIndex((s) => s.taunt);
      if (tauntIdx >= 0) {
        const sm = target.summons[tauntIdx];
        const raw = (mainCard.atk || 4) + subCards.reduce((s, x) => s + (x.bonusAtk || 0), 0);
        sm.curHp -= raw;
        addLog(`🛡 Summon [${sm.name}] Taunt รับแทน ${target.name} -${raw}!`, "sys");
        if (sm.curHp <= 0) {
          target.summons.splice(tauntIdx, 1);
          addLog(`💀 Summon [${sm.name}] ของ ${target.name} ถูกทำลาย!`, "dmg");
        }
        showImpact(`Taunt! ${sm.name} รับแทน`, [{ label: `-${raw}`, cls: "blue" }], "parry");
        return;
      }
    }

    // Calculate raw damage
    let atkBase = mainCard.atk || 0;
    if (mainCard.trashToOp && (attacker.hp <= 40 || countDiseases(attacker) > 0)) atkBase = 11;
    if (mainCard.scalingTag === "rank_f") {
      atkBase += Math.min(8, attacker.rankFUses * 2);
      attacker.rankFUses++;
    }
    let elem = mainCard.element || "Neutral";
    let lifesteal = mainCard.lifesteal || 0;
    let pierceDef = mainCard.pierceDef || 0;
    let piercePct = mainCard.piercePct || 0;
    let statusToApply = mainCard.status || null;
    let statusChance = mainCard.statusChance || 0;
    let hits = mainCard.hits || 1;

    subCards.forEach((sc) => {
      atkBase += sc.bonusAtk || 0;
      if (sc.coatElement) elem = sc.coatElement;
      if (sc.lifestealBonus) lifesteal = Math.max(lifesteal, sc.lifestealBonus);
      if (sc.pierceDef) pierceDef += sc.pierceDef;
      if (sc.status && !statusToApply) { statusToApply = sc.status; statusChance = sc.statusChance || 0.4; }
      if (sc.extraHit) hits++;
    });

    if (mainCard.furiosoBonus && subCards.length >= 2) atkBase += 6;
    if (attacker.buffAtk) { atkBase += attacker.buffAtk; attacker.buffAtk = 0; }
    if (attacker.formsActive.length) {
      attacker.formsActive.forEach((fid) => {
        const f = FORM_MAP[fid];
        if (f?.atkBonus) atkBase += f.atkBonus;
        if (f?.lifestealBonus) lifesteal += f.lifestealBonus;
      });
    }
    if (attacker.sinId === "wrath" && attacker.hp <= 40) atkBase += 3;
    if (attacker.sinId === "envy" && (target.hp > attacker.hp || target.gold > attacker.gold)) atkBase += 2;
    if (attacker.sinAwakenedTurns > 0 && attacker.sinId === "pride") atkBase += 4;
    if (attacker.sinAwakenedTurns > 0 && attacker.sinId === "wrath") { atkBase += 5; piercePct = Math.max(piercePct, 0.35); }
    if (mainCard.id === "sg_s2ca") atkBase += attacker.songStacks * 2;
    if (mainCard.doomYuri && (target.yuriPartnerId !== null || target.gender === "female" || target.gender === "tomboy")) {
      atkBase += 4;
      target.yuriPartnerId = null; target.yuriTurns = 0;
      applyStatus(target, "curse", 2);
      applyStatus(target, "exhaust", 2);
      attacker.mp = clamp(attacker.mp + 2, 0, 99);
    }
    if (mainCard.antiDark && (elem === "Light" && (target.statuses.curse || target.statuses.dark_cloud))) atkBase += mainCard.antiDark;
    if (attacker.statuses.exhaust) atkBase = Math.max(1, atkBase - 2);
    if (attacker.statuses.fever) atkBase = Math.max(1, atkBase - 1);

    const tp = getTimePeriod();
    if (lifesteal > 0 && (tp.id === "night" || state.field.id === "f_eclipse")) lifesteal = Math.max(lifesteal, 0.75);

    const totalBase = (atkBase * hits) + elementMod(elem, target.lastElemHit || "Neutral");

    // Crit check
    let isCrit = false;
    if (mainCard.critChance && chance(mainCard.critChance)) {
      isCrit = true;
    }
    const finalIncoming = Math.max(1, Math.round(isCrit ? totalBase * (mainCard.critMult || 1.75) : totalBase));

    // Dodge check
    if (target.dodgeNext && !mainCard.ignoreDodge) {
      target.dodgeNext = false;
      addLog(`💨 ${target.name} หลบ [${mainCard.name}] ได้สำเร็จ!`, "heal");
      showImpact(`DODGE! ${target.name} หลบได้`, [], "parry");
      return;
    }
    if (!mainCard.ignoreDodge && ((attacker.statuses.fog && chance(0.25)) || (attacker.statuses.blind && chance(0.35)) || (attacker.statuses.flash && chance(0.3)))) {
      addLog(`❌ ${attacker.name} ตีพลาดใส่ ${target.name}!`, "sys");
      showImpact(`MISS! โจมตีพลาด`, [], "parry");
      return;
    }

    // Asmodeus / Charm retaliation
    if (attacker.statuses.charm) {
      const tax = Math.min(2, attacker.gold);
      attacker.gold -= tax;
      target.gold = clamp(target.gold + tax, 0, 99);
    }

    // If attacking Player 0 and Player 0 has defense options -> OPEN PARRY/DEFENSE WINDOW!
    const defendCards = target.hand.filter((c) => c.kind === "armor" || c.parry);
    if (!bypassParry && target.id === 0 && !target.statuses.stun && defendCards.length > 0 && !mainCard.aoe) {
      state.pendingDefense = {
        attackerId: attacker.id,
        targetId: target.id,
        mainCard,
        subCards,
        incoming: finalIncoming,
        elem,
        lifesteal,
        pierceDef,
        piercePct,
        statusToApply,
        statusChance,
        isCrit,
        selectedDefenseIdxs: []
      };
      state.phase = "defense";
      startTimer("defense", state.prefs.defenseTimer, () => finishDefense([]));
      emit();
      return;
    }

    // Bot auto defense selection
    let chosenDef = [];
    if (!bypassParry && target.isBot && !target.statuses.stun && defendCards.length > 0 && finalIncoming >= 4) {
      const best = [...defendCards].sort((a, b) => (b.parry ? 15 : b.def || 0) - (a.parry ? 15 : a.def || 0))[0];
      chosenDef = [best];
    }

    applyFinalDamage(attacker, target, mainCard, finalIncoming, chosenDef, { elem, lifesteal, pierceDef, piercePct, statusToApply, statusChance, isCrit });
  }

  function toggleDefenseCard(handIdx) {
    if (!state.pendingDefense) return;
    const arr = state.pendingDefense.selectedDefenseIdxs;
    const pos = arr.indexOf(handIdx);
    if (pos >= 0) arr.splice(pos, 1);
    else arr.push(handIdx);
    window.GF_AUDIO?.play("select");
    emit();
  }

  function finishDefense(explicitIdxs = null) {
    if (!state.pendingDefense) return;
    if (watchdogId) { clearInterval(watchdogId); watchdogId = null; }
    const pd = state.pendingDefense;
    state.pendingDefense = null;
    state.phase = "action";
    const attacker = state.players[pd.attackerId];
    const target = state.players[pd.targetId];
    const idxs = explicitIdxs !== null ? explicitIdxs : pd.selectedDefenseIdxs;
    const usedCards = [];
    // Sort descending so splice keeps indices clean
    [...idxs].sort((a, b) => b - a).forEach((hi) => {
      if (target.hand[hi]) usedCards.push(target.hand.splice(hi, 1)[0]);
    });
    applyFinalDamage(attacker, target, pd.mainCard, pd.incoming, usedCards, pd);
    endPlayerTurn();
  }

  function applyFinalDamage(attacker, target, mainCard, incoming, defCards, meta) {
    let dmg = incoming;
    let reflected = 0;
    let nullified = false;
    let usedParry = false;

    // Remove bot def cards from hand
    if (target.isBot && defCards.length) {
      defCards.forEach((dc) => {
        const i = target.hand.indexOf(dc);
        if (i >= 0) target.hand.splice(i, 1);
      });
    }

    let defSum = target.tempDef;
    target.tempDef = 0;
    if (state.field.id === "f_iron_canyon" && defCards.length) defSum += 1;
    if (target.statuses.dark_cloud) defSum -= 2;
    if (target.statuses.frostbite) defSum -= 1;

    defCards.forEach((dc, idx) => {
      let d = dc.def || 0;
      if (idx === 0 && meta.pierceDef) d = Math.max(0, d - meta.pierceDef);
      if (dc.genderTransform) applyGenderTransform(target, dc.genderTransform.from, dc.genderTransform.to);
      if (dc.genderBonus && dc.genderBonus.states.includes(target.gender)) {
        d += dc.genderBonus.def || 0;
        if (dc.genderBonus.mpGain) target.mp = clamp(target.mp + dc.genderBonus.mpGain, 0, 99);
        if (dc.genderBonus.maidAura) target.maidAura = true;
      }
      if (dc.fullNull) nullified = true;
      if (dc.parry) usedParry = true;
      if (dc.reflectPct) reflected += Math.round(incoming * dc.reflectPct);
      if (dc.reflectFlat) reflected += dc.reflectFlat;
      if (dc.goldOnBlock) target.gold = clamp(target.gold + dc.goldOnBlock, 0, 99);
      if (dc.mpGainOnBlock) target.mp = clamp(target.mp + dc.mpGainOnBlock, 0, 99);
      if (dc.healSelf) modifyHp(target, dc.healSelf);
      if (dc.draw) for (let i = 0; i < dc.draw; i++) drawCard(target);
      if (dc.halfSelfHpCap) modifyHp(target, -Math.min(dc.halfSelfHpCap, Math.floor(target.hp * 0.2)));
      if (dc.statusSelf) applyStatus(target, dc.statusSelf, 2);
      if (dc.blockElement && dc.blockElement === meta.elem) d += Math.floor(incoming * 0.35);
      defSum += d;
    });

    if (target.statuses.petrify) dmg = Math.round(dmg * 0.7);
    if (target.statuses.blessed) dmg = Math.round(dmg * 0.7);
    if (target.sinAwakenedTurns > 0 && target.sinId === "sloth") dmg = Math.round(dmg * 0.65);

    if (nullified) {
      dmg = 0;
      window.GF_AUDIO?.play("parry");
    } else {
      const effectiveDef = Math.max(0, Math.round(defSum * (1 - (meta.piercePct || 0))));
      dmg = Math.max(0, dmg - effectiveDef);
      if (dmg === 0 && usedParry) window.GF_AUDIO?.play("parry");
      else if (defCards.length && dmg < incoming) window.GF_AUDIO?.play("block");
      else if (meta.isCrit) window.GF_AUDIO?.play("crit");
      else window.GF_AUDIO?.play("hit");
    }

    target.lastElemHit = meta.elem;
    if (target.id === attacker.id && dmg === 0) return;

    const deltas = [];
    if (dmg > 0) {
      modifyHp(target, -dmg, mainCard.id, { elem: meta.elem });
      deltas.push({ label: `${target.name} -${dmg} HP`, cls: "red" });
      if (attacker.id === 0) {
        state.stats.dmgDealt += dmg;
        if (dmg > state.stats.maxTurnDmg) state.stats.maxTurnDmg = dmg;
        if (dmg >= 18) unlockAch("ach_over_9000");
        saveStats(state.stats);
      }
      if (mainCard.soulDmg) target.soul = clamp(target.soul - mainCard.soulDmg, 0, 10);
      if (mainCard.goldOnHit) attacker.gold = clamp(attacker.gold + mainCard.goldOnHit, 0, 99);
      if (mainCard.mpGainOnHit) attacker.mp = clamp(attacker.mp + mainCard.mpGainOnHit, 0, 99);
      if (attacker.sinId === "greed") {
        const stolen = Math.min(2, target.gold);
        target.gold -= stolen; attacker.gold = clamp(attacker.gold + stolen, 0, 99);
      }
      if (mainCard.quenchBurn) delete target.statuses.burn;
      if (meta.statusToApply && chance(meta.statusChance || 0.4)) applyStatus(target, meta.statusToApply, 3);
      if (state.field.id === "f_caelid" && chance(0.2)) applyStatus(target, "rot", 3);
      if (meta.lifesteal > 0) {
        const healAmt = Math.max(1, Math.round(dmg * meta.lifesteal));
        modifyHp(attacker, healAmt, "lifesteal");
        deltas.push({ label: `${attacker.name} +${healAmt} HP`, cls: "green" });
      }
    } else {
      deltas.push({ label: `BLOCKED / PARRY!`, cls: "blue" });
      if (target.sinId === "pride") { target.mp = clamp(target.mp + 2, 0, 99); target.buffAtk += 1; }
    }

    if (reflected > 0 && !mainCard.ranged) {
      modifyHp(attacker, -reflected, "reflect");
      deltas.push({ label: `สะท้อน ${attacker.name} -${reflected}`, cls: "gold" });
    }

    if (mainCard.antiDomain && state.domain) {
      addLog(`💥 [${mainCard.name}] ทำลายอาณาเขต [${state.domain.name}]!`, "ev");
      state.domain = null;
    }

    if (mainCard.dispel) {
      target.buffAtk = 0; target.dodgeNext = false;
      Object.keys(target.statuses).forEach((k) => { if (STATUS_MAP[k]?.kind === "buff") delete target.statuses[k]; });
      addLog(`✦ Dispel! ล้างบัฟทั้งหมดบน ${target.name}`, "sys");
    }

    const headText = `${attacker.name} ใช้ [${mainCard.name}] → ${target.name}${meta.isCrit ? " (CRIT!)" : ""}`;
    addLog(headText + (dmg > 0 ? ` (-${dmg} HP)` : " (กันหมด!)"), dmg > 0 ? "dmg" : "heal");
    showImpact(headText, deltas, dmg > 0 ? "dmg" : "parry");
  }

  function playSelectedCards() {
    const p = currentPlayer();
    if (!p || p.isBot || state.phase !== "action" || p.dead) return;
    if (state.selectedMainIdx === null) { addLog("เลือกการ์ดหลัก 1 ใบก่อน!", "sys"); emit(); return; }

    const mainCard = p.hand[state.selectedMainIdx];
    const subCards = state.selectedSubIdxs.map((i) => p.hand[i]).filter(Boolean);
    if (!mainCard) return;

    const totalMp = (mainCard.mp || 0) + subCards.reduce((s, c) => s + (c.mp || 0), 0)
      + (p.sinId === "gluttony" && mainCard.kind === "miracle" ? 1 : 0)
      - (mainCard.demonPact && p.sinId ? 2 : 0);
    if (p.mp < Math.max(0, totalMp)) {
      addLog(`MP ไม่พอ! ต้องการ ${totalMp} MP`, "sys");
      window.GF_AUDIO?.play("warning");
      emit();
      return;
    }
    if (mainCard.goldCost && p.gold < mainCard.goldCost) {
      addLog(`เงินไม่พอ! ต้องการ $${mainCard.goldCost}`, "sys");
      emit();
      return;
    }
    if (p.statuses.silence && (mainCard.kind === "miracle" || mainCard.domain)) {
      addLog("ติดสถานะ Silence! ใช้ Miracle/Domain ไม่ได้ในเทิร์นนี้", "sys");
      emit();
      return;
    }

    // Target check
    let target = state.players[state.targetId];
    if (mainCard.kind === "revive") {
      if (!target || !target.dead) target = state.players.find((x) => x.dead);
      if (!target) { addLog("ไม่มีผู้เล่นที่ตายให้ชุบชีวิต!", "sys"); emit(); return; }
    } else if (mainCard.atk || mainCard.tradeMode || mainCard.genderForce || mainCard.nerfTarget) {
      if (!mainCard.aoe && (!target || target.dead || target.id === p.id)) {
        const foes = alivePlayers().filter((x) => x.id !== p.id);
        target = foes[0] || p;
      }
    } else {
      if (!target || target.dead) target = p;
    }

    // Consume cards
    p.mp = clamp(p.mp - Math.max(0, totalMp), 0, 99);
    if (mainCard.goldCost) p.gold = clamp(p.gold - mainCard.goldCost, 0, 99);
    if (mainCard.selfHpCost) modifyHp(p, -mainCard.selfHpCost);
    if (mainCard.soulCost) p.soul = clamp(p.soul - mainCard.soulCost, 0, 10);

    const removeIdxs = [state.selectedMainIdx, ...state.selectedSubIdxs].sort((a, b) => b - a);
    removeIdxs.forEach((i) => p.hand.splice(i, 1));
    state.selectedMainIdx = null;
    state.selectedSubIdxs = [];

    const extraTurn = executeCard(p, target, mainCard, subCards);
    if (state.phase === "defense" || state.pendingModal) { emit(); return; }
    if (extraTurn) {
      addLog(`⏱ ${p.name} ได้เล่นต่ออีก 1 เทิร์นทันที!`, "ev");
      startTimer("turn", state.prefs.turnTimer, () => autoSkipTurn());
      emit();
      return;
    }
    endPlayerTurn();
  }

  function executeCard(p, target, mainCard, subCards = []) {
    if (mainCard.oncePerMatch) p.onceUsed[mainCard.id] = true;
    if (mainCard.songStack) p.songStacks += mainCard.songStack;
    if (mainCard.spinPoint) p.spinPoints += mainCard.spinPoint;
    checkForms(p, mainCard);
    checkEvolution(p, mainCard);
    if (!mainCard.copyLast) state.lastPlayedCard = mainCard;

    // Collectibles
    if (mainCard.exodiaCollect) {
      p.exodiaCount++;
      addLog(`✨ ${p.name} เก็บชิ้นส่วน Exodia (${p.exodiaCount}/5)!`, "ev");
      if (p.exodiaCount >= 5) {
        unlockAch("ach_exodia");
        alivePlayers().filter((x) => x.id !== p.id).forEach((f) => modifyHp(f, -999));
        showImpact("EXODIA OBLITERATE!!", [{ label: "ชนะทันที!", cls: "gold" }], "parry");
        return false;
      }
    }
    if (mainCard.dragonBallCollect) {
      p.dragonBalls++;
      addLog(`🟠 ${p.name} เก็บ Dragon Ball (${p.dragonBalls}/7)!`, "ev");
      if (p.dragonBalls >= 7) {
        p.dragonBalls = 0;
        unlockAch("ach_shenron");
        modifyHp(p, 90); p.mp = clamp(p.mp + 30, 0, 99); p.gold = clamp(p.gold + 30, 0, 99);
        addLog(`🐉 Shenron ปรากฏ! ฟื้น HP เต็ม +30 MP +$30!`, "ev");
        showImpact("🐉 เทพมังกร Shenron ประทานพร!", [{ label: "HP FULL", cls: "green" }, { label: "+$30", cls: "gold" }], "heal");
      }
    }

    // Immediate non-attack perks
    if (mainCard.heal) {
      const amt = modifyHp(target, mainCard.heal + (p.sinId === "gluttony" ? 3 : 0));
      addLog(`💚 ${p.name} ใช้ [${mainCard.name}] ฮีล ${target.name} +${amt} HP`, "heal");
      if (p.maidAura && target.id !== p.id) p.gold = clamp(p.gold + 2, 0, 99);
      showImpact(`💚 ${mainCard.name}`, [{ label: `${target.name} +${amt} HP`, cls: "green" }], "heal");
      window.GF_AUDIO?.play("heal");
    }
    if (mainCard.mpGain) p.mp = clamp(p.mp + mainCard.mpGain, 0, 99);
    if (mainCard.goldGain) { p.gold = clamp(p.gold + mainCard.goldGain, 0, 99); window.GF_AUDIO?.play("coin"); }
    if (mainCard.soulGain) target.soul = clamp(target.soul + mainCard.soulGain, 0, 10);
    if (mainCard.pityGain) p.pity += mainCard.pityGain;
    if (mainCard.buffAtk) p.buffAtk += mainCard.buffAtk;
    if (mainCard.defGain) p.tempDef += mainCard.defGain;
    if (mainCard.guts) { p.gutsActive = true; addLog(`💪 ${p.name} เปิดสถานะ Guts กันตาย!`, "heal"); }
    if (mainCard.dodgeNext) p.dodgeNext = true;
    if (mainCard.slotUnlock) unlockSummonSlot(p, true);
    if (mainCard.cleanse) cleansePlayer(target, mainCard.cleanseCount || 1, mainCard.cleanseTags || null, !!mainCard.cleanseAll);
    if (mainCard.purgeGhost) state.players.forEach((x) => { if (x.ghost) x.ghostUsedThisTurn = true; });
    if (mainCard.statusSelf) applyStatus(p, mainCard.statusSelf, 2);
    if (mainCard.draw) for (let i = 0; i < mainCard.draw; i++) drawCard(p);
    if (mainCard.scouter) {
      addLog(`📡 ส่องพลัง ${target.name}: HP ${target.hp}, MP ${target.mp}, $${target.gold}, การ์ด ${target.hand.length} ใบ`, "sys");
      if (mainCard.easterEgg === "over9000") unlockAch("ach_over_9000");
      if (!p.isBot) {
        showImpact(`📡 ส่อง ${target.name}`, [{ label: `HP ${target.hp}`, cls: "green" }, { label: `การ์ด ${target.hand.length}`, cls: "blue" }], "parry", target.hand.slice(0, 4).map((c) => c.name).join(" • "));
      }
    }

    // Gender cards
    if (mainCard.genderSwap && state.prefs.enabledPacks.gender) {
      const t = target || p;
      t.gender = t.gender === "male" ? "female" : t.gender === "female" ? "male" : t.gender === "femboy" ? "male" : "female";
      addLog(`⚧ สลับเพศ ${t.name} → [${CORE.genders.all[t.gender].label}]`, "ev");
    }
    if (mainCard.genderForce && state.prefs.enabledPacks.gender && target.gender === mainCard.genderForce.targetFrom) {
      target.gender = mainCard.genderForce.to;
      if (mainCard.genderForce.extraStatus) applyStatus(target, mainCard.genderForce.extraStatus, 2);
    }
    if (mainCard.yuriShip && state.prefs.enabledPacks.gender && target.id !== p.id) {
      p.yuriPartnerId = target.id; p.yuriTurns = 2;
      target.yuriPartnerId = p.id; target.yuriTurns = 2;
      addLog(`💞 จับคู่จิ้นยูริ! ${p.name} ↔ ${target.name} (+3 HP / +2 DEF 2 รอบ)`, "ev");
    }

    // Revive
    if (mainCard.kind === "revive" && target.dead) {
      target.dead = false; target.ghost = false;
      target.hp = clamp(mainCard.reviveHp || 20, 1, target.maxHp);
      target.soul = clamp(mainCard.reviveSoul || 4, 1, 10);
      window.GF_AUDIO?.play("evo");
      addLog(`✨ ชุบชีวิต! ${target.name} ฟื้นคืนชีพด้วย HP ${target.hp}!`, "ev");
      showImpact(`✨ ชุบชีวิต ${target.name}!`, [{ label: `HP ${target.hp}`, cls: "green" }], "heal");
    }

    // Domain
    if (mainCard.domain) {
      state.domain = { ...JSON.parse(JSON.stringify(mainCard.domain)), ownerId: p.id };
      if (state.field.id === "f_shibuya") state.domain.turns++;
      window.GF_AUDIO?.play("domain");
      addLog(`🌀 กางอาณาเขต! [${state.domain.name}] (${state.domain.turns} เทิร์น)`, "ev");
      showImpact(`🌀 ${state.domain.name}!`, [], "parry");
    }

    // Time Bomb
    if (mainCard.timeBombTurns) {
      target.timeBomb = { turns: mainCard.timeBombTurns, dmg: mainCard.timeBombDmg || 9, ownerId: p.id };
      addLog(`💣 ติดตั้งระเบิดเวลาบน ${target.name} (${mainCard.timeBombTurns} เทิร์น → ${mainCard.timeBombDmg} DMG หมู่)`, "dmg");
    }

    // Summons
    if (mainCard.summonId) addSummon(p, mainCard.summonId);
    if (mainCard.demonPact) {
      const preferred = p.sinId ? SF.summons.find((s) => s.sinId === p.sinId) : null;
      const pool = preferred ? [preferred] : SF.summons.filter((s) => s.group === "demon");
      addSummon(p, rand(pool).id);
    }
    if (mainCard.summonPool) {
      const grp = SF.summons.filter((s) => s.group === mainCard.summonPool);
      if (grp.length) addSummon(p, rand(grp).id);
    }
    if (mainCard.adaptWheel) {
      p.adaptWheelPts++;
      if (p.adaptWheelPts >= 4) { p.adaptWheelPts = 0; addSummon(p, "ts_mahoraga"); }
      else addLog(`☸ หมุนวงล้อปรับตัว (${p.adaptWheelPts}/4)`, "sys");
    }

    // Trade
    if (mainCard.tradeMode) {
      if (mainCard.tradeMode === "black_market") {
        if (mainCard.freeTicket || p.gold >= 10) {
          if (!mainCard.freeTicket) p.gold -= 10;
          const got = drawCard(p, rand(["A", "S", "SS"]));
          if (got) addLog(`🪙 ตลาดมืด! ${p.name} ได้รับ [${got.name}]`, "ev");
        }
      } else if (mainCard.tradeMode === "steal" && target.id !== p.id) {
        const stolen = Math.min(5, target.gold);
        target.gold -= stolen; p.gold = clamp(p.gold + stolen, 0, 99);
        addLog(`🕵️ ${p.name} ฉกเงิน $${stolen} จาก ${target.name}!`, "ev");
      } else if (mainCard.tradeMode === "buy" && target.id !== p.id && target.hand.length) {
        const picked = target.hand.pop();
        const price = Math.max(1, (picked.price || 4) - (p.maidAura ? 2 : 0));
        const pay = Math.min(price, p.gold);
        p.gold -= pay; target.gold = clamp(target.gold + pay, 0, 99);
        p.hand.push(picked);
        addLog(`🛒 ${p.name} บังคับซื้อ [${picked.name}] จาก ${target.name} ($${pay})`, "ev");
      } else if (mainCard.tradeMode === "sell" && target.id !== p.id && p.hand.length) {
        const picked = p.hand.pop();
        const price = (picked.price || 4) + (p.sinId === "greed" ? 2 : 0) + (state.field.id === "f_bazaar" ? 2 : 0);
        const pay = Math.min(price, target.gold);
        target.gold -= pay; p.gold = clamp(p.gold + pay, 0, 99);
        target.hand.push(picked);
        addLog(`💸 ${p.name} ยัดขาย [${picked.name}] ให้ ${target.name} (+$${pay})`, "ev");
      } else if (mainCard.tradeMode === "exchange" && target.id !== p.id && p.hand.length && target.hand.length) {
        const a = p.hand.pop(); const b = target.hand.pop();
        p.hand.push(b); target.hand.push(a);
        addLog(`🔄 ${p.name} สลับการ์ดกับ ${target.name}!`, "ev");
      } else if (mainCard.tradeMode === "curse_sell") {
        applyStatus(target, "curse", 2);
        p.gold = clamp(p.gold + 7, 0, 99);
        addLog(`😈 ${p.name} ยัดคำสาปขายให้ ${target.name} รับ +$7`, "ev");
      }
    }
    if (mainCard.lootbox) {
      drawCard(p, rand(["A", "S", "SS"]));
      addLog(`🎁 เปิด Lootbox! ได้รับการ์ดหายาก 1 ใบ`, "ev");
    }
    if (mainCard.isekai) { state.field = rand(WORLD.fields); addLog(`🚚 ทรัคซังพุ่ง! ย้ายสนามไป ${state.field.name}`, "ev"); }
    if (mainCard.nerfTarget) { target.buffAtk = Math.max(-3, target.buffAtk - 3); addLog(`🔧 เนิร์ฟ ${target.name} (-3 ATK)`, "sys"); }
    if (mainCard.aoeStatus) alivePlayers().filter((x) => x.id !== p.id).forEach((f) => applyStatus(f, mainCard.aoeStatus, 2));
    if (mainCard.copyLast && state.lastPlayedCard && state.lastPlayedCard.id !== mainCard.id) {
      addLog(`🪞 ก๊อปปี้เอฟเฟกต์ [${state.lastPlayedCard.name}]!`, "ev");
      executeCard(p, target, state.lastPlayedCard, []);
    }

    // Charge attack queue
    if (mainCard.chargeTurns && mainCard.chargeTurns > 0) {
      p.charging = { card: { ...mainCard, chargeTurns: 0 }, targetId: target.id, turnsLeft: mainCard.chargeTurns };
      addLog(`⏳ ${p.name} กำลังชาร์จ [${mainCard.name}] (${mainCard.chargeTurns} เทิร์น)!`, "ev");
      return false;
    }

    // Attack execution
    if (mainCard.atk && mainCard.atk > 0) {
      if (state.boss && target === "boss") {
        const dmg = mainCard.atk + subCards.reduce((s, x) => s + (x.bonusAtk || 0), 0);
        state.boss.curHp -= dmg;
        addLog(`⚔ ${p.name} โจมตีบอส [${state.boss.name}] -${dmg}!`, "dmg");
        if (state.boss.curHp <= 0) {
          p.gold = clamp(p.gold + state.boss.rewardGold, 0, 99);
          drawCard(p, state.boss.rewardTier);
          addLog(`🏆 ปราบบอส [${state.boss.name}]! รับ +$${state.boss.rewardGold} และการ์ดรางวัล!`, "ev");
          state.boss = null;
        }
      } else if (mainCard.aoe) {
        alivePlayers().filter((x) => x.id !== p.id).forEach((f) => resolveAttack(p, f, mainCard, subCards, true));
      } else {
        resolveAttack(p, target, mainCard, subCards, false);
      }
    }

    if (mainCard.status && !mainCard.atk && target && !target.dead) {
      if (chance(mainCard.statusChance || 1)) applyStatus(target, mainCard.status, 3);
    }

    return !!mainCard.extraTurn;
  }

  function attackBossWithSelected() {
    const p = currentPlayer();
    if (!p || p.isBot || !state.boss || state.selectedMainIdx === null) return;
    const card = p.hand[state.selectedMainIdx];
    if (!card || !card.atk) { addLog("เลือกการ์ดอาวุธ/โจมตีเพื่อตีบอส!", "sys"); emit(); return; }
    p.hand.splice(state.selectedMainIdx, 1);
    const subCards = state.selectedSubIdxs.map((i) => p.hand[i]).filter(Boolean);
    state.selectedMainIdx = null; state.selectedSubIdxs = [];
    executeCard(p, "boss", card, subCards);
    endPlayerTurn();
  }

  function prayAction() {
    const p = currentPlayer();
    if (!p || p.isBot || state.phase !== "action" || p.dead) return;
    const bonus = (p.sinId === "sloth" ? 2 : 0) + (state.field.id === "f_hakurei" ? 1 : 0);
    modifyHp(p, 2 + bonus);
    p.mp = clamp(p.mp + 3 + bonus, 0, 99);
    drawCard(p);
    window.GF_AUDIO?.play("heal");
    addLog(`🙏 ${p.name} พักภาวนา (+${2 + bonus} HP / +${3 + bonus} MP / จั่ว 1)`, "heal");
    endPlayerTurn();
  }

  function discardSellSelected() {
    const p = currentPlayer();
    if (!p || p.isBot || state.selectedMainIdx === null || state.phase !== "action") return;
    const card = p.hand.splice(state.selectedMainIdx, 1)[0];
    state.selectedMainIdx = null; state.selectedSubIdxs = [];
    const gain = Math.max(1, Math.floor((card.price || 2) * 0.6)) + (p.sinId === "greed" ? 2 : 0);
    p.gold = clamp(p.gold + gain, 0, 99);
    drawCard(p);
    window.GF_AUDIO?.play("coin");
    addLog(`💰 ขาย [${card.name}] ได้ +$${gain} และจั่ว 1 ใบ`, "ev");
    emit();
  }

  function activateSinAwaken() {
    const p = currentPlayer();
    if (!p || !p.sinId || p.sinAwakenUsed || p.dead) return;
    p.sinAwakenUsed = true;
    p.sinAwakenedTurns = 2;
    const s = SIN_MAP[p.sinId];
    unlockAch("ach_sin_awaken");
    window.GF_AUDIO?.play("evo");
    addLog(`😈 ${p.name} ปลุกพลังบาป [${s.awakenedName}] (2 เทิร์น)!`, "ev");
    showImpact(`🔥 ${s.awakenedName}!`, [{ label: s.awakenedDesc, cls: "gold" }], "parry");
    emit();
  }

  function ghostHaunt(targetId) {
    const p0 = state.players[0];
    if (!p0 || !p0.ghost || p0.ghostUsedThisTurn || !state.matchActive) return;
    const t = state.players[targetId];
    if (!t || t.dead) return;
    p0.ghostUsedThisTurn = true;
    t.mp = clamp(t.mp - 1, 0, 99);
    t.tempDef -= 1;
    unlockAch("ach_ghost_revenge");
    addLog(`👻 วิญญาณอาฆาตของ ${p0.name} หลอก ${t.name}! (-1 MP / -1 DEF)`, "dmg");
    showImpact(`👻 หลอก ${t.name}!`, [{ label: "-1 MP / -1 DEF", cls: "blue" }], "parry");
    window.GF_AUDIO?.play("hell");
    emit();
  }

  function pickSinDraft(sinId) {
    const p0 = state.players[0];
    p0.sinId = sinId;
    p0.sinChoiceOffered = true;
    state.pendingModal = null;
    if (watchdogId) { clearInterval(watchdogId); watchdogId = null; }
    const s = SIN_MAP[sinId];
    addLog(`😈 คุณเลือกพันธสัญญาบาป [${s.name} — ${s.demonName}]!`, "ev");
    window.GF_AUDIO?.play("summon");
    emit();
    beginTurn();
  }

  function resolveEncounter(choice) {
    const enc = state.pendingModal?.encounter;
    const p0 = state.players[0];
    if (!enc || !p0) return;
    state.pendingModal = null;
    if (enc.id === "enc_beast_shrine") {
      if (choice === "A") unlockSummonSlot(p0, true);
      else if (p0.gold >= 5) { p0.gold -= 5; addSummon(p0, "elf_slave"); }
    } else if (enc.id === "enc_bonfire") {
      if (choice === "A") { modifyHp(p0, 14); p0.mp = clamp(p0.mp + 6, 0, 99); cleansePlayer(p0, 1); }
      else { p0.soul = clamp(p0.soul + 1, 0, 10); p0.pity += 4; }
    } else if (enc.id === "enc_beggar") {
      if (choice === "A" && p0.gold >= 4) { p0.gold -= 4; p0.pity += 6; drawCard(p0, "S"); }
      else p0.gold = clamp(p0.gold + 2, 0, 99);
    } else if (enc.id === "enc_merchant") {
      if (choice === "A" && p0.gold >= 8) { p0.gold -= 8; drawCard(p0, "A"); }
      else p0.gold = clamp(p0.gold + 7, 0, 99);
    } else if (enc.id === "enc_priest") {
      if (choice === "A" && p0.gold >= 4) { p0.gold -= 4; cleansePlayer(p0, 9, null, true); }
      else { applyStatus(p0, "blessed", 2); p0.soul = clamp(p0.soul + 1, 0, 10); }
    } else {
      if (choice === "A") { modifyHp(p0, 8); p0.mp = clamp(p0.mp + 5, 0, 99); }
      else { p0.gold = clamp(p0.gold + 5, 0, 99); drawCard(p0); }
    }
    addLog(`🏛 เผชิญหน้า [${enc.name}] สำเร็จ (เลือก ${choice})`, "ev");
    emit();
  }

  function buyShopDraft(itemId) {
    const it = WORLD.shopDraft.find((x) => x.id === itemId);
    if (!it || state.stats.carryGold < it.cost || state.stats.carryBuffs.includes(it.effect)) return;
    state.stats.carryGold -= it.cost;
    state.stats.carryBuffs.push(it.effect);
    saveStats(state.stats);
    window.GF_AUDIO?.play("coin");
    emit();
  }

  function autoSkipTurn() {
    const p = currentPlayer();
    if (!p || p.dead) { endPlayerTurn(); return; }
    p.mp = clamp(p.mp + 2, 0, 99);
    addLog(`⏰ หมดเวลา! ${p.name} พักเก็บ +2 MP`, "sys");
    endPlayerTurn();
  }

  function beginTurn() {
    if (!state.matchActive || checkVictory()) return;
    const p = currentPlayer();
    if (!p) return;

    // Offer Sin Draft to Player 0 right after Turn 6!
    if (p.id === 0 && !p.dead && state.round > CORE.constants.sinDraftAfterTurn && !p.sinChoiceOffered) {
      const shuffled = [...CORE.sins].sort(() => Math.random() - 0.5).slice(0, 2);
      state.pendingModal = { kind: "sin_draft", choices: shuffled };
      emit();
      return;
    }

    processStartOfTurn(p);
    if (checkVictory()) return;

    if (p.dead) {
      endPlayerTurn();
      return;
    }

    if (p.statuses.sleep || p.statuses.petrify || p.statuses.stun) {
      addLog(`⏭ ${p.name} ข้ามเทิร์นเนื่องจากสถานะควบคุม`, "sys");
      setTimeout(() => endPlayerTurn(), 450);
      emit();
      return;
    }

    if (p.isBot) {
      state.phase = "action";
      if (botTimeoutId) clearTimeout(botTimeoutId);
      botTimeoutId = setTimeout(() => runBotTurn(p), 520);
      emit();
    } else {
      state.phase = "action";
      // Keep default target on an alive enemy
      if (!state.players[state.targetId] || state.players[state.targetId].dead || state.targetId === 0) {
        const foe = alivePlayers().find((x) => x.id !== 0);
        if (foe) state.targetId = foe.id;
      }
      startTimer("turn", state.prefs.turnTimer, () => autoSkipTurn());
      emit();
    }
  }

  function runBotTurn(bot) {
    if (!state.matchActive || bot.dead) { endPlayerTurn(); return; }
    // Give bot sin after round 6 too
    if (state.round > CORE.constants.sinDraftAfterTurn && !bot.sinId) bot.sinId = rand(CORE.sins).id;

    // Cleanse if diseased
    if (countDiseases(bot) > 0) {
      const ci = bot.hand.findIndex((c) => c.cleanse);
      if (ci >= 0) {
        const card = bot.hand.splice(ci, 1)[0];
        executeCard(bot, bot, card, []);
        endPlayerTurn(); return;
      }
    }
    // Heal if low
    if (bot.hp < 38) {
      const hi = bot.hand.findIndex((c) => c.heal && (c.mp || 0) <= bot.mp);
      if (hi >= 0) {
        const card = bot.hand.splice(hi, 1)[0];
        executeCard(bot, bot, card, []);
        endPlayerTurn(); return;
      }
    }
    // Pick attack or utility
    const foes = alivePlayers().filter((x) => x.id !== bot.id);
    if (!foes.length) { checkVictory(); return; }
    const target = state.prefs.botDifficulty === "spicy"
      ? [...foes].sort((a, b) => a.hp - b.hp)[0]
      : rand(foes);

    const playable = bot.hand
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => (c.mp || 0) <= bot.mp && (c.goldCost || 0) <= bot.gold && c.kind !== "armor" && c.kind !== "sub_weapon" && c.kind !== "revive");

    if (playable.length) {
      const atkOnes = playable.filter(({ c }) => c.atk > 0);
      const pick = atkOnes.length ? rand(atkOnes) : rand(playable);
      const card = bot.hand.splice(pick.idx, 1)[0];
      bot.mp = clamp(bot.mp - (card.mp || 0), 0, 99);
      const extra = executeCard(bot, target, card, []);
      if (state.phase === "defense") { emit(); return; }
      if (extra) { runBotTurn(bot); return; }
    } else {
      bot.mp = clamp(bot.mp + 3, 0, 99);
      drawCard(bot);
      addLog(`🙏 ${bot.name} พักเก็บมานา +3 MP`, "sys");
    }
    endPlayerTurn();
  }

  function endPlayerTurn() {
    if (watchdogId) { clearInterval(watchdogId); watchdogId = null; }
    if (checkVictory()) return;

    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    if (state.turnIndex === 0) {
      state.round++;
      // Heaven's Fall check INDEPENDENT of whether Player 0 is alive or dead!
      if (state.prefs.heavenFallOn && state.round >= state.prefs.heavenFallStart) {
        if ((state.round - state.prefs.heavenFallStart) % state.prefs.heavenFallInterval === 0) {
          triggerHeavenFall();
          if (checkVictory()) return;
        }
      }
      if (state.boss) processBossTurn();
      // Periodic events & encounters
      if (state.round % 4 === 0) {
        applyWorldEvent(rand(WORLD.events));
      } else if (state.round % 5 === 0 && !state.players[0].dead && !state.pendingModal) {
        state.pendingModal = { kind: "encounter", encounter: rand(WORLD.encounters) };
        emit();
        return;
      }
    }
    beginTurn();
  }

  function toggleCardSelection(handIdx) {
    const p = currentPlayer();
    if (!p || p.isBot || state.phase !== "action") return;
    const card = p.hand[handIdx];
    if (!card) return;
    window.GF_AUDIO?.play("select");
    if (card.kind === "sub_weapon" && state.selectedMainIdx !== null && state.selectedMainIdx !== handIdx) {
      const maxSub = p.sinId === "sloth" ? CORE.constants.slothMaxComboCards - 1 : 3;
      const pos = state.selectedSubIdxs.indexOf(handIdx);
      if (pos >= 0) state.selectedSubIdxs.splice(pos, 1);
      else if (state.selectedSubIdxs.length < maxSub) state.selectedSubIdxs.push(handIdx);
    } else {
      state.selectedMainIdx = state.selectedMainIdx === handIdx ? null : handIdx;
      state.selectedSubIdxs = [];
    }
    emit();
  }

  function setTarget(id) {
    state.targetId = id;
    emit();
  }

  // Dev Tools
  function devAction(cmd, arg) {
    const p0 = state.players[0];
    if (!state.matchActive || !p0) return;
    if (cmd === "sin_draft") {
      state.round = Math.max(state.round, 7);
      p0.sinChoiceOffered = false;
      state.pendingModal = { kind: "sin_draft", choices: [...CORE.sins].sort(() => Math.random() - 0.5).slice(0, 2) };
    } else if (cmd === "heavens_fall") {
      triggerHeavenFall();
    } else if (cmd === "boss") {
      spawnBoss();
    } else if (cmd === "event") {
      applyWorldEvent(rand(WORLD.events));
    } else if (cmd === "give" && CARD_MAP[arg]) {
      p0.hand.push(cloneCardForHand(CARD_MAP[arg]));
      addLog(`🛠 Dev: มอบการ์ด [${CARD_MAP[arg].name}]`, "sys");
    } else if (cmd === "ghost") {
      p0.hp = 0; p0.dead = true; p0.ghost = true;
      addLog("🛠 Dev: เปิด Ghost Mode ให้ผู้เล่น 1", "sys");
    } else if (cmd === "impact") {
      showImpact("TEST IMPACT + LIFESTEAL", [{ label: "ศัตรู -12 HP", cls: "red" }, { label: "คุณ +6 HP", cls: "green" }], "dmg");
    } else if (cmd === "encounter") {
      state.pendingModal = { kind: "encounter", encounter: WORLD.encounters[0] };
    } else if (cmd === "mp_gold") {
      p0.mp = 99; p0.gold = 99;
    }
    emit();
  }

  return {
    ALL_CARDS, CARD_MAP, STATUS_MAP, SUMMON_MAP, SIN_MAP, FORM_MAP, ELEM_MAP, CORE, SF, WORLD,
    state: () => state,
    onUpdate, emit, savePrefs, saveStats, loadPrefs, DEFAULT_PREFS,
    startMatch, leaveToScreen, openBible, closeBible,
    computeDropRate, getActivePool, getTimePeriod,
    toggleCardSelection, setTarget, playSelectedCards, attackBossWithSelected,
    prayAction, discardSellSelected, unlockSummonSlot, activateSinAwaken,
    toggleDefenseCard, finishDefense, ghostHaunt,
    pickSinDraft, resolveEncounter, buyShopDraft,
    devAction, unlockAch
  };
})();
