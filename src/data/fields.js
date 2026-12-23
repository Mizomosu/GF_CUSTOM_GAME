export const FIELDS = [
  { id: 'normal', name: 'สนามปกติ', icon: '🌿', cssClass: '', effect: 'สมดุล ไม่มีผลพิเศษ' },
  { id: 'fog_valley', name: 'หุบเขาหมอก', icon: '🌫️', cssClass: 'field-fog', fog: true, effect: 'เปิดหมอกพรางข้อมูลศัตรู' },
  { id: 'inferno_pit', name: 'หลุมเพลิงโลกันตร์', icon: '🌋', cssClass: 'field-inferno', boostElement: 'fire', effect: 'ธาตุไฟโจมตี +4' },
  { id: 'emerald_forest', name: 'ป่ามรกต', icon: '🌳', cssClass: 'field-forest', boostElement: 'wood', effect: 'ธาตุไม้โจมตี +4' },
  { id: 'moon_altar', name: 'แท่นบูชาจันทรา', icon: '🌙', cssClass: 'field-night', boostElement: 'dark', effect: 'ธาตุมืดและ Soul +3' }
];

export function getFieldById(id) {
  return FIELDS.find((f) => f.id === id) || FIELDS[0];
}
