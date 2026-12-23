export const SUMMON_DB = [
  { id: 'wolf_silver', name: 'หมาป่าเงิน', icon: '🐺', element: 'ice', onTurn: 'damage', value: 3, desc: 'กัดเป้าหมาย 3 ดาเมจทุกเทิร์น' },
  { id: 'phoenix_ember', name: 'ฟีนิกซ์เพลิง', icon: '🦅', element: 'fire', onTurn: 'heal', value: 3, desc: 'ฟื้น HP เจ้าของ 3 ทุกเทิร์น' },
  { id: 'golem_stone', name: 'โกเลมศิลา', icon: '🗿', element: 'earth', onTurn: 'shield', value: 2, desc: 'มอบเกราะลดดาเมจ' },
  { id: 'wisp_soul', name: 'วิญญาณนำทาง', icon: '🕯️', element: 'light', onTurn: 'soul', value: 1, desc: 'ฟื้น Soul 1 ทุกเทิร์น' }
];

export function getSummonById(id) {
  return SUMMON_DB.find((s) => s.id === id) || null;
}
