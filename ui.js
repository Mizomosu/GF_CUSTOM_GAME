// ui.js — ศึกวนนรก v2.0 UI (Direct 2-Col Stage, God Field Bible, Franchise Filter, Draft Settings, Dev, IndexedDB Assets)
window.GF_UI = (function () {
  const E = window.GF_ENGINE;
  const A = window.GF_ASSETS;
  const AU = window.GF_AUDIO;

  let settingsOpen = false;
  let settingsTab = "general";
  let settingsDraft = null;
  let bibleCat = "weapon";
  let bibleSelectedId = null;
  let bibleSearch = "";
  let biblePackFilter = new Set(); // empty = all packs
  let bibleStatusText = "";
  let secretClicks = 0;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  function applyVisualPrefs(p) {
    document.body.dataset.theme = p.theme === "classic" ? "classic" : "hell";
    document.body.dataset.pixel = p.pixelMode ? "1" : "0";
    document.body.classList.toggle("card-size-lg", p.cardSize === "lg");
  }

  function renderVolBars() {
    const lv = AU.getVolumeLevel();
    let html = `<div class="vol-bars" title="ระดับเสียง (${lv}/7)">`;
    for (let i = 1; i <= 7; i++) {
      html += `<div class="vol-bar ${i <= lv ? "on" : ""}" style="height:${6 + i * 2}px" onclick="GF_UI.setVol(${i})"></div>`;
    }
    return html + `</div>`;
  }

  function renderTopbar(st) {
    return `
      <header class="topbar">
        <div class="brand-title" onclick="GF_UI.onBrandClick()">🔥 ศึกวนนรก <span style="font-size:11px;opacity:.75">v2.0</span></div>
        <div class="topbar-right">
          ${st.screen !== "title" ? `<button class="btn ghost sm" onclick="GF_ENGINE.leaveToScreen('title')">🏠 หน้าแรก</button>` : ""}
          ${st.screen === "battle" ? `<button class="btn gold sm" onclick="GF_ENGINE.openBible()">📖 คัมภีร์</button>` : ""}
          <button class="btn ghost sm" onclick="GF_UI.openSettings()">⚙ ตั้งค่า</button>
          ${renderVolBars()}
        </div>
      </header>
    `;
  }

  function renderTitle(st) {
    const poolCount = E.getActivePool().length;
    return `
      <div class="screen">
        <div class="title-hero">
          <h1>🔥 ศึกวนนรก</h1>
          <p>Modular Card Battle • ${E.ALL_CARDS.length} การ์ดไม่ซ้ำ (เปิดใช้งาน ${poolCount} ใบ) • 36 อัญเชิญ • 18 ร่าง • 21 สนาม • 12 บอส • 70 อีเวนต์</p>
          <div class="title-actions">
            <button class="btn" style="font-size:16px;padding:10px 22px" onclick="GF_ENGINE.startMatch()">⚔ เริ่มเกมทันที</button>
            <button class="btn blue" style="font-size:15px;padding:10px 18px" onclick="GF_ENGINE.leaveToScreen('lobby')">🛠 ห้อง & กติกาโฮสต์</button>
            <button class="btn gold" style="font-size:15px;padding:10px 18px" onclick="GF_ENGINE.openBible()">📖 คัมภีร์ (Bible)</button>
          </div>
          <div style="margin-top:16px;font-size:12px;color:#fcd34d">
            ฉายาปัจจุบัน: <b>${esc(st.stats.activeTitle)}</b> • ชนะ ${st.stats.wins}/${st.stats.matches} ยก • เงินสะสมร้านหลังจบยก: <b>$${st.stats.carryGold}</b>
            ${st.stats.carryBuffs.length ? ` • บัฟพกพา: ${st.stats.carryBuffs.length} รายการ` : ""}
          </div>
        </div>
        <div class="grid-2">
          <div class="panel">
            <h3>✨ ไฮไลต์ระบบที่ซ่อมและแยกโมดูลแล้ว</h3>
            <div style="font-size:13px;line-height:1.65;color:#fde68a">
              • แยกฐานข้อมูลการ์ดเป็นไฟล์ใน <code>data/*.js</code> ครบทุกแฟรนไชส์ ไม่มีของหล่นหาย<br>
              • ระบบจับเวลาจริง 3 ชุดแยกกัน (เทิร์นหลัก / ช่วงป้องกัน / หน้าต่างเลือก)<br>
              • ซ่อน Tier ทั้งหมด แสดงเป็นราคา <b>$</b> และ <b>อัตราออก 1/XXX</b> แบบ God Field<br>
              • มี <b>Parry Window</b>, <b>Ghost Mode</b> หลังตาย, <b>Sin Draft หลังเทิร์น 6</b>, <b>Heaven's Fall</b> และ <b>shop_draft</b><br>
              • โหลดรูป <code>assets/cards/&lt;id&gt;.webp</code> → IndexedDB → SVG วาดแยกตามไอเทมอัตโนมัติ
            </div>
          </div>
          <div class="panel">
            <h3>🛒 ร้านเตรียมตัวก่อนเริ่มยก (shop_draft)</h3>
            <div style="font-size:12px;margin-bottom:8px;color:#fde047">เงินสะสมข้ามยก: <b>$${st.stats.carryGold}</b></div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${E.WORLD.shopDraft.map((it) => {
                const owned = st.stats.carryBuffs.includes(it.effect);
                return `<div class="form-row">
                  <div><b>${esc(it.name)}</b><div style="font-size:11px;color:#fca5a5">${esc(it.desc)}</div></div>
                  <button class="btn sm ${owned ? "green" : "gold"}" ${owned || st.stats.carryGold < it.cost ? "disabled" : ""} onclick="GF_ENGINE.buyShopDraft('${it.id}')">${owned ? "ซื้อแล้ว" : "$" + it.cost}</button>
                </div>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderLobby(st) {
    const p = st.prefs;
    const tChoices = E.CORE.constants.timerChoices;
    const timerOpts = (cur) => tChoices.map((v) => `<option value="${v}" ${Number(cur) === v ? "selected" : ""}>${v === 0 ? "ไม่จำกัด" : v + " วิ"}</option>`).join("");
    return `
      <div class="screen">
        <div class="grid-2">
          <div class="panel">
            <h3>🏠 กติกาห้อง (Host Room Settings)</h3>
            <div class="form-row"><span>จำนวนผู้เล่น (รวมบอท)</span>
              <select onchange="GF_UI.setPref('playerCount', Number(this.value))">
                ${[2, 3, 4].map((n) => `<option value="${n}" ${p.playerCount === n ? "selected" : ""}>${n} คน</option>`).join("")}
              </select>
            </div>
            <div class="form-row"><span>ความโหดบอท AI</span>
              <select onchange="GF_UI.setPref('botDifficulty', this.value)">
                <option value="normal" ${p.botDifficulty === "normal" ? "selected" : ""}>ปกติ</option>
                <option value="spicy" ${p.botDifficulty === "spicy" ? "selected" : ""}>ดุเดือด (เล็งคนเลือดน้อย)</option>
              </select>
            </div>
            <div class="form-row"><span>ระบบธาตุ</span>
              <select onchange="GF_UI.setPref('tenElements', this.value==='10')">
                <option value="7" ${!p.tenElements ? "selected" : ""}>7 ธาตุ (พื้นฐาน)</option>
                <option value="10" ${p.tenElements ? "selected" : ""}>10 ธาตุ (+Blood/Lightning/Soul)</option>
              </select>
            </div>
            <div class="form-row"><span>สุ่มเพศเริ่มต้น (gender_state)</span>
              <input type="checkbox" ${p.randomGender ? "checked" : ""} onchange="GF_UI.setPref('randomGender', this.checked)">
            </div>
            ${!p.randomGender ? `<div class="form-row"><span>เพศเริ่มต้นของคุณ</span>
              <select onchange="GF_UI.setPref('fixedGender', this.value)">
                <option value="male" ${p.fixedGender === "male" ? "selected" : ""}>ชาย ♂</option>
                <option value="female" ${p.fixedGender === "female" ? "selected" : ""}>หญิง ♀</option>
              </select>
            </div>` : ""}
            <div class="form-row"><span>⏱ เวลาเทิร์นหลัก</span><select onchange="GF_UI.setPref('turnTimer', Number(this.value))">${timerOpts(p.turnTimer)}</select></div>
            <div class="form-row"><span>🛡 เวลาช่วงป้องกัน / Parry</span><select onchange="GF_UI.setPref('defenseTimer', Number(this.value))">${timerOpts(p.defenseTimer)}</select></div>
            <div class="form-row"><span>⚖ เวลาหน้าต่างเลือก</span><select onchange="GF_UI.setPref('choiceTimer', Number(this.value))">${timerOpts(p.choiceTimer)}</select></div>
            <h3 style="margin-top:12px">⚡ สวรรค์ลงมาถล่ม (Heaven's Fall)</h3>
            <div class="form-row"><span>เปิดใช้งาน</span><input type="checkbox" ${p.heavenFallOn ? "checked" : ""} onchange="GF_UI.setPref('heavenFallOn', this.checked)"></div>
            <div class="form-row"><span>เริ่มเทิร์นที่</span><input type="number" min="10" max="60" value="${p.heavenFallStart}" style="width:70px" onchange="GF_UI.setPref('heavenFallStart', Number(this.value))"></div>
            <div class="form-row"><span>ถล่มทุกๆ กี่เทิร์น</span><input type="number" min="1" max="10" value="${p.heavenFallInterval}" style="width:70px" onchange="GF_UI.setPref('heavenFallInterval', Number(this.value))"></div>
            <div class="form-row"><span>ความรุนแรง</span>
              <select onchange="GF_UI.setPref('heavenFallIntensity', this.value)">
                <option value="mild" ${p.heavenFallIntensity === "mild" ? "selected" : ""}>อ่อน (3 DMG)</option>
                <option value="normal" ${p.heavenFallIntensity === "normal" ? "selected" : ""}>ปกติ (5 DMG)</option>
                <option value="brutal" ${p.heavenFallIntensity === "brutal" ? "selected" : ""}>โหด (8 DMG)</option>
              </select>
            </div>
            <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn" onclick="GF_ENGINE.startMatch()">⚔ เริ่มแมตช์ตามกติกานี้</button>
              <button class="btn ghost" onclick="GF_ENGINE.openBible()">📖 ดูคัมภีร์</button>
            </div>
          </div>

          <div class="panel">
            <h3>📦 เปิด / ปิดแพ็กแฟรนไชส์ (${E.getActivePool().length}/${E.ALL_CARDS.length} ใบ)</h3>
            <div style="display:flex;gap:6px;margin-bottom:8px">
              <button class="btn sm green" onclick="GF_UI.setAllPacks(true)">เลือกทั้งหมด</button>
              <button class="btn sm ghost" onclick="GF_UI.setAllPacks(false)">ปิดเสริม (เหลือ base)</button>
            </div>
            <div class="pack-grid">
              ${E.CORE.packs.map((pk) => {
                const cnt = E.ALL_CARDS.filter((c) => c.pack === pk.id).length;
                return `<label class="pack-chip">
                  <input type="checkbox" ${p.enabledPacks[pk.id] !== false ? "checked" : ""} onchange="GF_UI.togglePack('${pk.id}', this.checked)">
                  <span>${esc(pk.name)} (${cnt})</span>
                </label>`;
              }).join("")}
            </div>
            <div style="margin-top:12px;padding:9px;border-radius:8px;background:rgba(0,0,0,.28);font-size:12px;color:#cbd5e1">
              <b>🌐 PeerJS Online Hook:</b> โค้ดห้องรองรับการเชื่อม PeerJS เมื่อนำไปรันออนไลน์บน GitHub Pages; ในโหมด Local นี้สามารถเล่นกับบอท AI ได้ทันทีเต็มระบบ
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPlayerBox(p, st) {
    const isAct = st.turnIndex === p.id && !p.dead;
    const isTgt = st.targetId === p.id;
    const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    const gInfo = E.CORE.genders.all[p.gender] || { label: p.gender, icon: "" };
    const sinInfo = p.sinId ? E.SIN_MAP[p.sinId] : null;
    const statusTags = Object.keys(p.statuses).map((sid) => {
      const s = E.STATUS_MAP[sid];
      if (!s) return "";
      return `<span class="tag ${s.kind === "buff" ? "good" : "bad"}" title="${esc(s.desc)}">${esc(s.label)} (${p.statuses[sid]})</span>`;
    }).join("");
    const canHaunt = st.players[0]?.ghost && !st.players[0]?.ghostUsedThisTurn && !p.dead && p.id !== 0;
    return `
      <div class="p-card ${isAct ? "active-turn" : ""} ${isTgt ? "selected-target" : ""} ${p.dead ? "dead" : ""} ${p.ghost ? "ghost" : ""}" onclick="GF_ENGINE.setTarget(${p.id})">
        <div class="p-head">
          <span>${isAct ? "▶ " : ""}${esc(p.name)} ${p.dead ? "💀" : ""} ${p.ghost ? "(วิญญาณอาฆาต)" : ""}</span>
          ${st.prefs.enabledPacks.gender ? `<span class="tag gender">${gInfo.icon} ${gInfo.label}</span>` : ""}
        </div>
        <div class="hp-bar">
          <div class="hp-fill ${p.hp <= 22 ? "low" : p.hp > 70 ? "over" : ""}" style="width:${hpPct}%"></div>
          <div class="hp-mark-70" title="ฐาน HP เริ่มต้น 70"></div>
          <div class="hp-text">HP ${p.hp}/${p.maxHp}</div>
        </div>
        <div class="p-stats">
          <span style="color:#7dd3fc">MP ${p.mp}</span>
          <span style="color:#facc15">$${p.gold}</span>
          <span style="color:#2dd4bf">Soul ${p.soul}</span>
          <span style="color:#e9d5ff">🎴 ${p.hand.length}</span>
          ${p.id === 0 ? `<span style="color:#fde047">★Pity ${p.pity}/12</span>` : ""}
        </div>
        <div class="p-tags">
          ${sinInfo ? `<span class="tag sin">${sinInfo.icon} ${sinInfo.name}${p.sinAwakenedTurns > 0 ? " [ปลุก!]" : ""}</span>` : ""}
          ${p.gutsActive ? `<span class="tag good">💪 Guts</span>` : ""}
          ${p.dodgeNext ? `<span class="tag good">💨 Dodge</span>` : ""}
          ${p.tempDef > 0 ? `<span class="tag good">🛡+${p.tempDef}</span>` : ""}
          ${p.buffAtk > 0 ? `<span class="tag good">⚔+${p.buffAtk}</span>` : ""}
          ${p.songStacks > 0 ? `<span class="tag good">♪${p.songStacks}</span>` : ""}
          ${p.exodiaCount > 0 ? `<span class="tag sin">Exodia ${p.exodiaCount}/5</span>` : ""}
          ${p.dragonBalls > 0 ? `<span class="tag sin">DB ${p.dragonBalls}/7</span>` : ""}
          ${p.timeBomb ? `<span class="tag bad">💣${p.timeBomb.turns}</span>` : ""}
          ${p.charging ? `<span class="tag bad">⏳${esc(p.charging.card.name)} (${p.charging.turnsLeft})</span>` : ""}
          ${statusTags}
        </div>
        ${p.summons.length ? `<div class="summon-row">${p.summons.map((sm) => `<span class="summon-chip ${sm.taunt ? "taunt" : ""}" title="${esc(sm.desc)}">${sm.taunt ? "🛡" : "🐾"} ${esc(sm.name)} (${sm.curHp}/${sm.atk})</span>`).join("")}</div>` : ""}
        ${canHaunt ? `<button class="btn blue sm" style="margin-top:5px;width:100%" onclick="event.stopPropagation();GF_ENGINE.ghostHaunt(${p.id})">👻 หลอกหลอน (-1 MP / -1 DEF)</button>` : ""}
      </div>
    `;
  }

  function renderBattle(st) {
    const p0 = st.players[0];
    const tp = E.getTimePeriod();
    const isMyTurn = st.turnIndex === 0 && !p0.dead && st.phase === "action";
    const needSlotGold = p0.summonSlotsMax === 2 ? E.CORE.constants.slot3CostGold : E.CORE.constants.slot4CostGold;
    const needSlotMp = p0.summonSlotsMax === 2 ? E.CORE.constants.slot3CostMp : E.CORE.constants.slot4CostMp;

    return `
      <div class="screen battle-wrap">
        <div class="env-strip">
          <div class="env-badges">
            <span class="pill">เทิร์น ${st.round}</span>
            <span class="pill">${tp.label}</span>
            <span class="pill" title="${esc(st.field.desc)}">🗺 ${esc(st.field.name)}</span>
            ${st.domain ? `<span class="pill warn">🌀 ${esc(st.domain.name)} (${st.domain.turns})</span>` : ""}
            ${st.prefs.heavenFallOn ? `<span class="pill ${st.round >= st.prefs.heavenFallStart - 2 ? "warn" : ""}">⚡ ทัณฑ์สวรรค์เริ่ม T${st.prefs.heavenFallStart}</span>` : ""}
          </div>
          <div class="env-badges">
            ${st.timerLeft > 0 ? `<span class="pill timer ${st.timerLeft <= 5 ? "urgent" : ""}">⏱ ${st.timerLeft} วิ</span>` : `<span class="pill">⏱ ไม่จำกัด</span>`}
            <button class="btn ghost sm" onclick="GF_ENGINE.leaveToScreen('title')">ออกจากแมตช์</button>
          </div>
        </div>

        <div class="players-strip">
          ${st.players.map((p) => renderPlayerBox(p, st)).join("")}
        </div>

        <div class="stage-grid">
          <div class="stage-center">
            ${st.boss ? `<div class="boss-banner">
              <div><b>👹 BOSS: ${esc(st.boss.name)}</b> — HP ${st.boss.curHp}/${st.boss.hp} (${esc(st.boss.desc)})</div>
              ${isMyTurn ? `<button class="btn sm gold" onclick="GF_ENGINE.attackBossWithSelected()">⚔ โจมตีบอส</button>` : ""}
            </div>` : ""}

            <div class="impact-area">
              ${st.impact ? `<div class="impact-badge ${st.impact.tone}">
                <div class="impact-title">${esc(st.impact.title)}</div>
                ${st.impact.sub ? `<div style="font-size:12px;color:#e2e8f0;margin-top:2px">${esc(st.impact.sub)}</div>` : ""}
                <div class="impact-delta-row">${(st.impact.deltas || []).map((d) => `<span class="delta-pill ${d.cls}">${esc(d.label)}</span>`).join("")}</div>
              </div>` : `<div style="opacity:.65;font-size:13px">${isMyTurn ? "ตาของคุณ — เลือกการ์ดด้านล่างและคลิกเป้าหมาย" : p0.ghost ? "👻 คุณอยู่ในโหมดวิญญาณอาฆาต — กดหลอกศัตรูได้เทิร์นละ 1 ครั้ง!" : `กำลังรอ ${esc(st.players[st.turnIndex]?.name || "บอท")}...`}</div>`}
            </div>

            <div class="action-rail">
              <button class="btn" ${!isMyTurn || st.selectedMainIdx === null ? "disabled" : ""} onclick="GF_ENGINE.playSelectedCards()">▶ ใช้การ์ดที่เลือก${st.selectedSubIdxs.length ? ` (+${st.selectedSubIdxs.length} คอมโบ)` : ""}</button>
              <button class="btn green sm" ${!isMyTurn ? "disabled" : ""} onclick="GF_ENGINE.prayAction()">🙏 ภาวนาพัก</button>
              <button class="btn gold sm" ${!isMyTurn || st.selectedMainIdx === null ? "disabled" : ""} onclick="GF_ENGINE.discardSellSelected()">💰 ขายการ์ด</button>
              ${p0.summonSlotsMax < 4 ? `<button class="btn blue sm" ${!isMyTurn ? "disabled" : ""} onclick="GF_ENGINE.unlockSummonSlot(GF_ENGINE.state().players[0], false)">🔮 เปิดช่อง Summon ${p0.summonSlotsMax + 1} ($${needSlotGold}+${needSlotMp}MP)</button>` : ""}
              ${p0.sinId && !p0.sinAwakenUsed ? `<button class="btn sm" style="background:#6b21a8;border-color:#d8b4fe" ${!isMyTurn ? "disabled" : ""} onclick="GF_ENGINE.activateSinAwaken()">😈 ปลุกพลังบาป (2 เทิร์น)</button>` : ""}
            </div>
          </div>

          <div class="log-box">
            <h4>📜 บันทึกเหตุการณ์</h4>
            <div class="log-list">
              ${st.log.slice(0, 40).map((l) => `<div class="log-entry ${l.kind}">[T${l.t}] ${esc(l.text)}</div>`).join("")}
            </div>
          </div>
        </div>

        <div class="hand-panel">
          <div class="hand-head">
            <span><b>มือของคุณ (${p0.hand.length}/10)</b> • ช่อง Summon: ${p0.summons.length}/${p0.summonSlotsMax} • เป้าหมาย: <b style="color:#f87171">${esc(st.players[st.targetId]?.name || "-")}</b></span>
            <span style="font-size:11.5px;color:#fcd34d">แตะอาวุธหลัก แล้วแตะอาวุธเสริมเพื่อทำคอมโบได้!</span>
          </div>
          <div class="hand-grid">
            ${p0.hand.map((c, idx) => renderHandCard(c, idx, st)).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderHandCard(c, idx, st) {
    const isMain = st.selectedMainIdx === idx;
    const isSub = st.selectedSubIdxs.includes(idx);
    const elem = E.ELEM_MAP[c.element] || { icon: "⚪", name: c.element };
    const stats = [];
    if (c.atk) stats.push(`⚔${c.atk}${c.hits > 1 ? "×" + c.hits : ""}`);
    if (c.bonusAtk) stats.push(`+${c.bonusAtk}ATK`);
    if (c.def) stats.push(`🛡${c.def}`);
    if (c.heal) stats.push(`+${c.heal}HP`);
    if (c.mp) stats.push(`💧${c.mp}`);
    if (c.parry) stats.push(`PARRY`);
    stats.push(`$${c.price || 4}`);
    return `
      <div class="card-tile ${isMain ? "selected" : ""} ${isSub ? "sub-selected" : ""}" onclick="GF_ENGINE.toggleCardSelection(${idx})" title="${esc(c.desc)}">
        <img class="art-img" data-card-id="${esc(c.id)}" src="${A.getArtUrl(c)}" alt="${esc(c.name)}">
        <div class="c-name">${elem.icon} ${esc(c.name)}</div>
        <div class="c-stats">${stats.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
        <div class="c-sub">${esc(c.desc)}</div>
      </div>
    `;
  }

  function getBibleItems() {
    switch (bibleCat) {
      case "elements":
        return E.CORE.elements.map((e) => ({ ...e, _type: "elem", desc: e.desc, price: null, rate: null, element: e.id }));
      case "status":
        return E.CORE.statuses.map((s) => ({ ...s, _type: "status", name: `${s.name} (${s.label})`, element: "Dark", sub: "orb" }));
      case "weapon":
        return E.ALL_CARDS.filter((c) => c.kind === "weapon" || c.kind === "sub_weapon");
      case "armor":
        return E.ALL_CARDS.filter((c) => c.kind === "armor");
      case "trade":
        return E.ALL_CARDS.filter((c) => c.kind === "trade");
      case "heal":
        return E.ALL_CARDS.filter((c) => c.kind === "heal" || c.kind === "cleanse" || c.kind === "revive" || c.kind === "utility");
      case "miracle":
        return E.ALL_CARDS.filter((c) => c.kind === "miracle");
      case "bosses":
        return [
          ...E.CORE.sins.map((s) => ({ id: "sin_" + s.id, name: `${s.icon} บาป ${s.name} (${s.demonName})`, desc: `Passive: ${s.passive} | ข้อเสีย: ${s.drawback} | ปลุกพลัง: ${s.awakenedName} — ${s.awakenedDesc}`, element: "Dark", sub: "scroll", pack: "base" })),
          ...E.WORLD.bosses.map((b) => ({ ...b, name: `👹 ${b.name}`, sub: "orb" }))
        ];
      case "summons":
        return [
          ...E.SF.summons.map((sm) => ({ ...sm, name: `🐾 ${sm.name}`, desc: `HP ${sm.hp} / ATK ${sm.atk} • ${sm.desc}`, sub: "orb" })),
          ...E.SF.forms.map((f) => {
            const unlocked = !!(E.state().stats.unlockedForms[f.id] || f.sinId);
            return {
              id: f.id,
              name: unlocked ? `✨ ${f.name}` : "??? ร่างลับ (ปลดล็อกในเกม)",
              desc: unlocked ? f.desc : "ใช้งานการ์ดสายแฟรนไชส์ที่เกี่ยวข้องในแมตช์เพื่อปลดล็อกข้อมูลร่างนี้",
              element: "Soul", sub: "gem", _locked: !unlocked
            };
          })
        ];
      case "world":
        return [
          ...E.WORLD.fields.map((f) => ({ ...f, name: `🗺 ${f.name}`, sub: "gem" })),
          ...E.WORLD.encounters.map((en) => ({ id: en.id, name: `🏛 ${en.name}`, desc: `A: ${en.choiceA} | B: ${en.choiceB}`, element: "Neutral", sub: "scroll" })),
          ...E.WORLD.events.map((ev) => ({ id: ev.id, name: `🎲 ${ev.name}`, desc: ev.desc, element: "Neutral", sub: "coin" }))
        ];
      default:
        return E.ALL_CARDS;
    }
  }

  function renderBible(st) {
    const cats = [
      ["elements", "ธาตุ (7+3)"],
      ["status", "โรค & สถานะ"],
      ["weapon", "อาวุธ & คอมโบ"],
      ["armor", "เกราะ & โล่"],
      ["trade", "การค้า"],
      ["heal", "ของใช้/ล้าง/ชุบ"],
      ["miracle", "ปาฏิหาริย์"],
      ["bosses", "ปีศาจ & บอส"],
      ["summons", "อัญเชิญ & ร่าง"],
      ["world", "สนาม & อีเวนต์"]
    ];
    let items = getBibleItems();
    const isCardCat = ["weapon", "armor", "trade", "heal", "miracle"].includes(bibleCat);
    if (isCardCat && biblePackFilter.size > 0) {
      items = items.filter((it) => biblePackFilter.has(it.pack));
    }
    if (bibleSearch.trim()) {
      const q = bibleSearch.trim().toLowerCase();
      items = items.filter((it) => String(it.name).toLowerCase().includes(q) || String(it.desc || "").toLowerCase().includes(q) || String(it.id).toLowerCase().includes(q));
    }
    const sel = items.find((x) => x.id === bibleSelectedId) || items[0] || null;
    if (sel) bibleSelectedId = sel.id;

    return `
      <div class="screen">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px">
          <h2 style="color:#fde047;cursor:pointer" onclick="GF_UI.bibleLogoClick()">📖 คัมภีร์ศึกวนนรก (God Field Bible)</h2>
          <button class="btn gold sm" onclick="GF_ENGINE.closeBible()">← กลับหน้าก่อนหน้า</button>
        </div>
        <div class="bible-shell">
          <div class="bible-cats">
            ${cats.map(([id, label]) => `<button class="bible-cat-btn ${bibleCat === id ? "active" : ""}" onclick="GF_UI.setBibleCat('${id}')">${label}</button>`).join("")}
          </div>
          <div class="bible-main">
            ${sel ? `<div class="bible-preview">
              <div class="bible-preview-art"><img class="art-img" data-card-id="${esc(sel.id)}" src="${A.getArtUrl(sel)}" alt=""></div>
              <div>
                <div style="font-size:18px;font-weight:900;color:#fde047">${esc(sel.name)}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin:5px 0;font-size:12.5px;font-weight:700">
                  ${sel.atk ? `<span class="pill">ATK ${sel.atk}${sel.hits > 1 ? "×" + sel.hits : ""}</span>` : ""}
                  ${sel.bonusAtk ? `<span class="pill">+${sel.bonusAtk} ATK</span>` : ""}
                  ${sel.def ? `<span class="pill">DEF ${sel.def}</span>` : ""}
                  ${sel.heal ? `<span class="pill">HEAL +${sel.heal}</span>` : ""}
                  ${sel.mp ? `<span class="pill">MP ${sel.mp}</span>` : ""}
                  ${typeof sel.price === "number" ? `<span class="pill" style="color:#facc15">ราคา $${sel.price}</span>` : ""}
                  ${isCardCat && sel.tier ? `<span class="pill" style="color:#86efac">อัตราออก: ${E.computeDropRate(sel)}</span>` : ""}
                </div>
                <div style="font-size:13px;line-height:1.45">${esc(sel.desc || "")}</div>
                <div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                  <button class="btn blue sm" onclick="GF_UI.uploadCardArt('${esc(sel.id)}')">🖼 เปลี่ยนรูปใบนี้</button>
                  <button class="btn ghost sm" onclick="GF_UI.resetCardArt('${esc(sel.id)}')">↺ คืนรูปเดิม</button>
                  <span style="font-size:11px;opacity:.75">ID: <code>${esc(sel.id)}</code></span>
                </div>
              </div>
            </div>` : ""}

            <div class="bible-filter-bar">
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                <input type="text" placeholder="ค้นหาชื่อ/คำอธิบาย/ID..." value="${esc(bibleSearch)}" oninput="GF_UI.setBibleSearch(this.value)" style="flex:1;min-width:180px;padding:5px 8px;border-radius:6px;border:1px solid var(--border-hi);background:#120709;color:var(--text)">
                ${isCardCat ? `<button class="btn sm ghost" onclick="GF_UI.clearBiblePacks()">แสดงทุกแฟรนไชส์</button>` : ""}
              </div>
              ${isCardCat ? `<div class="bible-checkboxes">
                ${E.CORE.packs.map((pk) => `<label class="pack-chip" style="padding:2px 6px;font-size:11px">
                  <input type="checkbox" ${biblePackFilter.has(pk.id) ? "checked" : ""} onchange="GF_UI.toggleBiblePack('${pk.id}', this.checked)">
                  <span>${esc(pk.name)}</span>
                </label>`).join("")}
              </div>` : ""}
            </div>

            <div class="bible-grid">
              ${items.map((it) => `<div class="bible-item-card ${it.id === bibleSelectedId ? "active" : ""}" onclick="GF_UI.selectBibleItem('${esc(it.id)}')">
                <img class="art-img" data-card-id="${esc(it.id)}" src="${A.getArtUrl(it)}" alt="">
                <div style="font-weight:700;margin-top:3px;line-height:1.15">${esc(it.name)}</div>
                ${typeof it.price === "number" ? `<div style="font-size:10px;opacity:.85">$${it.price}${isCardCat && it.tier ? ` • ${E.computeDropRate(it)}` : ""}</div>` : ""}
              </div>`).join("")}
            </div>

            <div class="bible-footer">
              <span>จำนวนรายการที่แสดง: <b>${items.length}</b> ${bibleStatusText ? ` • ${esc(bibleStatusText)}` : ""}</span>
              <div style="display:flex;align-items:center;gap:8px"><span>🔊 เสียง</span>${renderVolBars()}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderModals(st) {
    let html = "";
    // 1. Defense / Parry Window
    if (st.phase === "defense" && st.pendingDefense) {
      const pd = st.pendingDefense;
      const p0 = st.players[0];
      const attacker = st.players[pd.attackerId];
      const defList = p0.hand.map((c, idx) => ({ c, idx })).filter(({ c }) => c.kind === "armor" || c.parry);
      html += `<div class="modal-backdrop">
        <div class="modal-box">
          <h3 style="color:#f87171">🛡 ป้องกันการโจมตี! (${st.timerLeft > 0 ? st.timerLeft + " วิ" : "ไม่จำกัด"})</h3>
          <p style="margin:6px 0 10px;font-size:13.5px"><b>${esc(attacker.name)}</b> โจมตีด้วย <b>${esc(pd.mainCard.name)}</b> — ดาเมจขาเข้า <b style="color:#f87171">${pd.incoming} DMG</b> (${esc(pd.elem)})</p>
          <div class="hand-grid" style="margin-bottom:12px">
            ${defList.map(({ c, idx }) => {
              const sel = pd.selectedDefenseIdxs.includes(idx);
              return `<div class="card-tile ${sel ? "selected" : ""}" onclick="GF_ENGINE.toggleDefenseCard(${idx})">
                <img class="art-img" src="${A.getArtUrl(c)}" alt="">
                <div class="c-name">${esc(c.name)}</div>
                <div class="c-stats">${c.def ? `DEF ${c.def}` : ""} ${c.parry ? "PARRY!" : ""}</div>
                <div class="c-sub">${esc(c.desc)}</div>
              </div>`;
            }).join("")}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn blue" onclick="GF_ENGINE.finishDefense()">🛡 ใช้การ์ดป้องกันที่เลือก (${pd.selectedDefenseIdxs.length})</button>
            <button class="btn ghost" onclick="GF_ENGINE.finishDefense([])">รับดาเมจตรงๆ</button>
          </div>
        </div>
      </div>`;
    }

    // 2. Sin Draft (Turn 6)
    if (st.pendingModal?.kind === "sin_draft") {
      html += `<div class="modal-backdrop">
        <div class="modal-box wide">
          <h3 style="color:#d8b4fe;text-align:center">😈 หลังเทิร์น 6 — เลือกพันธสัญญาบาป 1 จาก 2!</h3>
          <div class="choice-grid">
            ${st.pendingModal.choices.map((s) => `<div class="choice-card" onclick="GF_ENGINE.pickSinDraft('${s.id}')">
              <div style="font-size:24px">${s.icon} <b>${esc(s.name)} — ${esc(s.demonName)}</b></div>
              <div style="font-size:12.5px;margin-top:6px;color:#86efac"><b>Passive:</b> ${esc(s.passive)}</div>
              <div style="font-size:12px;margin-top:4px;color:#fca5a5"><b>ข้อเสีย:</b> ${esc(s.drawback)}</div>
              <div style="font-size:12px;margin-top:6px;color:#fde047"><b>ปลุกพลัง (2 เทิร์น):</b> ${esc(s.awakenedName)} — ${esc(s.awakenedDesc)}</div>
            </div>`).join("")}
          </div>
        </div>
      </div>`;
    }

    // 3. Encounter
    if (st.pendingModal?.kind === "encounter") {
      const en = st.pendingModal.encounter;
      html += `<div class="modal-backdrop">
        <div class="modal-box">
          <h3 style="color:#fde047">🏛 เผชิญหน้า: ${esc(en.name)}</h3>
          <div class="choice-grid">
            <div class="choice-card" onclick="GF_ENGINE.resolveEncounter('A')"><b>ตัวเลือก A</b><div style="margin-top:5px;font-size:13px">${esc(en.choiceA)}</div></div>
            <div class="choice-card" onclick="GF_ENGINE.resolveEncounter('B')"><b>ตัวเลือก B</b><div style="margin-top:5px;font-size:13px">${esc(en.choiceB)}</div></div>
          </div>
        </div>
      </div>`;
    }

    // 4. Match Over + shop_draft
    if (st.pendingModal?.kind === "match_over") {
      const w = st.pendingModal.winner;
      html += `<div class="modal-backdrop">
        <div class="modal-box wide">
          <h2 style="text-align:center;color:${w?.id === 0 ? "#fde047" : "#f87171"}">${w?.id === 0 ? "🏆 คุณชนะศึกวนนรก!!" : `💀 พ่ายแพ้ — ผู้ชนะคือ ${esc(w?.name || "-")}`}</h2>
          <p style="text-align:center;font-size:13px;margin:8px 0">นำเงินสะสม <b>$${st.stats.carryGold}</b> ซื้อบัฟพกพาไปยกถัดไป (shop_draft)</p>
          <div class="choice-grid">
            ${E.WORLD.shopDraft.map((it) => {
              const owned = st.stats.carryBuffs.includes(it.effect);
              return `<div class="choice-card" onclick="${owned ? "" : `GF_ENGINE.buyShopDraft('${it.id}')`}">
                <b>${esc(it.name)}</b> <span style="color:#facc15">($${it.cost})</span>
                <div style="font-size:12px;margin-top:4px">${esc(it.desc)}</div>
                <div style="font-size:11px;margin-top:4px;color:#86efac">${owned ? "✔ ซื้อไว้แล้วยกหน้า" : ""}</div>
              </div>`;
            }).join("")}
          </div>
          <div style="display:flex;gap:10px;justify-content:center;margin-top:10px">
            <button class="btn" onclick="GF_ENGINE.startMatch()">🔁 เริ่มยกใหม่ทันที</button>
            <button class="btn ghost" onclick="GF_ENGINE.leaveToScreen('title')">กลับหน้าแรก</button>
          </div>
        </div>
      </div>`;
    }

    // 5. Settings Modal (Draft-vs-Applied)
    if (settingsOpen && settingsDraft) {
      const d = settingsDraft;
      html += `<div class="modal-backdrop">
        <div class="modal-box wide">
          <h3 style="color:#fde047">⚙ ตั้งค่า (Draft — กด "ยืนยันใช้ค่า" เพื่อบันทึก)</h3>
          <div class="tab-bar">
            <button class="tab-btn ${settingsTab === "general" ? "active" : ""}" onclick="GF_UI.setTab('general')">ทั่วไป</button>
            <button class="tab-btn ${settingsTab === "assets" ? "active" : ""}" onclick="GF_UI.setTab('assets')">รูป & เสียง (IndexedDB)</button>
            <button class="tab-btn ${settingsTab === "stats" ? "active" : ""}" onclick="GF_UI.setTab('stats')">สถิติ & ฉายา</button>
            <button class="tab-btn ${settingsTab === "dev" ? "active" : ""}" onclick="GF_UI.setTab('dev')">Dev Mode</button>
          </div>
          ${settingsTab === "general" ? `
            <div class="form-row"><span>ธีมสี</span>
              <select onchange="GF_UI.draftPref('theme', this.value)">
                <option value="hell" ${d.theme === "hell" ? "selected" : ""}>🔥 ธีมนรก (Hell)</option>
                <option value="classic" ${d.theme === "classic" ? "selected" : ""}>🍀 ธีมคลาสสิก (Classic)</option>
              </select>
            </div>
            <div class="form-row"><span>โหมด Pixel Art (image-rendering)</span><input type="checkbox" ${d.pixelMode ? "checked" : ""} onchange="GF_UI.draftPref('pixelMode', this.checked)"></div>
            <div class="form-row"><span>ขนาดการ์ดบนมือ</span>
              <select onchange="GF_UI.draftPref('cardSize', this.value)">
                <option value="md" ${d.cardSize === "md" ? "selected" : ""}>ปกติ</option>
                <option value="lg" ${d.cardSize === "lg" ? "selected" : ""}>ใหญ่</option>
              </select>
            </div>
            <div class="form-row"><span>เสียง (0–7)</span><input type="range" min="0" max="7" value="${AU.getVolumeLevel()}" oninput="GF_UI.setVol(Number(this.value))"></div>
          ` : ""}
          ${settingsTab === "assets" ? `
            <div style="font-size:12.5px;line-height:1.55;margin-bottom:10px">
              ฐานข้อมูล Asset: <code>GF_CUSTOM_GAME_ASSETS</code> (IndexedDB — ไม่หายเมื่ออัพเดทเวอร์ชั่น)<br>
              จำนวนไฟล์ที่ปรับแต่งไว้: <b>${A.listCustomKeys().length}</b> รายการ<br>
              หรือวางไฟล์ <code>assets/cards/&lt;id&gt;.webp</code> ใน GitHub Pages เพื่อแชร์รูปให้ทุกคนได้ทันที
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn blue sm" onclick="GF_UI.exportAssets()">⬇ Export JSON</button>
              <button class="btn green sm" onclick="GF_UI.importAssets()">⬆ Import JSON</button>
            </div>
          ` : ""}
          ${settingsTab === "stats" ? `
            <div style="font-size:13px;margin-bottom:8px">ฉายาปัจจุบัน: <b>${esc(st.stats.activeTitle)}</b> | ชนะ ${st.stats.wins}/${st.stats.matches} ยก | ดาเมจรวม ${st.stats.dmgDealt} | สูงสุด/เทิร์น ${st.stats.maxTurnDmg} | ฮีลรวม ${st.stats.heals}</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px">
              ${E.WORLD.achievements.map((a) => `<div class="form-row" style="flex-direction:column;align-items:flex-start;border:1px solid var(--border);padding:6px;border-radius:7px">
                <div>${st.stats.achievements[a.id] ? "🏆" : "🔒"} <b>${esc(a.name)}</b></div>
                <div style="font-size:11px;opacity:.85">${esc(a.desc)}</div>
              </div>`).join("")}
            </div>
          ` : ""}
          ${settingsTab === "dev" ? `
            <div style="font-size:12px;margin-bottom:8px;color:#fcd34d">เครื่องมือทดสอบระบบขณะอยู่ในแมตช์</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
              <button class="btn sm" onclick="GF_ENGINE.devAction('sin_draft');GF_UI.closeSettings()">Sin Draft</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('heavens_fall');GF_UI.closeSettings()">Heaven's Fall</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('boss');GF_UI.closeSettings()">Spawn Boss</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('event');GF_UI.closeSettings()">Random Event</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('encounter');GF_UI.closeSettings()">ศาลเจ้าผู้คุมอสูร</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('ghost');GF_UI.closeSettings()">Force Ghost</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('impact');GF_UI.closeSettings()">Test Impact</button>
              <button class="btn sm" onclick="GF_ENGINE.devAction('mp_gold');GF_UI.closeSettings()">MP/Gold = 99</button>
            </div>
            <div class="form-row"><span>เสกการ์ดด้วย ID (เช่น <code>jojo_tusk_act1</code>)</span>
              <div style="display:flex;gap:5px"><input id="devCardId" type="text" placeholder="card_id" style="width:150px"><button class="btn sm blue" onclick="GF_ENGINE.devAction('give', document.getElementById('devCardId').value.trim())">เสก</button></div>
            </div>
            <div style="font-size:11.5px;margin-top:8px;opacity:.85">Pool check: Cards=${E.ALL_CARDS.length} • Active=${E.getActivePool().length} • Summons=${E.SF.summons.length} • Forms=${E.SF.forms.length} • Fields=${E.WORLD.fields.length} • Bosses=${E.WORLD.bosses.length} • Encounters=${E.WORLD.encounters.length} • Events=${E.WORLD.events.length}</div>
          ` : ""}
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;padding-top:8px;border-top:1px solid var(--border)">
            <button class="btn ghost sm" onclick="GF_UI.resetDraft()">รีเซ็ตค่าเริ่มต้น</button>
            <button class="btn ghost sm" onclick="GF_UI.closeSettings()">ยกเลิก</button>
            <button class="btn green sm" onclick="GF_UI.applyDraft()">✔ ยืนยันใช้ค่า</button>
          </div>
        </div>
      </div>`;
    }
    return html;
  }

  function render() {
    const st = E.state();
    applyVisualPrefs(st.prefs);
    const root = document.getElementById("app");
    if (!root) return;
    let body = "";
    if (st.screen === "title") body = renderTitle(st);
    else if (st.screen === "lobby") body = renderLobby(st);
    else if (st.screen === "battle") body = renderBattle(st);
    else if (st.screen === "bible") body = renderBible(st);
    root.innerHTML = renderTopbar(st) + body + renderModals(st);

    // Probe local GitHub asset override quietly for visible cards
    root.querySelectorAll("img[data-card-id]").forEach((img) => {
      const id = img.getAttribute("data-card-id");
      const item = E.CARD_MAP[id];
      if (item) A.tryAttachLocalImg(img, item);
    });
  }

  // Public handlers
  function setVol(lv) { AU.setVolumeLevel(lv); AU.play("tick"); render(); }
  function setPref(k, v) { E.state().prefs[k] = v; E.savePrefs(E.state().prefs); applyVisualPrefs(E.state().prefs); render(); }
  function togglePack(pk, on) { E.state().prefs.enabledPacks[pk] = on; E.savePrefs(E.state().prefs); render(); }
  function setAllPacks(on) {
    E.CORE.packs.forEach((pk) => { E.state().prefs.enabledPacks[pk.id] = on || pk.id === "base"; });
    E.savePrefs(E.state().prefs); render();
  }
  function openSettings() { settingsDraft = JSON.parse(JSON.stringify(E.state().prefs)); settingsOpen = true; render(); }
  function closeSettings() { settingsOpen = false; settingsDraft = null; render(); }
  function setTab(t) { settingsTab = t; render(); }
  function draftPref(k, v) { if (settingsDraft) settingsDraft[k] = v; }
  function resetDraft() { settingsDraft = JSON.parse(JSON.stringify(E.DEFAULT_PREFS)); render(); }
  function applyDraft() {
    if (settingsDraft) {
      Object.assign(E.state().prefs, settingsDraft);
      E.savePrefs(E.state().prefs);
      applyVisualPrefs(E.state().prefs);
    }
    closeSettings();
  }
  function setBibleCat(cat) { bibleCat = cat; bibleSelectedId = null; render(); }
  function selectBibleItem(id) { bibleSelectedId = id; AU.play("select"); render(); }
  function setBibleSearch(v) { bibleSearch = v; render(); }
  function toggleBiblePack(pk, on) { if (on) biblePackFilter.add(pk); else biblePackFilter.delete(pk); render(); }
  function clearBiblePacks() { biblePackFilter.clear(); render(); }
  function onBrandClick() { if (E.state().screen === "bible") bibleLogoClick(); }
  function bibleLogoClick() {
    secretClicks++;
    if (secretClicks >= 5) {
      E.unlockAch("ach_bib_secret");
      bibleStatusText = "🥚 ปลดล็อก Easter Egg นักอ่านคัมภีร์ลับแล้ว!";
      render();
    }
  }
  function uploadCardArt(cardId) {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/*";
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = async () => { await A.put("card:" + cardId, fr.result); bibleStatusText = "บันทึกรูปลง IndexedDB แล้ว"; render(); };
      fr.readAsDataURL(f);
    };
    inp.click();
  }
  async function resetCardArt(cardId) { await A.remove("card:" + cardId); bibleStatusText = "คืนค่ารูป SVG เดิมแล้ว"; render(); }
  function exportAssets() {
    const blob = new Blob([A.exportAll()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "GF_CUSTOM_GAME_ASSETS.json"; a.click();
  }
  function importAssets() {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = ".json";
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = async () => {
        try {
          const n = await A.importAll(fr.result);
          alert(`นำเข้าไฟล์ภาพ/เสียงสำเร็จ ${n} รายการ`);
          render();
        } catch (e) { alert("ไฟล์ JSON ไม่ถูกต้อง"); }
      };
      fr.readAsText(f);
    };
    inp.click();
  }

  async function boot() {
    await A.init();
    E.onUpdate(render);
    render();
  }

  return {
    boot, render, setVol, setPref, togglePack, setAllPacks,
    openSettings, closeSettings, setTab, draftPref, resetDraft, applyDraft,
    setBibleCat, selectBibleItem, setBibleSearch, toggleBiblePack, clearBiblePacks,
    bibleLogoClick, onBrandClick, uploadCardArt, resetCardArt, exportAssets, importAssets
  };
})();

window.addEventListener("DOMContentLoaded", () => window.GF_UI.boot());
