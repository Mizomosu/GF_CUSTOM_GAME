วิธีใส่รูปภาพและเสียงแบบแชร์ให้ทุกคนใน GitHub Pages:
1. รูปการ์ด: วางไฟล์ชื่อ assets/cards/<card_id>.webp (เช่น assets/cards/sg_gungnir.webp)
   ดู <card_id> ได้จากหน้าคัมภีร์ (Bible)
2. ลำดับการโหลด:
   assets/cards/<id>.webp -> IndexedDB (GF_CUSTOM_GAME_ASSETS) -> SVG อัตโนมัติ
3. สำหรับใช้คนเดียว: กด "เปลี่ยนรูปใบนี้" ในคัมภีร์ หรือ Export/Import JSON ในเมนูตั้งค่า
