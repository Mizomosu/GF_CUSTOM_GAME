export const CARD_DB = [
  // Attack
  { id: 'atk_sword', name: 'ดาบเหล็กกล้า', type: 'attack', element: 'none', power: 12, mp: 0, gp: 25, icon: '⚔️', lore: 'อาวุธมาตรฐานของนักสู้แห่งสนามโชคชะตา' },
  { id: 'atk_fire_whip', name: 'แส้เถาวัลย์ไฟ', type: 'attack', element: 'fire', power: 14, mp: 0, gp: 35, icon: '🔥', keywords: ['burn'], lore: 'เปลวไฟที่เกาะติดเป้าหมาย' },
  { id: 'atk_ice_lance', name: 'หอกน้ำแข็ง', type: 'attack', element: 'ice', power: 15, mp: 2, gp: 40, icon: '🧊', lore: 'แทงทะลุความร้อนด้วยไอเย็นเฉียบ' },
  { id: 'atk_thunder_spear', name: 'หอกสายฟ้า', type: 'attack', element: 'thunder', power: 16, mp: 2, gp: 42, icon: '⚡', lore: 'รวดเร็วและยากต่อการหลบหลีก' },
  { id: 'atk_hammer', name: 'ค้อนทุบปราการ', type: 'attack', element: 'earth', power: 20, mp: 0, gp: 50, icon: '🔨', lore: 'แรงกระแทกหนักหน่วงจนเกราะสะเทือน' },
  { id: 'atk_wind_blade', name: 'ดาบวายุ', type: 'attack', element: 'wind', power: 13, mp: 0, gp: 30, icon: '🌪️', lore: 'สายลมคมกริบที่พัดผ่านแนวป้องกัน' },
  { id: 'atk_water_fang', name: 'เขี้ยววารี', type: 'attack', element: 'water', power: 13, mp: 0, gp: 30, icon: '💧', lore: 'คลื่นซัดกระหน่ำต่อเนื่อง' },
  { id: 'atk_wood_axe', name: 'ขวานพฤกษา', type: 'attack', element: 'wood', power: 14, mp: 0, gp: 32, icon: '🪓', lore: 'ตัดผ่าเกราะหินได้อย่างง่ายดาย' },
  { id: 'atk_light_blade', name: 'ดาบศักดิ์สิทธิ์', type: 'attack', element: 'light', power: 17, mp: 2, gp: 48, icon: '✨', lore: 'เปล่งแสงสลายความมืดและคำสาป' },
  { id: 'atk_dark_scythe', name: 'เคียวมรณะ', type: 'attack', element: 'dark', power: 15, mp: 2, gp: 48, icon: '🌙', soulDmg: 3, lore: 'ฟันทะลุเข้าถึงวิญญาณของศัตรู' },

  // Combo (+ATK)
  { id: 'cmb_flint', name: 'หินประกายไฟ', type: 'combo', element: 'fire', power: 6, mp: 0, gp: 22, icon: '💥', lore: 'ต่อคอมโบเสริมพลังธาตุไฟ' },
  { id: 'cmb_knuckle', name: 'สนับมือเหล็ก', type: 'combo', element: 'none', power: 4, mp: 0, gp: 15, icon: '🥊', lore: 'เพิ่มพลังโจมตีให้การ์ดหลัก' },
  { id: 'cmb_thorn', name: 'หนามพฤกษา', type: 'combo', element: 'wood', power: 5, mp: 0, gp: 20, icon: '🌿', lore: 'หนามแหลมพันรอบอาวุธ' },
  { id: 'cmb_spark', name: 'ประกายอัสนี', type: 'combo', element: 'thunder', power: 6, mp: 0, gp: 24, icon: '⚡', lore: 'ประจุไฟฟ้าเสริมการโจมตี' },
  { id: 'cmb_frost', name: 'เกล็ดหิมะ', type: 'combo', element: 'ice', power: 5, mp: 0, gp: 20, icon: '❄️', lore: 'เคลือบความเย็นให้คมดาบ' },

  // Defense
  { id: 'def_wood_shield', name: 'โล่ไม้โอ๊ก', type: 'defense', element: 'wood', defense: 10, mp: 0, gp: 20, icon: '🛡️', lore: 'โล่พื้นฐานที่เชื่อถือได้' },
  { id: 'def_iron_wall', name: 'กำแพงเหล็ก', type: 'defense', element: 'earth', defense: 15, mp: 0, gp: 35, icon: '🧱', lore: 'รับแรงกระแทกหนักได้สบาย' },
  { id: 'def_mirror', name: 'กระจกสะท้อน', type: 'defense', element: 'light', defense: 8, mp: 2, gp: 45, icon: '🪞', keywords: ['reflect'], lore: 'สะท้อนความเสียหายบางส่วนกลับไป' },
  { id: 'def_shadow_cloak', name: 'ผ้าคลุมเงา', type: 'defense', element: 'dark', defense: 12, mp: 1, gp: 38, icon: '🧥', lore: 'พรางร่างจากสายตาและแรงปะทะ' },

  // Magic & Miracles
  { id: 'mag_holy_water', name: 'น้ำมนต์ล้างคำสาป', type: 'magic', element: 'water', heal: 10, mp: 3, gp: 28, icon: '🧪', keywords: ['cleanse'], lore: 'ล้างสถานะผิดปกติทั้งหมดและฟื้น HP' },
  { id: 'mag_meteor', name: 'อุกกาบาตตก', type: 'magic', element: 'fire', power: 22, mp: 5, gp: 55, icon: '☄️', keywords: ['burn'], lore: 'เรียกหินไฟจากฟากฟ้าถล่มศัตรู' },
  { id: 'mag_soul_drain', name: 'ดูดวิญญาณ', type: 'magic', element: 'dark', power: 10, soulDmg: 4, heal: 5, mp: 4, gp: 50, icon: '👻', lore: 'กัดกร่อน Soul และฟื้นฟูผู้ใช้' },
  { id: 'mag_blessing', name: 'พรแห่งแสง', type: 'magic', element: 'light', heal: 14, mp: 4, gp: 36, icon: '🙏', keywords: ['shield'], lore: 'ฟื้นพลังและมอบเกราะแสงคุ้มกัน' },
  { id: 'mag_fog_veil', name: 'ม่านหมอกลวงตา', type: 'magic', element: 'wind', mp: 2, gp: 25, icon: '🌫️', keywords: ['fog'], lore: 'ปล่อยหมอกปกคลุมสนามพรางข้อมูลศัตรู' },

  // Items
  { id: 'itm_herb', name: 'สมุนไพรฟื้นพลัง', type: 'item', element: 'wood', heal: 12, mp: 0, gp: 18, icon: '🍀', lore: 'ฟื้นฟู HP ทันทีโดยไม่เสีย MP' },
  { id: 'itm_ether', name: 'ขวดมานา', type: 'item', element: 'water', mpGain: 6, mp: 0, gp: 22, icon: '🔷', lore: 'ฟื้นฟู MP 6 หน่วย' },
  { id: 'itm_soul_lantern', name: 'ตะเกียงวิญญาณ', type: 'item', element: 'light', soulGain: 5, mp: 0, gp: 32, icon: '🏮', lore: 'ปลอบประโลมและฟื้นฟู Soul 5 หน่วย' },
  { id: 'itm_gold_coin', name: 'ถุงทองลึกลับ', type: 'item', element: 'none', gpGain: 25, mp: 0, gp: 10, icon: '💰', lore: 'เพิ่ม GP สำหรับซื้อของหรือปลดล็อกช่องซัมมอน' },

  // Franchise / Special / Evolutions / Domains / Summons
  { id: 'fr_tusk_1', name: 'Tusk ACT 1', type: 'attack', element: 'wind', power: 11, mp: 1, gp: 40, icon: '🌀', evolveTo: 'fr_tusk_2', actLevel: 1, lore: 'กระสุนเล็บหมุนเวียน — วิวัฒนาการเป็น ACT 2 ได้' },
  { id: 'fr_tusk_2', name: 'Tusk ACT 2', type: 'attack', element: 'wind', power: 15, mp: 2, gp: 55, icon: '🌀', evolveTo: 'fr_tusk_3', actLevel: 2, lore: 'รูหมุนไล่ล่าศัตรู — วิวัฒนาการเป็น ACT 3 ได้' },
  { id: 'fr_tusk_3', name: 'Tusk ACT 3', type: 'attack', element: 'dark', power: 19, mp: 3, gp: 70, icon: '🌀', evolveTo: 'fr_tusk_4', actLevel: 3, lore: 'พับมิติหลบหลีกและโจมตี — วิวัฒนาการเป็น ACT 4 ได้' },
  { id: 'fr_tusk_4', name: 'Tusk ACT 4', type: 'attack', element: 'light', power: 28, mp: 4, gp: 95, icon: '🌟', soulDmg: 4, actLevel: 4, lore: 'Golden Spin ไร้ขีดจำกัด ทะลุทุกแนวป้องกัน' },
  { id: 'fr_excalibur', name: 'Excalibur', type: 'attack', element: 'light', power: 26, mp: 6, gp: 85, icon: '🗡️', lore: 'ดาบแห่งชัยชนะอันเจิดจรัส' },
  { id: 'fr_dom_shrine', name: 'กางอาณาเขต: อารามสงคราม', type: 'domain', element: 'dark', power: 10, mp: 5, gp: 75, icon: '⛩️', domainName: 'อารามสงคราม', lore: 'เปลี่ยนอาณาเขตสนามเป็นพื้นที่ทำลายล้าง 3 เทิร์น' },
  { id: 'fr_dom_void', name: 'กางอาณาเขต: สุญญากาศนิรันดร์', type: 'domain', element: 'light', mp: 5, gp: 75, icon: '🌌', domainName: 'สุญญากาศนิรันดร์', keywords: ['fog'], lore: 'ปิดกั้นการมองเห็นศัตรูและเพิ่มพลังเวท 3 เทิร์น' },
  { id: 'sum_wolf', name: 'เรียก: หมาป่าเงิน', type: 'summon', element: 'ice', mp: 3, gp: 40, icon: '🐺', summonId: 'wolf_silver', lore: 'ซัมมอนหมาป่าช่วยโจมตี 3 ดาเมจทุกเทิร์น' },
  { id: 'sum_phoenix', name: 'เรียก: ฟีนิกซ์เพลิง', type: 'summon', element: 'fire', mp: 4, gp: 55, icon: '🦅', summonId: 'phoenix_ember', lore: 'ซัมมอนฟีนิกซ์ฟื้น HP 3 ทุกเทิร์น' }
];

export const CARD_MAP = Object.fromEntries(CARD_DB.map((c) => [c.id, c]));

export function getCardById(id) {
  return CARD_MAP[id] || null;
}

export function drawRandomCardId() {
  const pool = CARD_DB.filter((c) => !c.actLevel || c.actLevel === 1);
  return pool[Math.floor(Math.random() * pool.length)].id;
}
