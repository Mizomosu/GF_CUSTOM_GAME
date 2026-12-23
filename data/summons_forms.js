// อัญเชิญ 36 ตน (7 Demon Princes + 10 Shadows + แฟรนไชส์ + ทั่วไป) + Evo Chains + 18 Form States
window.GF_SUMMONS_FORMS = {
  "summons": [
    {
      "id": "demon_lucifer",
      "name": "Lucifer",
      "group": "demon",
      "sinId": "pride",
      "hp": 18,
      "atk": 4,
      "element": "Light",
      "taunt": false,
      "effect": "regen_mp_1",
      "desc": "ฟื้น +1 MP/เทิร์น และโจมตีแสง 4 DMG"
    },
    {
      "id": "demon_mammon",
      "name": "Mammon",
      "group": "demon",
      "sinId": "greed",
      "hp": 16,
      "atk": 3,
      "element": "Earth",
      "taunt": false,
      "effect": "steal_gold_2",
      "desc": "โจมตี 3 DMG และขโมย $2 จากเป้าหมาย"
    },
    {
      "id": "demon_asmodeus",
      "name": "Asmodeus",
      "group": "demon",
      "sinId": "lust",
      "hp": 15,
      "atk": 3,
      "element": "Dark",
      "taunt": false,
      "effect": "charm_hit",
      "desc": "โจมตี 3 DMG + แปะมนต์เย้ายวน 40%"
    },
    {
      "id": "demon_leviathan",
      "name": "Leviathan",
      "group": "demon",
      "sinId": "envy",
      "hp": 17,
      "atk": 4,
      "element": "Water",
      "taunt": false,
      "effect": "water_splash",
      "desc": "ยิงน้ำ 4 DMG และล้าง Burn บนเจ้าของ"
    },
    {
      "id": "demon_beelzebub",
      "name": "Beelzebub",
      "group": "demon",
      "sinId": "gluttony",
      "hp": 16,
      "atk": 3,
      "element": "Wood",
      "taunt": false,
      "effect": "plague_hit",
      "desc": "โจมตี 3 DMG + โอกาส 35% แปะ Plague และ +1 HP เจ้าของ"
    },
    {
      "id": "demon_satan",
      "name": "Satan",
      "group": "demon",
      "sinId": "wrath",
      "hp": 20,
      "atk": 5,
      "element": "Fire",
      "taunt": true,
      "effect": "burn_hit",
      "desc": "Taunt! โจมตีไฟ 5 DMG + Burn 45%"
    },
    {
      "id": "demon_belphegor",
      "name": "Belphegor",
      "group": "demon",
      "sinId": "sloth",
      "hp": 22,
      "atk": 2,
      "element": "Dark",
      "taunt": true,
      "effect": "heal_owner_2",
      "desc": "Taunt! กำแพงหลับไหล ฟื้นเจ้าของ +2 HP/เทิร์น"
    },
    {
      "id": "ts_divine_dogs",
      "name": "Divine Dogs: Totality",
      "group": "ten_shadows",
      "hp": 11,
      "atk": 4,
      "element": "Dark",
      "taunt": false,
      "effect": "bleed_hit",
      "desc": "สุนัขทมิฬ: โจมตี 4 DMG + Bleed 30%"
    },
    {
      "id": "ts_nue",
      "name": "Nue",
      "group": "ten_shadows",
      "hp": 10,
      "atk": 3,
      "element": "Lightning",
      "taunt": false,
      "effect": "shock_hit",
      "desc": "นกสายฟ้า: 3 DMG + Shock 35%"
    },
    {
      "id": "ts_toad",
      "name": "Toad",
      "group": "ten_shadows",
      "hp": 12,
      "atk": 2,
      "element": "Water",
      "taunt": true,
      "effect": "none",
      "desc": "กบยักษ์ Taunt: รับดาเมจแทนเจ้าของ"
    },
    {
      "id": "ts_great_serpent",
      "name": "Great Serpent",
      "group": "ten_shadows",
      "hp": 13,
      "atk": 4,
      "element": "Wood",
      "taunt": false,
      "effect": "poison_hit",
      "desc": "งูใหญ่: 4 DMG + Poison 45%"
    },
    {
      "id": "ts_rabbit_escape",
      "name": "Rabbit Escape",
      "group": "ten_shadows",
      "hp": 8,
      "atk": 1,
      "element": "Neutral",
      "taunt": true,
      "effect": "fog_aoe",
      "desc": "ฝูงกระต่าย Taunt: ป่วนเป้าติด Fog 30%"
    },
    {
      "id": "ts_max_elephant",
      "name": "Max Elephant",
      "group": "ten_shadows",
      "hp": 15,
      "atk": 4,
      "element": "Water",
      "taunt": true,
      "effect": "quench_burn",
      "desc": "ช้างน้ำ Taunt: 4 DMG น้ำ + ดับ Burn เจ้าของ"
    },
    {
      "id": "ts_round_deer",
      "name": "Round Deer",
      "group": "ten_shadows",
      "hp": 12,
      "atk": 1,
      "element": "Light",
      "taunt": false,
      "effect": "heal_owner_3",
      "desc": "กวางฟื้นฟู: ฮีลเจ้าของ +3 HP และล้างพิษ 25%"
    },
    {
      "id": "ts_piercing_ox",
      "name": "Piercing Ox",
      "group": "ten_shadows",
      "hp": 14,
      "atk": 5,
      "element": "Earth",
      "taunt": false,
      "effect": "none",
      "desc": "กระทิงพุ่งตรง: ตีแรง 5 DMG"
    },
    {
      "id": "ts_tiger_funeral",
      "name": "Tiger Funeral",
      "group": "ten_shadows",
      "hp": 13,
      "atk": 4,
      "element": "Fire",
      "taunt": false,
      "effect": "burn_hit",
      "desc": "พยัคฆ์: 4 DMG + Burn 30%"
    },
    {
      "id": "ts_mahoraga",
      "name": "Mahoraga (General)",
      "group": "ten_shadows",
      "hp": 26,
      "atk": 6,
      "element": "Soul",
      "taunt": true,
      "effect": "adapt_heal",
      "desc": "Taunt! ปรับตัวลดดาเมจซ้ำ + ฟื้น +2 HP/เทิร์น + 6 DMG วิญญาณ"
    },
    {
      "id": "eddie_shadow",
      "name": "Eddie Shadow Puppet",
      "group": "franchise",
      "pack": "gg",
      "hp": 12,
      "atk": 4,
      "element": "Dark",
      "taunt": false,
      "effect": "curse_hit",
      "desc": "ร่างเงาของ Zato-1 (เฉพาะ Summon!): 4 DMG มืด + Curse 25%"
    },
    {
      "id": "igris_shadow",
      "name": "Igris (Shadow Knight)",
      "group": "franchise",
      "pack": "solo_leveling",
      "hp": 18,
      "atk": 5,
      "element": "Soul",
      "taunt": true,
      "effect": "none",
      "desc": "อัศวินเงา Taunt! 5 DMG วิญญาณ ทนทานสูง"
    },
    {
      "id": "mimic_tear",
      "name": "Mimic Tear",
      "group": "franchise",
      "pack": "elden_souls",
      "hp": 16,
      "atk": 4,
      "element": "Neutral",
      "taunt": true,
      "effect": "copy_atk",
      "desc": "ร่างเงาก๊อปปี้พลังคุณ: Taunt + 4 DMG"
    },
    {
      "id": "eye_of_cthulhu",
      "name": "Eye of Cthulhu",
      "group": "franchise",
      "pack": "terraria",
      "hp": 16,
      "atk": 5,
      "element": "Blood",
      "taunt": false,
      "effect": "bleed_hit",
      "desc": "ลูกตาปีศาจ: 5 DMG โลหิต + Bleed 40%"
    },
    {
      "id": "moon_lord",
      "name": "Moon Lord (Mini-Aspect)",
      "group": "franchise",
      "pack": "terraria",
      "hp": 28,
      "atk": 7,
      "element": "Soul",
      "taunt": true,
      "effect": "soul_dot",
      "desc": "Taunt! เจ้าแห่งจันทรา 7 DMG วิญญาณ"
    },
    {
      "id": "pal_lamball",
      "name": "Lamball & Depresso",
      "group": "palworld",
      "pack": "palworld",
      "hp": 10,
      "atk": 2,
      "element": "Neutral",
      "taunt": true,
      "effect": "gold_1",
      "desc": "คู่หู Pal งานเหมือง: +$1/เทิร์น และ Taunt"
    },
    {
      "id": "pal_grizzbolt",
      "name": "Grizzbolt",
      "group": "palworld",
      "pack": "palworld",
      "hp": 16,
      "atk": 5,
      "element": "Lightning",
      "taunt": true,
      "effect": "shock_hit",
      "desc": "Taunt! ปืนกลสายฟ้า 5 DMG + Shock 35%"
    },
    {
      "id": "rayquaza",
      "name": "Rayquaza",
      "group": "pokemon",
      "pack": "pokemon",
      "hp": 24,
      "atk": 7,
      "element": "Light",
      "taunt": false,
      "effect": "pierce_hit",
      "desc": "Dragon Ascent! 7 DMG แสงทะลุเกราะ"
    },
    {
      "id": "pk_pikachu",
      "name": "Pikachu (Summon)",
      "group": "pokemon",
      "pack": "pokemon",
      "hp": 9,
      "atk": 3,
      "element": "Lightning",
      "taunt": false,
      "effect": "shock_hit",
      "desc": "ช็อตช่วยรบ 3 DMG + Shock 45%"
    },
    {
      "id": "pk_charizard",
      "name": "Charizard (Summon)",
      "group": "pokemon",
      "pack": "pokemon",
      "hp": 14,
      "atk": 4,
      "element": "Fire",
      "taunt": false,
      "effect": "burn_hit",
      "desc": "พ่นไฟ 4 DMG + Burn 40%"
    },
    {
      "id": "elf_slave",
      "name": "ทาสสาวเอลฟ์",
      "group": "core",
      "pack": "slop",
      "hp": 10,
      "atk": 2,
      "element": "Wood",
      "taunt": false,
      "effect": "heal_owner_2",
      "desc": "สายซัพพอร์ต (เฉพาะ Summon!): ฟื้นเจ้าของ +2 HP และ +$1/เทิร์น"
    },
    {
      "id": "pk_lucario",
      "name": "Lucario",
      "group": "pokemon",
      "pack": "pokemon",
      "hp": 13,
      "atk": 4,
      "element": "Light",
      "taunt": false,
      "effect": "none",
      "desc": "Aura Sphere! 4 DMG แสงแม่นยำ 100%"
    },
    {
      "id": "pk_gengar",
      "name": "Gengar",
      "group": "pokemon",
      "pack": "pokemon",
      "hp": 11,
      "atk": 3,
      "element": "Dark",
      "taunt": false,
      "effect": "curse_hit",
      "desc": "เงาหลอน 3 DMG + Curse 35%"
    },
    {
      "id": "hellhound",
      "name": "สุนัขเฝ้านรก",
      "group": "core",
      "hp": 12,
      "atk": 4,
      "element": "Fire",
      "taunt": true,
      "effect": "burn_hit",
      "desc": "Taunt! 4 DMG ไฟ"
    },
    {
      "id": "bone_guard",
      "name": "ทหารโครงกระดูก",
      "group": "core",
      "hp": 11,
      "atk": 2,
      "element": "Dark",
      "taunt": true,
      "effect": "none",
      "desc": "โล่กระดูก Taunt รับดาเมจแทน"
    },
    {
      "id": "tiny_fairy",
      "name": "ภูตแสงน้อย",
      "group": "core",
      "hp": 8,
      "atk": 1,
      "element": "Light",
      "taunt": false,
      "effect": "heal_owner_2",
      "desc": "ฟื้นเจ้าของ +2 HP/เทิร์น"
    },
    {
      "id": "imp_thief",
      "name": "อิมป์จอมขโมย",
      "group": "core",
      "hp": 9,
      "atk": 2,
      "element": "Dark",
      "taunt": false,
      "effect": "steal_gold_2",
      "desc": "ตี 2 DMG + แอบจก $2"
    },
    {
      "id": "iron_golem",
      "name": "โกเลมเหล็ก",
      "group": "core",
      "hp": 18,
      "atk": 3,
      "element": "Earth",
      "taunt": true,
      "effect": "none",
      "desc": "ปราการหิน Taunt HP สูง"
    },
    {
      "id": "blood_bat",
      "name": "ค้างคาวดูดโลหิต",
      "group": "core",
      "hp": 9,
      "atk": 3,
      "element": "Blood",
      "taunt": false,
      "effect": "lifesteal_1",
      "desc": "ตี 3 DMG และฮีลเจ้าของ +2 HP"
    }
  ],
  "evos": {
    "tusk": {
      "baseCardId": "jojo_tusk_act1",
      "stages": [
        {
          "stage": 1,
          "name": "Tusk ACT 1",
          "atk": 4,
          "element": "Neutral",
          "status": null,
          "desc": "เล็บหมุนพื้นฐาน (ใช้ครบ 2 ครั้งหรือ Spin >= 2 → ACT 2)"
        },
        {
          "stage": 2,
          "name": "Tusk ACT 2",
          "atk": 7,
          "element": "Earth",
          "pierceDef": 2,
          "status": "bleed",
          "desc": "รูลูกหมุนติดตาม! 7 DMG เจาะ DEF -2"
        },
        {
          "stage": 3,
          "name": "Tusk ACT 3",
          "atk": 10,
          "element": "Soul",
          "pierceDef": 3,
          "dodgeNext": true,
          "desc": "ทะลุมิติ! 10 DMG + หลบการโจมตี 1 ครั้ง"
        },
        {
          "stage": 4,
          "name": "Tusk ACT 4",
          "atk": 16,
          "element": "Soul",
          "piercePct": 0.75,
          "status": "spin_lock",
          "desc": "Infinite Rotation! 16 DMG ทะลุเกราะ 75% + Spin Lock!"
        }
      ]
    },
    "magikarp": {
      "baseCardId": "pk_magikarp",
      "stages": [
        {
          "stage": 1,
          "name": "Magikarp (Splash)",
          "atk": 1,
          "element": "Water",
          "status": null,
          "desc": "ดิ้นพราดๆ... (ใช้ 2 ครั้ง หรือโดนตี >= 8 DMG → Gyarados!)"
        },
        {
          "stage": 2,
          "name": "Gyarados (Hyper Beam)",
          "atk": 14,
          "element": "Water",
          "piercePct": 0.35,
          "status": "exhaust",
          "desc": "วิวัฒนาการแล้ว!! ยิง Hyper Beam 14 DMG ทะลุเกราะ 35%"
        }
      ]
    }
  },
  "forms": [
    {
      "id": "form_sympho_ignite",
      "name": "Symphogear: X-Drive Mode",
      "tag": "sympho",
      "req": 2,
      "atkBonus": 2,
      "defBonus": 2,
      "mpRegen": 1,
      "desc": "เล่นการ์ด Symphogear ≥ 2 ใบ: +2 ATK / +2 DEF / +1 MP ต่อเทิร์น"
    },
    {
      "id": "form_fate_king",
      "name": "Heroic Spirit: King of Heroes",
      "tag": "fate",
      "req": 2,
      "atkBonus": 3,
      "defBonus": 1,
      "desc": "เล่นการ์ด Fate ≥ 2 ใบ: +3 ATK / +1 DEF"
    },
    {
      "id": "form_jojo_requiem",
      "name": "Stand: Requiem Awakened",
      "tag": "jojo",
      "req": 2,
      "atkBonus": 2,
      "defBonus": 3,
      "desc": "เล่นการ์ด JoJo ≥ 2 ใบ: +2 ATK / +3 DEF"
    },
    {
      "id": "form_jjk_special",
      "name": "Special Grade Sorcerer",
      "tag": "jjk",
      "req": 2,
      "atkBonus": 3,
      "mpRegen": 1,
      "desc": "เล่นการ์ด JJK ≥ 2 ใบ: +3 ATK และ +1 MP/เทิร์น"
    },
    {
      "id": "form_pm_black_silence",
      "name": "The Black Silence",
      "tag": "pm",
      "req": 2,
      "atkBonus": 3,
      "defBonus": 2,
      "desc": "เล่นการ์ด Project Moon ≥ 2 ใบ: +3 ATK / +2 DEF"
    },
    {
      "id": "form_dmc_sin_dt",
      "name": "Sin Devil Trigger",
      "tag": "dmc",
      "req": 2,
      "atkBonus": 4,
      "healRegen": 2,
      "desc": "เล่นการ์ด DMC ≥ 2 ใบ: +4 ATK / +2 HP ต่อเทิร์น"
    },
    {
      "id": "form_hellsing_alucard",
      "name": "Alucard Cromwell (Level 0)",
      "tag": "hellsing",
      "req": 1,
      "atkBonus": 3,
      "lifestealBonus": 0.25,
      "desc": "เล่นการ์ด Hellsing: +3 ATK และดูดเลือดเพิ่ม +25%"
    },
    {
      "id": "form_madoka_goddess",
      "name": "Ultimate Madoka",
      "tag": "madoka",
      "req": 2,
      "defBonus": 3,
      "healRegen": 3,
      "desc": "เล่นการ์ด Madoka ≥ 2 ใบ: +3 DEF / +3 HP ต่อเทิร์น"
    },
    {
      "id": "form_toaru_level6",
      "name": "Level 6 Shift",
      "tag": "toaru",
      "req": 2,
      "atkBonus": 3,
      "mpRegen": 2,
      "desc": "เล่นการ์ด Toaru ≥ 2 ใบ: +3 ATK / +2 MP ต่อเทิร์น"
    },
    {
      "id": "form_touhou_incident",
      "name": "Incident Resolver",
      "tag": "touhou",
      "req": 2,
      "atkBonus": 2,
      "defBonus": 2,
      "mpRegen": 1,
      "desc": "เล่นการ์ด Touhou ≥ 2 ใบ: +2 ATK / +2 DEF / +1 MP"
    },
    {
      "id": "form_db_ssj_blue",
      "name": "Super Saiyan Blue",
      "tag": "db",
      "req": 2,
      "atkBonus": 4,
      "defBonus": 2,
      "desc": "เล่นการ์ด Dragon Ball ≥ 2 ใบ: +4 ATK / +2 DEF"
    },
    {
      "id": "form_sin_pride",
      "name": "Lucifer: Morning Star",
      "sinId": "pride",
      "req": 0,
      "atkBonus": 4,
      "defBonus": 3,
      "desc": "ร่างปลุกบาป Pride (2 เทิร์น)"
    },
    {
      "id": "form_sin_greed",
      "name": "Mammon: Golden Vault",
      "sinId": "greed",
      "req": 0,
      "atkBonus": 2,
      "defBonus": 2,
      "desc": "ร่างปลุกบาป Greed (2 เทิร์น)"
    },
    {
      "id": "form_sin_lust",
      "name": "Asmodeus: Velvet Dominion",
      "sinId": "lust",
      "req": 0,
      "atkBonus": 3,
      "lifestealBonus": 0.3,
      "desc": "ร่างปลุกบาป Lust (2 เทิร์น)"
    },
    {
      "id": "form_sin_envy",
      "name": "Leviathan: Abyssal Mirror",
      "sinId": "envy",
      "req": 0,
      "atkBonus": 2,
      "defBonus": 2,
      "desc": "ร่างปลุกบาป Envy (2 เทิร์น)"
    },
    {
      "id": "form_sin_gluttony",
      "name": "Beelzebub: Feast of Flies",
      "sinId": "gluttony",
      "req": 0,
      "healRegen": 3,
      "mpRegen": 2,
      "desc": "ร่างปลุกบาป Gluttony (2 เทิร์น)"
    },
    {
      "id": "form_sin_wrath",
      "name": "Satan: Hellfire Sovereign",
      "sinId": "wrath",
      "req": 0,
      "atkBonus": 5,
      "desc": "ร่างปลุกบาป Wrath (2 เทิร์น)"
    },
    {
      "id": "form_sin_sloth",
      "name": "Belphegor: Slumber Citadel",
      "sinId": "sloth",
      "req": 0,
      "defBonus": 4,
      "healRegen": 4,
      "desc": "ร่างปลุกบาป Sloth (2 เทิร์น)"
    }
  ]
};
