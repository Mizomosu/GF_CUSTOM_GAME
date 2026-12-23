// กฎหลัก ธาตุ สถานะ 24+5 ชนิด 7 บาป และค่าคงที่ทั้งหมด
window.GF_CORE = {
  "meta": {
    "title": "ศึกวนนรก",
    "subtitle": "GF_CUSTOM_GAME v2.0 Modular Edition",
    "version": "2.0.0",
    "assetDbName": "GF_CUSTOM_GAME_ASSETS"
  },
  "constants": {
    "startHp": 70,
    "maxHp": 90,
    "startMp": 12,
    "maxMp": 99,
    "startGold": 12,
    "maxGold": 99,
    "startSoul": 10,
    "maxSoul": 10,
    "handSize": 7,
    "startSummonSlots": 2,
    "maxSummonSlots": 4,
    "slot3CostGold": 12,
    "slot3CostMp": 6,
    "slot4CostGold": 18,
    "slot4CostMp": 10,
    "slotExtraUpkeepMp": 1,
    "sinDraftAfterTurn": 6,
    "heavenFallDefaultTurn": 32,
    "heavenFallDefaultInterval": 3,
    "heavenFallIntensities": {
      "mild": {
        "label": "อ่อน (3 DMG)",
        "dmg": 3
      },
      "normal": {
        "label": "ปกติ (5 DMG)",
        "dmg": 5
      },
      "brutal": {
        "label": "โหด (8 DMG)",
        "dmg": 8
      }
    },
    "timerChoices": [
      0,
      10,
      15,
      20,
      30,
      45,
      60
    ],
    "tierWeights": {
      "C": 42,
      "B": 27,
      "A": 17,
      "S": 10,
      "SS": 4
    },
    "tierHandCap": {
      "C": 2,
      "B": 2,
      "A": 0,
      "S": 0,
      "SS": 0
    },
    "cleanseSubPoolBaseRate": 0.15,
    "pityThreshold": 12,
    "slothMaxComboCards": 2,
    "timeCycle": [
      {
        "id": "day",
        "label": "☀ กลางวัน",
        "turns": [
          1,
          2,
          3,
          4
        ],
        "desc": "แสงสว่างปกติ ธาตุ Light +1 DMG"
      },
      {
        "id": "dawn",
        "label": "🌅 เช้ามืด",
        "turns": [
          5,
          6
        ],
        "desc": "เริ่มเทิร์นฟื้น +1 MP เพิ่มทุกเทิร์น"
      },
      {
        "id": "night",
        "label": "🌙 กลางคืน",
        "turns": [
          7,
          8,
          9,
          0
        ],
        "desc": "ดูดเลือดแรงขึ้นเป็น 75% และธาตุ Dark/Soul +1 DMG"
      }
    ]
  },
  "packs": [
    {
      "id": "base",
      "name": "ฐานเดิม God Field",
      "defaultOn": true
    },
    {
      "id": "slop",
      "name": "Slop / มีมต่างโลก",
      "defaultOn": true
    },
    {
      "id": "gender",
      "name": "กิมมิคเพศ (gender_state)",
      "defaultOn": true
    },
    {
      "id": "jjk",
      "name": "Jujutsu Kaisen",
      "defaultOn": true
    },
    {
      "id": "fate",
      "name": "Fate Series",
      "defaultOn": true
    },
    {
      "id": "jojo",
      "name": "JoJo's Bizarre Adventure",
      "defaultOn": true
    },
    {
      "id": "symphogear",
      "name": "Symphogear",
      "defaultOn": true
    },
    {
      "id": "project_moon",
      "name": "Project Moon",
      "defaultOn": true
    },
    {
      "id": "hellsing",
      "name": "Hellsing",
      "defaultOn": true
    },
    {
      "id": "dmc",
      "name": "Devil May Cry",
      "defaultOn": true
    },
    {
      "id": "bleach",
      "name": "Bleach",
      "defaultOn": true
    },
    {
      "id": "naruto",
      "name": "Naruto",
      "defaultOn": true
    },
    {
      "id": "csm",
      "name": "Chainsaw Man",
      "defaultOn": true
    },
    {
      "id": "gg",
      "name": "Guilty Gear",
      "defaultOn": true
    },
    {
      "id": "one_piece",
      "name": "One Piece",
      "defaultOn": true
    },
    {
      "id": "persona",
      "name": "Persona",
      "defaultOn": true
    },
    {
      "id": "overlord",
      "name": "Overlord",
      "defaultOn": true
    },
    {
      "id": "solo_leveling",
      "name": "Solo Leveling",
      "defaultOn": true
    },
    {
      "id": "hi3",
      "name": "Honkai Impact 3rd",
      "defaultOn": true
    },
    {
      "id": "konosuba",
      "name": "KonoSuba",
      "defaultOn": true
    },
    {
      "id": "mushoku",
      "name": "Mushoku Tensei",
      "defaultOn": true
    },
    {
      "id": "hxh",
      "name": "Hunter x Hunter",
      "defaultOn": true
    },
    {
      "id": "lol",
      "name": "League of Legends",
      "defaultOn": true
    },
    {
      "id": "terraria",
      "name": "Terraria",
      "defaultOn": true
    },
    {
      "id": "palworld",
      "name": "Palworld",
      "defaultOn": true
    },
    {
      "id": "elden_souls",
      "name": "Elden Ring & Dark Souls",
      "defaultOn": true
    },
    {
      "id": "touhou",
      "name": "Touhou Project",
      "defaultOn": true
    },
    {
      "id": "zzz",
      "name": "Zenless Zone Zero",
      "defaultOn": true
    },
    {
      "id": "gbf",
      "name": "Granblue Fantasy",
      "defaultOn": true
    },
    {
      "id": "yugioh",
      "name": "Yu-Gi-Oh!",
      "defaultOn": true
    },
    {
      "id": "pokemon",
      "name": "Pokémon",
      "defaultOn": true
    },
    {
      "id": "dragon_ball",
      "name": "Dragon Ball",
      "defaultOn": true
    },
    {
      "id": "madoka",
      "name": "Madoka Magica",
      "defaultOn": true
    },
    {
      "id": "toaru",
      "name": "Toaru Series",
      "defaultOn": true
    },
    {
      "id": "undertale",
      "name": "Undertale",
      "defaultOn": true
    },
    {
      "id": "genshin",
      "name": "Genshin Impact",
      "defaultOn": true
    },
    {
      "id": "hsr",
      "name": "Honkai: Star Rail",
      "defaultOn": true
    },
    {
      "id": "mh",
      "name": "Monster Hunter",
      "defaultOn": true
    },
    {
      "id": "xenoblade",
      "name": "Xenoblade Chronicles",
      "defaultOn": true
    },
    {
      "id": "kh",
      "name": "Kingdom Hearts",
      "defaultOn": true
    },
    {
      "id": "slime",
      "name": "Tensei Shitara Slime",
      "defaultOn": true
    }
  ],
  "elements": [
    {
      "id": "Neutral",
      "name": "ไร้ธาตุ",
      "core": true,
      "color": "#cbd5e1",
      "icon": "⚪",
      "strong": [],
      "weak": [],
      "desc": "ไม่มีแพ้ชนะทาง เกราะทั่วไปกันได้ตรงๆ"
    },
    {
      "id": "Fire",
      "name": "ไฟ",
      "core": true,
      "color": "#f97316",
      "icon": "🔥",
      "strong": [
        "Wood"
      ],
      "weak": [
        "Water"
      ],
      "desc": "ชนะทางไม้ แพ้ทางน้ำ มักทำให้ติด Burn"
    },
    {
      "id": "Water",
      "name": "น้ำ",
      "core": true,
      "color": "#38bdf8",
      "icon": "💧",
      "strong": [
        "Fire",
        "Earth"
      ],
      "weak": [
        "Wood",
        "Lightning"
      ],
      "desc": "ชนะทางไฟ/ดิน แพ้ทางไม้/สายฟ้า ดับ Burn ได้"
    },
    {
      "id": "Wood",
      "name": "ไม้",
      "core": true,
      "color": "#22c55e",
      "icon": "🌿",
      "strong": [
        "Earth",
        "Water"
      ],
      "weak": [
        "Fire"
      ],
      "desc": "ชนะทางดิน/น้ำ แพ้ทางไฟ เกี่ยวข้องกับพิษและเน่าเปื่อย"
    },
    {
      "id": "Earth",
      "name": "ดิน",
      "core": true,
      "color": "#b45309",
      "icon": "🪨",
      "strong": [
        "Lightning",
        "Fire"
      ],
      "weak": [
        "Wood",
        "Water"
      ],
      "desc": "ชนะทางสายฟ้า/ไฟ เกราะหนักมักเป็นธาตุดิน"
    },
    {
      "id": "Light",
      "name": "แสง",
      "core": true,
      "color": "#fde047",
      "icon": "✨",
      "strong": [
        "Dark"
      ],
      "weak": [
        "Dark"
      ],
      "desc": "หักล้างกับความมืด กลางวัน +1 DMG ฟื้นฟูและล้างวิญญาณ"
    },
    {
      "id": "Dark",
      "name": "มืด",
      "core": true,
      "color": "#a855f7",
      "icon": "🌑",
      "strong": [
        "Light"
      ],
      "weak": [
        "Light"
      ],
      "desc": "หักล้างกับแสง กลางคืน +1 DMG เกี่ยวข้องกับคำสาป"
    },
    {
      "id": "Blood",
      "name": "โลหิต",
      "core": false,
      "color": "#dc2626",
      "icon": "🩸",
      "strong": [
        "Wood"
      ],
      "weak": [
        "Light"
      ],
      "desc": "ธาตุเสริมโหมด 10 ธาตุ: ดูดเลือดและแปะ Bleed"
    },
    {
      "id": "Lightning",
      "name": "สายฟ้า",
      "core": false,
      "color": "#facc15",
      "icon": "⚡",
      "strong": [
        "Water"
      ],
      "weak": [
        "Earth"
      ],
      "desc": "ธาตุเสริมโหมด 10 ธาตุ: เจาะเกราะน้ำและแปะ Shock"
    },
    {
      "id": "Soul",
      "name": "วิญญาณ",
      "core": false,
      "color": "#2dd4bf",
      "icon": "👻",
      "strong": [
        "Dark",
        "Light"
      ],
      "weak": [
        "Neutral"
      ],
      "desc": "ธาตุเสริมโหมด 10 ธาตุ: ทะลุเกราะปกติบางส่วน กัดเกจ Soul"
    }
  ],
  "statuses": [
    {
      "id": "cold",
      "name": "Cold",
      "label": "หวัด",
      "kind": "disease",
      "heavy": false,
      "dot": 1,
      "escalatesTo": "flu",
      "desc": "ลด HP 1/เทิร์น หากไม่ล้างจะลุกลามเป็น Flu"
    },
    {
      "id": "flu",
      "name": "Flu",
      "label": "ไข้หวัดใหญ่",
      "kind": "disease",
      "heavy": false,
      "dot": 2,
      "escalatesTo": "fever",
      "desc": "ลด HP 2/เทิร์น และลดโอกาสกันสำเร็จเล็กน้อย ลุกลามเป็น Fever"
    },
    {
      "id": "fever",
      "name": "Fever",
      "label": "ไข้สูง",
      "kind": "disease",
      "heavy": true,
      "dot": 4,
      "desc": "ลด HP 4/เทิร์น และทำให้อาวุธโจมตีเบาลง -1"
    },
    {
      "id": "hell",
      "name": "Hell",
      "label": "ไฟนรก",
      "kind": "disease",
      "heavy": true,
      "dot": 5,
      "desc": "โดนเผาผลาญ 5 HP/เทิร์น ไม่หักเกราะ"
    },
    {
      "id": "plague",
      "name": "Plague",
      "label": "โรคระบาด",
      "kind": "disease",
      "heavy": true,
      "dot": 3,
      "spread": true,
      "desc": "ลด HP 3/เทิร์น และแพร่ให้คนอื่นในโต๊ะ 25% เมื่อจบเทิร์น"
    },
    {
      "id": "rot",
      "name": "Rot",
      "label": "เสื่อมสลาย",
      "kind": "disease",
      "heavy": true,
      "dot": 4,
      "desc": "Scarlet Rot: ลด HP 4/เทิร์น และลดประสิทธิภาพฮีลลงครึ่งหนึ่ง"
    },
    {
      "id": "frostbite",
      "name": "Frostbite",
      "label": "หิมะกัด",
      "kind": "disease",
      "heavy": false,
      "dot": 2,
      "desc": "ลด HP 2/เทิร์น และ DEF ใบแรกลดลง -1"
    },
    {
      "id": "bleed",
      "name": "Bleed",
      "label": "เลือดไหล",
      "kind": "debuff",
      "heavy": false,
      "dot": 3,
      "desc": "เสีย 3 HP/เทิร์น (ทะลุเกราะ)"
    },
    {
      "id": "burn",
      "name": "Burn",
      "label": "เผาไหม้",
      "kind": "debuff",
      "heavy": false,
      "dot": 3,
      "desc": "เสีย 3 HP/เทิร์น (ดับด้วยธาตุน้ำได้)"
    },
    {
      "id": "poison",
      "name": "Poison",
      "label": "ติดพิษ",
      "kind": "disease",
      "heavy": false,
      "dot": 2,
      "scaling": true,
      "desc": "เสีย 2 HP/เทิร์น และเพิ่มแรงขึ้นถ้าโดน Toxic ซ้ำ"
    },
    {
      "id": "soul_erosion",
      "name": "Soul Erosion",
      "label": "กัดกร่อนวิญญาณ",
      "kind": "disease",
      "heavy": true,
      "soulDot": 1,
      "desc": "เสีย Soul -1 ทุก 2 เทิร์น หาก Soul เหลือ 0 จะตายถาวร"
    },
    {
      "id": "curse",
      "name": "Curse",
      "label": "ต้องคำสาป",
      "kind": "debuff",
      "heavy": true,
      "dot": 2,
      "desc": "เสีย 2 HP/เทิร์น และฟื้นฟู HP น้อยลง 30%"
    },
    {
      "id": "fog",
      "name": "Fog",
      "label": "หมอกบังตา",
      "kind": "control",
      "heavy": false,
      "desc": "โอกาสโจมตีพลาดเพิ่มขึ้น 25%"
    },
    {
      "id": "dream",
      "name": "Dream",
      "label": "ฝันหวาน",
      "kind": "control",
      "heavy": false,
      "desc": "ถูกดึงดูดและเลือกเป้าหมายแบบสุ่ม 50%"
    },
    {
      "id": "flash",
      "name": "Flash",
      "label": "ตาพร่า",
      "kind": "control",
      "heavy": false,
      "desc": "ความแม่นยำลดลง 30% ในเทิร์นถัดไป"
    },
    {
      "id": "shock",
      "name": "Shock",
      "label": "ไฟฟ้าช็อต",
      "kind": "control",
      "heavy": false,
      "desc": "เสีย 2 HP เมื่อใช้การ์ดและขัดการชาร์จ"
    },
    {
      "id": "dark_cloud",
      "name": "Dark Cloud",
      "label": "เมฆดำ",
      "kind": "debuff",
      "heavy": false,
      "desc": "ไม่สามารถกันการโจมตีธาตุ Light/Dark ได้ดี (-2 DEF)"
    },
    {
      "id": "silence",
      "name": "Silence",
      "label": "ใบ้",
      "kind": "control",
      "heavy": false,
      "desc": "ห้ามใช้การ์ด Miracle / Domain 1 เทิร์น"
    },
    {
      "id": "petrify",
      "name": "Petrify",
      "label": "กลายเป็นหิน",
      "kind": "control",
      "heavy": true,
      "skipTurn": true,
      "desc": "ข้ามเทิร์น 1 ครั้ง แต่โดนดาเมจกายภาพลดลง 30%"
    },
    {
      "id": "sleep",
      "name": "Sleep",
      "label": "หลับใหล",
      "kind": "control",
      "heavy": false,
      "skipTurn": true,
      "desc": "ข้ามเทิร์น 1 ครั้ง ตื่นทันทีเมื่อโดนดาเมจ"
    },
    {
      "id": "blind",
      "name": "Blind",
      "label": "ตาบอด",
      "kind": "control",
      "heavy": false,
      "desc": "โอกาสโจมตีพลาด 35%"
    },
    {
      "id": "exhaust",
      "name": "Exhaust",
      "label": "หมดแรง",
      "kind": "debuff",
      "heavy": false,
      "desc": "ATK ลดลง -2 และข้ามการใช้ของเสริม 1 เทิร์น"
    },
    {
      "id": "heaven",
      "name": "Heaven",
      "label": "พรสวรรค์",
      "kind": "buff",
      "heavy": false,
      "desc": "ฟื้น +3 HP และ +1 MP ทุกต้นเทิร์น"
    },
    {
      "id": "blessed",
      "name": "Blessed",
      "label": "คุ้มครอง",
      "kind": "buff",
      "heavy": false,
      "desc": "ลดดาเมจที่ได้รับ 30% และกันติดโรคใหม่"
    },
    {
      "id": "spin_lock",
      "name": "Spin Lock",
      "label": "ล็อกเกลียวนิรันดร์",
      "kind": "sub",
      "heavy": true,
      "dot": 3,
      "desc": "สถานะย่อยจาก Tusk ACT 4: หนีหรือป้องกันไม่ได้เต็มที่ เสีย 3 HP/เทิร์น"
    },
    {
      "id": "lethargy",
      "name": "Lethargy",
      "label": "เฉื่อยชา",
      "kind": "sub",
      "heavy": false,
      "desc": "สถานะย่อยจาก Belphegor/Sloth: เสีย -1 MP เมื่อจบเทิร์น"
    },
    {
      "id": "charm",
      "name": "มนต์เย้ายวน",
      "label": "มนต์เย้ายวน",
      "kind": "sub",
      "heavy": false,
      "desc": "สถานะย่อยจาก Asmodeus/Lust: เมื่อโจมตีเจ้าของมนต์จะโดนจ่าย $2 หรืออ่อนแรงลง"
    },
    {
      "id": "stun",
      "name": "Stun",
      "label": "อัมพาต",
      "kind": "sub",
      "heavy": true,
      "skipTurn": true,
      "desc": "สถานะย่อยจาก Infinite Void: กางเกราะกันไม่ได้และข้ามเทิร์น"
    },
    {
      "id": "guts",
      "name": "Guts",
      "label": "กันตาย",
      "kind": "buff",
      "heavy": false,
      "desc": "สถานะย่อย: เมื่อโดนทีเดียวตาย จะรอดเหลือ HP 1 แทน (1 ครั้ง)"
    }
  ],
  "sins": [
    {
      "id": "pride",
      "name": "Pride",
      "demonId": "lucifer",
      "demonName": "Lucifer",
      "color": "#facc15",
      "icon": "👑",
      "passive": "เมื่อป้องกันดาเมจได้ 100% หรือปิดดาเมจสูงกว่าเป้า รับ +2 MP และ +1 ATK ในเทิร์นถัดไป",
      "drawback": "ไม่สามารถกดรับบริจาคเงินจากผู้เล่นอื่นได้",
      "awakenedName": "Lucifer: Morning Star",
      "awakenedDesc": "2 เทิร์น: +4 ATK ธาตุ Light, DEF +3 และได้ +1 MP ทุกครั้งที่โจมตีโดน"
    },
    {
      "id": "greed",
      "name": "Greed",
      "demonId": "mammon",
      "demonName": "Mammon",
      "color": "#eab308",
      "icon": "💰",
      "passive": "ทุกครั้งที่โจมตีโดน ขโมย $2 จากเป้าหมาย (สูงสุด 1 ครั้ง/เทิร์น) และขายการ์ดได้ราคาเพิ่ม +2",
      "drawback": "เริ่มเทิร์นเสีย -1 HP หากถือเงินน้อยกว่า $5",
      "awakenedName": "Mammon: Golden Vault",
      "awakenedDesc": "2 เทิร์น: ขโมย $4 ทุกการโจมตี และจ่าย $5 เพื่อ +2 ATK หรือ +5 DEF ได้ทุกครั้ง"
    },
    {
      "id": "lust",
      "name": "Lust",
      "demonId": "asmodeus",
      "demonName": "Asmodeus",
      "color": "#ec4899",
      "icon": "💋",
      "passive": "ปักมนต์เย้ายวนใส่เป้าที่มี gender_state ต่าง/ตรงเงื่อนไข; ดูด +2 HP เมื่ออีกฝ่ายถูกยั่ว",
      "drawback": "โดนตีจากผู้ถือสกิน/เกราะศักดิ์สิทธิ์แรงขึ้น +1",
      "awakenedName": "Asmodeus: Velvet Dominion",
      "awakenedDesc": "2 เทิร์น: ดูดเลือดเพิ่ม +30% และโจมตีเป้าติดมนต์เย้ายวนแรงขึ้น +4 DMG"
    },
    {
      "id": "envy",
      "name": "Envy",
      "demonId": "leviathan",
      "demonName": "Leviathan",
      "color": "#06b6d4",
      "icon": "🌊",
      "passive": "เมื่อเป้ามี HP หรือ $ มากกว่าเรา โจมตีแรงขึ้น +2 DMG และมีโอกาส 30% ก๊อปปี้บัฟ",
      "drawback": "หากเป็นอันดับ 1 ในโต๊ะ จะเสีย -1 ATK",
      "awakenedName": "Leviathan: Abyssal Mirror",
      "awakenedDesc": "2 เทิร์น: สลับค่าพลัง/คัดลอกเอฟเฟกต์ล่าสุด + ยิงน้ำ 3 DMG หมู่ทุกต้นเทิร์น"
    },
    {
      "id": "gluttony",
      "name": "Gluttony",
      "demonId": "beelzebub",
      "demonName": "Beelzebub",
      "color": "#84cc16",
      "icon": "🪰",
      "passive": "ใช้ของกิน/ของฟื้นฟูได้รับ HP เพิ่ม +3 และมีโอกาส 35% แปะ Plague เมื่อโจมตี",
      "drawback": "ค่าใช้จ่าย MP ของการ์ด Miracle แพงขึ้น +1",
      "awakenedName": "Beelzebub: Feast of Flies",
      "awakenedDesc": "2 เทิร์น: กินสถานะลบทั้งหมดเปลี่ยนเป็น +3 HP/อย่าง และ +2 MP ต่อเทิร์น"
    },
    {
      "id": "wrath",
      "name": "Wrath",
      "demonId": "satan",
      "demonName": "Satan",
      "color": "#ef4444",
      "icon": "🔥",
      "passive": "เมื่อ HP <= 40 ได้รับ +3 ATK และอาวุธไฟติด Burn ง่ายขึ้น",
      "drawback": "ไม่สามารถกดหลบ/ใช้โล่สายเบาเกิน 1 ใบตอนเปิดร่างคลั่ง",
      "awakenedName": "Satan: Hellfire Sovereign",
      "awakenedDesc": "2 เทิร์น: +5 ATK, เคลือบธาตุ Fire/Burn และทะลุเกราะทั่วไป 35%"
    },
    {
      "id": "sloth",
      "name": "Sloth",
      "demonId": "belphegor",
      "demonName": "Belphegor",
      "color": "#8b5cf6",
      "icon": "💤",
      "passive": "กดภาวนา/พัก ได้โบนัส +2 HP / +2 MP เพิ่ม และวางการ์ดคอมโบได้สูงสุด 2 ใบ",
      "drawback": "ไม่ค่อยรีบ: หากไม่ใช้การ์ดเกิน 1 ใบต่อเทิร์นจะคืน +2 MP อัตโนมัติ",
      "awakenedName": "Belphegor: Slumber Citadel",
      "awakenedDesc": "2 เทิร์น: รับดาเมจลดลง 35%, ฟื้น +4 HP/เทิร์น และมีโอกาสทำให้คนตีติด Sleep 25%"
    }
  ],
  "genders": {
    "starting": [
      "male",
      "female"
    ],
    "all": {
      "male": {
        "label": "ชาย",
        "icon": "♂"
      },
      "female": {
        "label": "หญิง",
        "icon": "♀"
      },
      "tomboy": {
        "label": "ทอมบอย",
        "icon": "🧢"
      },
      "femboy": {
        "label": "เฟมบอย",
        "icon": "🎀"
      }
    }
  }
};
