# GF Custom — สนามศึกแห่งโชคชะตา (v5.0 Modular)

โปรเจกต์เกมการ์ดแนว God Field แบบแยกโมดูลด้วย **Native ES Modules** ไม่ต้อง Build / ไม่ต้องใช้ Node.js อัปขึ้น **GitHub Pages** แล้วเปิดเล่นได้ทันที

## โครงสร้างโฟลเดอร์
- `index.html` — โครงสร้างหน้าเว็บหลัก
- `style.css` — ธีมหลัก Bright Classic สไตล์ God Field (เบา ไม่ใช้ blur หนักๆ)
- `mobile.css` — การจัดหน้าจอบนมือถือ (`<= 768px`)
- `src/main.js` — จุดเริ่มต้นเกม (Boot & Wiring)
- `src/core/` — State, Event Bus, TimerRegistry, IndexedDB Storage
- `src/data/` — กติกา, การ์ด, 21 สนาม, 12 ซัมมอน, ร้านค้า/อีเวนต์/บอส/7 บาป
- `src/engine/` — Turn State Machine, Combat, Status, Bot AI (+Watchdog), Debug Tools
- `src/audio/` — Web Audio SFX
- `src/ui/` — Renderers แยกตามโซนหน้าจอ + คลังการ์ด (Card Bible)

## วิธีรันในเครื่อง
เปิดด้วย Live Server (VS Code) หรือคำสั่ง:
```bash
python -m http.server 8000
```
แล้วเข้า `http://localhost:8000` (อย่าเปิดไฟล์ `index.html` แบบ `file://` ตรงๆ เพราะ Browser จะบล็อก ES Modules)

## วิธีเอาขึ้น GitHub Pages
1. Push โฟลเดอร์นี้ขึ้น repo (`Mizomosu/GF_CUSTOM_GAME`)
2. ไปที่ **Settings → Pages → Build and deployment → Deploy from a branch**
3. เลือก Branch `main` และโฟลเดอร์ `/ (root)` แล้วกด Save
