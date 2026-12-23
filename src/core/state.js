import { BASE_RULES } from '../data/rules.js';
import { loadSettings } from './storage.js';

export function createInitialPlayer(id, name, isBot = false, avatar = 'ค') {
  return {
    id,
    name,
    isBot,
    avatar,
    hp: BASE_RULES.startHp,
    maxHp: BASE_RULES.maxHp,
    mp: BASE_RULES.startMp,
    maxMp: BASE_RULES.maxMp,
    soul: BASE_RULES.startSoul,
    maxSoul: BASE_RULES.maxSoul,
    gp: BASE_RULES.startGp,
    hand: [],
    statuses: [],
    summons: [],
    summonSlots: 2,
    form: null,
    deathType: null, // null | 'hp' | 'soul'
    alive: true
  };
}

export function createInitialState() {
  const saved = loadSettings({
    handSize: BASE_RULES.handLimit,
    sfxEnabled: true,
    botDelayMs: 700,
    playersSide: 'left'
  });

  return {
    round: 1,
    turn: 1,
    phase: 'SELECT', // SELECT | RESOLVE | SHOP | ENCOUNTER | SINS | ENDED
    activePlayerIndex: 0,
    targetPlayerId: 'botA',
    arenaMode: null, // null | 'shop' | 'encounter' | 'sins'
    field: {
      id: 'normal',
      name: 'สนามปกติ',
      timeOfDay: 'day',
      fog: false,
      domain: null
    },
    selection: {
      attackerCards: [], // array of hand index
      defenderCards: []
    },
    lastExchange: null,
    players: [
      createInitialPlayer('player', 'คุณ', false, 'ค'),
      createInitialPlayer('botA', 'บอท A', true, 'A'),
      createInitialPlayer('botB', 'บอท B', true, 'B'),
      createInitialPlayer('botC', 'บอท C', true, 'C')
    ],
    ui: {
      playersSide: saved.playersSide || 'left',
      handFilter: 'all',
      hoveredCardId: null,
      pinnedCardId: null,
      activeInfoTab: 'card',
      modal: null // null | 'bible' | 'settings'
    },
    customArt: {},
    logs: [],
    settings: {
      handSize: saved.handSize || BASE_RULES.handLimit,
      sfxEnabled: saved.sfxEnabled !== false,
      botDelayMs: saved.botDelayMs || 700
    }
  };
}

export let gameState = createInitialState();

export function resetState() {
  const ui = { ...gameState.ui, hoveredCardId: null, pinnedCardId: null, modal: null };
  const settings = { ...gameState.settings };
  const customArt = { ...gameState.customArt };
  gameState = createInitialState();
  gameState.ui = ui;
  gameState.settings = settings;
  gameState.customArt = customArt;
  return gameState;
}
