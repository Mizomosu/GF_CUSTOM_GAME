export const SHOP_STOCK = [
  { cardId: 'itm_herb', price: 18 },
  { cardId: 'itm_ether', price: 22 },
  { cardId: 'itm_soul_lantern', price: 32 },
  { cardId: 'atk_hammer', price: 50 },
  { cardId: 'fr_tusk_1', price: 40 },
  { cardId: 'sum_wolf', price: 40 }
];

export const ENCOUNTERS = [
  { id: 'enc_shrine', name: 'ศาลเจ้าร้าง', icon: '⛩️', desc: 'ภาวนาเพื่อฟื้น HP +12 และ Soul +2 หรือข้าม', effect: { heal: 12, soulGain: 2 } },
  { id: 'enc_merchant', name: 'พ่อค้าพเนจร', icon: '🧳', desc: 'เก็บถุงทองตกอยู่ +25 GP', effect: { gpGain: 25 } },
  { id: 'enc_mist', name: 'คลื่นหมอกปริศนา', icon: '🌫️', desc: 'ปกคลุมสนามด้วยหมอกและฟื้น MP +5', effect: { mpGain: 5, fog: true } }
];

export const SEVEN_SINS = [
  { id: 'sin_wrath', name: 'โทสะ (Wrath)', icon: '😡', desc: 'ทุกตัวละคร HP -6 แต่ได้ GP +15', effect: { allHpDelta: -6, gpGain: 15 } },
  { id: 'sin_greed', name: 'โลภะ (Greed)', icon: '🤑', desc: 'รับ GP +35 แต่เสีย Soul -2', effect: { gpGain: 35, soulGain: -2 } },
  { id: 'sin_sloth', name: 'เกียจคร้าน (Sloth)', icon: '😴', desc: 'ฟื้น HP +10 และ MP +6', effect: { heal: 10, mpGain: 6 } }
];
