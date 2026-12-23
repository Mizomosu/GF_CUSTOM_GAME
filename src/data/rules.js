export const BASE_RULES = {
  startHp: 70,
  maxHp: 90,
  startMp: 12,
  maxMp: 20,
  startSoul: 18,
  maxSoul: 20,
  startGp: 60,
  handLimit: 8,
  unlockSummonSlotCost: 45,
  maxSummonSlots: 4,
  botWatchdogMs: 4000
};

export const TIME_CYCLE = [
  { id: 'day', label: 'กลางวัน', icon: '☀️' },
  { id: 'dusk', label: 'พลบค่ำ', icon: '🌇' },
  { id: 'night', label: 'กลางคืน', icon: '🌙' }
];

export const ELEMENTS = {
  none: { id: 'none', name: 'ไร้ธาตุ', color: '#6b655c' },
  fire: { id: 'fire', name: 'ไฟ', color: '#d9483b' },
  water: { id: 'water', name: 'น้ำ', color: '#2b7de9' },
  wood: { id: 'wood', name: 'ไม้', color: '#2e8b57' },
  wind: { id: 'wind', name: 'ลม', color: '#1fa39c' },
  earth: { id: 'earth', name: 'ดิน', color: '#9c6b3b' },
  thunder: { id: 'thunder', name: 'สายฟ้า', color: '#d49b16' },
  ice: { id: 'ice', name: 'น้ำแข็ง', color: '#45a5d9' },
  light: { id: 'light', name: 'แสง', color: '#d4a72c' },
  dark: { id: 'dark', name: 'มืด', color: '#6f42c1' }
};

export const ELEMENT_ADVANTAGE = {
  fire: ['wood', 'ice'],
  water: ['fire', 'earth'],
  wood: ['water', 'earth'],
  wind: ['earth', 'wood'],
  earth: ['thunder', 'fire'],
  thunder: ['water', 'wind'],
  ice: ['wind', 'water'],
  light: ['dark'],
  dark: ['light']
};

export const STATUS_META = {
  fog: { label: 'หมอก', icon: '🌫️', desc: 'พรางข้อมูลบางส่วนเป็น ???' },
  burn: { label: 'เผาไหม้', icon: '🔥', desc: 'เสีย HP 3 เมื่อจบเทิร์น' },
  curse: { label: 'คำสาป', icon: '☠️', desc: 'เสีย Soul 2 เมื่อจบเทิร์น' },
  shield: { label: 'เกราะแสง', icon: '🛡️', desc: 'ลดดาเมจครั้งถัดไป 5' },
  bleed: { label: 'เลือดไหล', icon: '🩸', desc: 'เสีย HP 2 ทุกเทิร์น' }
};

export const CHANGELOG = [
  {
    version: 'v5.0-modular',
    notes: [
      'แยกโครงสร้าง Native ES Modules พร้อมอัปขึ้น GitHub Pages ทันที',
      'ย้ายป้ายสนาม/เวลา/อาณาเขตมาไว้ตรงกลางหัวสนามตามภาพร่าง',
      'กลางสนามแสดงกรอบการ์ดซ้าย–ขวา และแกน VS ตรงกลาง',
      'ย้าย Info • บันทึก • Changelog มาไว้ด้านขวาของมือการ์ด',
      'เพิ่ม TimerRegistry + Bot Watchdog กันเทิร์นค้าง',
      'รองรับแยกตาย HP หมด (สลบ) และ Soul หมด (วิญญาณสลาย)'
    ]
  }
];
