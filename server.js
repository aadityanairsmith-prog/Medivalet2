
-
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'db.json');

app.use(express.json());

// ================= GAME DATA =================

const RARITIES = {
  Common:    { color: '#78909c', order: 1 },
  Uncommon:  { color: '#2e7d32', order: 2 },
  Rare:      { color: '#1565c0', order: 3 },
  Epic:      { color: '#c62828', order: 4 },
  Legendary: { color: '#ef6c00', order: 5 },
  Chroma:    { color: '#d81b60', order: 6 },
  Mystical:  { color: '#6a1b9a', order: 7 }
};

const BADGES = {
  owner:     { id: 'owner', name: 'Owner', icon: '👑', color: '#f5b935', text: '#2b1d04' },
  mod:       { id: 'mod', name: 'Guardian', icon: '🛡️', color: '#d32f2f', text: '#fff' },
  vip:       { id: 'vip', name: 'Royal VIP', icon: '💎', color: '#00acc1', text: '#fff' },
  champion:  { id: 'champion', name: 'King Slayer', icon: '🏆', color: '#ef6c00', text: '#fff' },
  collector: { id: 'collector', name: 'Collector', icon: '🎴', color: '#2e7d32', text: '#fff' },
  founder:   { id: 'founder', name: 'Founder', icon: '⭐', color: '#8e24aa', text: '#fff' },
  tycoon:    { id: 'tycoon', name: 'Tycoon', icon: '🪙', color: '#fbc02d', text: '#2b1d04' },
  tester:    { id: 'tester', name: 'Tester', icon: '🧪', color: '#1e88e5', text: '#fff' }
};

const OWNER_KEY = 'parota12';

const MEDIVALS = {
  // Starter & Legacy Medivals (kept so existing saves never break)
  peasant:      { id: 'peasant', name: 'Village Farmer', emoji: '👨‍🌾', rarity: 'Common', sellValue: 5, lore: 'Works the royal fields from dawn till dusk.' },
  baker:        { id: 'baker', name: 'Royal Baker', emoji: '🥖', rarity: 'Common', sellValue: 5, lore: 'Bakes loaves tough enough to double as shields.' },
  blacksmith:   { id: 'blacksmith', name: 'Iron Blacksmith', emoji: '⚒️', rarity: 'Uncommon', sellValue: 12, lore: 'Forges blades for the castle garrison.' },
  bard:         { id: 'bard', name: 'Wandering Bard', emoji: '🪕', rarity: 'Rare', sellValue: 25, lore: 'Knows every ballad across seven kingdoms.' },
  knight:       { id: 'knight', name: 'Silver Knight', emoji: '🛡️', rarity: 'Epic', sellValue: 60, lore: 'Sworn defender of the Stone Citadel.' },
  king:         { id: 'king', name: 'King Arthur', emoji: '👑', rarity: 'Legendary', sellValue: 200, lore: 'Wielder of the legendary sword of Camelot.' },
  golden_crown: { id: 'golden_crown', name: 'Gilded Crown', emoji: '✨', rarity: 'Chroma', sellValue: 800, lore: 'Shimmers with the light of a thousand suns.' },

  // Ancient India Pack
  chariot_scout:  { id: 'chariot_scout', name: 'Chariot Scout', emoji: '🐎', rarity: 'Common', sellValue: 6, lore: 'Races across the Indus valley at sunrise.' },
  spice_merchant: { id: 'spice_merchant', name: 'Spice Merchant', emoji: '🌶️', rarity: 'Common', sellValue: 6, lore: 'Trades cardamom, saffron, and fine silk.' },
  yoga_sage:      { id: 'yoga_sage', name: 'Forest Sage', emoji: '🧘', rarity: 'Uncommon', sellValue: 14, lore: 'Meditates beside ancient sacred banyan trees.' },
  war_elephant:   { id: 'war_elephant', name: 'War Elephant', emoji: '🐘', rarity: 'Rare', sellValue: 35, lore: 'Armored giant of ancient royal armies.' },
  chakra_warrior: { id: 'chakra_warrior', name: 'Chakra Warrior', emoji: '🌀', rarity: 'Epic', sellValue: 85, lore: 'Wields spinning steel rings with deadly precision.' },
  chandragupta:   { id: 'chandragupta', name: 'Emperor Chandragupta', emoji: '👑', rarity: 'Legendary', sellValue: 280, lore: 'Unifier of the mighty Mauryan Empire.' },
  lotus_crown:    { id: 'lotus_crown', name: 'Sacred Lotus', emoji: '🪷', rarity: 'Chroma', sellValue: 1100, lore: 'Radiates golden wisdom across the Ganges.' },

  // Defense Pack
  hammer:    { id: 'hammer', name: 'Hammer', emoji: '🔨', rarity: 'Uncommon', sellValue: 18, lore: 'Crushes heavy shields and castle doors.' },
  spear:     { id: 'spear', name: 'Spear', emoji: '🔱', rarity: 'Uncommon', sellValue: 18, lore: 'Long iron-tipped shaft used to hold castle walls.' },
  bow_arrow: { id: 'bow_arrow', name: 'Bow & Arrow', emoji: '🏹', rarity: 'Uncommon', sellValue: 18, lore: 'Strikes invaders from atop the highest watchtower.' },
  knife:     { id: 'knife', name: 'Knife', emoji: '🔪', rarity: 'Rare', sellValue: 45, lore: 'Swift hidden blade carried by royal scouts.' },
  sword:     { id: 'sword', name: 'Sword', emoji: '⚔️', rarity: 'Epic', sellValue: 130, lore: 'Balanced steel forged for frontline knights.' },
  catana:    { id: 'catana', name: 'Catana', emoji: '🗡️', rarity: 'Legendary', sellValue: 450, lore: 'Razor-sharp curved blade of master duelists.' },
  cannon:    { id: 'cannon', name: 'Cannon', emoji: '💣', rarity: 'Chroma', sellValue: 1600, lore: 'Thundering siege artillery that shakes fortress walls!' },

  // Roman Legion Pack
  legionary:  { id: 'legionary', name: 'Roman Legionary', emoji: '⚔️', rarity: 'Common', sellValue: 8, lore: 'Marches twenty miles a day in full armor.' },
  gladiator:  { id: 'gladiator', name: 'Arena Gladiator', emoji: '🏛️', rarity: 'Uncommon', sellValue: 15, lore: 'Champion of the Colosseum sands.' },
  charioteer: { id: 'charioteer', name: 'Charioteer', emoji: '🐎', rarity: 'Rare', sellValue: 35, lore: 'Unmatched speed around the Circus Maximus.' },
  senator:    { id: 'senator', name: 'Roman Senator', emoji: '📜', rarity: 'Epic', sellValue: 80, lore: 'Commands the laws and decrees of the Republic.' },
  centurion:  { id: 'centurion', name: 'Iron Centurion', emoji: '🪖', rarity: 'Epic', sellValue: 95, lore: 'Leads eighty soldiers into any storm.' },
  caesar:     { id: 'caesar', name: 'Julius Caesar', emoji: '🌿', rarity: 'Legendary', sellValue: 300, lore: 'Came, saw, and conquered.' },
  aquila:     { id: 'aquila', name: 'Imperial Aquila', emoji: '🦅', rarity: 'Chroma', sellValue: 1000, lore: 'The sacred golden eagle standard of Rome.' },

  // Ancient Egypt Pack
  scribe:    { id: 'scribe', name: 'Temple Scribe', emoji: '🪶', rarity: 'Common', sellValue: 10, lore: 'Records royal decrees in sacred hieroglyphs.' },
  mummy:     { id: 'mummy', name: 'Tomb Mummy', emoji: '🏺', rarity: 'Uncommon', sellValue: 18, lore: 'Awakens when treasure hunters draw near.' },
  sphinx:    { id: 'sphinx', name: 'Great Sphinx', emoji: '🦁', rarity: 'Rare', sellValue: 40, lore: 'Guards the pyramids with ancient riddles.' },
  anubis:    { id: 'anubis', name: 'Jackal Anubis', emoji: '🐺', rarity: 'Epic', sellValue: 100, lore: 'Guardian of scales and ancient tombs.' },
  pharaoh:   { id: 'pharaoh', name: 'Pharaoh Khufu', emoji: '🔱', rarity: 'Legendary', sellValue: 320, lore: 'Builder of the Great Pyramid of Giza.' },
  cleopatra: { id: 'cleopatra', name: 'Queen Cleopatra', emoji: '🐍', rarity: 'Legendary', sellValue: 400, lore: 'Master diplomat of the Nile.' },
  scarab:    { id: 'scarab', name: 'Sun Scarab', emoji: '🪲', rarity: 'Chroma', sellValue: 1200, lore: 'Carries the golden essence of Ra.' },

  // Greek Odyssey Pack
  hoplite:       { id: 'hoplite', name: 'Spartan Hoplite', emoji: '🛡️', rarity: 'Common', sellValue: 10, lore: 'Never breaks formation in the phalanx.' },
  minotaur:      { id: 'minotaur', name: 'Labyrinth Minotaur', emoji: '🐂', rarity: 'Uncommon', sellValue: 20, lore: 'Guards the twisting halls of Crete.' },
  pegasus:       { id: 'pegasus', name: 'Winged Pegasus', emoji: '🪽', rarity: 'Rare', sellValue: 45, lore: 'Soars above Mount Olympus at dawn.' },
  medusa:        { id: 'medusa', name: 'Gorgon Medusa', emoji: '🐍', rarity: 'Epic', sellValue: 110, lore: 'One glance turns foolish heroes into stone.' },
  athena:        { id: 'athena', name: 'Goddess Athena', emoji: '🦉', rarity: 'Legendary', sellValue: 350, lore: 'Patron of wisdom and tactical victory.' },
  zeus:          { id: 'zeus', name: 'Lord Zeus', emoji: '⚡', rarity: 'Legendary', sellValue: 450, lore: 'Hurls thunderbolts from the highest peak.' },
  golden_fleece: { id: 'golden_fleece', name: 'Golden Fleece', emoji: '🐑', rarity: 'Chroma', sellValue: 1300, lore: 'Prized relic sought by the Argonauts.' },

  // King's Pack
  squire:           { id: 'squire', name: 'Royal Squire', emoji: '🗡️', rarity: 'Common', sellValue: 14, lore: 'Polishes crowns and guards the throne room doors.' },
  duke:             { id: 'duke', name: 'Noble Duke', emoji: '🎩', rarity: 'Uncommon', sellValue: 26, lore: 'Collects taxes across three grand provinces.' },
  shogun:           { id: 'shogun', name: 'Iron Shogun', emoji: '⛩️', rarity: 'Rare', sellValue: 65, lore: 'Supreme military ruler of the eastern islands.' },
  sultan:           { id: 'sultan', name: 'Desert Sultan', emoji: '🕌', rarity: 'Rare', sellValue: 70, lore: 'Commands vast caravans of spice and silk.' },
  maharaja:         { id: 'maharaja', name: 'Grand Maharaja', emoji: '🐘', rarity: 'Epic', sellValue: 160, lore: 'Rides atop armored elephants draped in rubies.' },
  high_king:        { id: 'high_king', name: 'High King', emoji: '👑', rarity: 'Epic', sellValue: 185, lore: 'Crowned sovereign of the seven united realms.' },
  emperor:          { id: 'emperor', name: 'Grand Emperor', emoji: '🦁', rarity: 'Legendary', sellValue: 480, lore: 'Rules an empire stretching from sea to sea.' },
  empress:          { id: 'empress', name: 'Empress Aurelia', emoji: '💎', rarity: 'Legendary', sellValue: 600, lore: 'Outsmarts rival courts with sapphire grace.' },
  sovereign_chroma: { id: 'sovereign_chroma', name: 'Eternal Sovereign', emoji: '🌟', rarity: 'Chroma', sellValue: 1800, lore: 'The radiant spirit of every ancient throne.' },

  // Myth & Dragon Pack
  goblin:         { id: 'goblin', name: 'Cave Goblin', emoji: '👺', rarity: 'Common', sellValue: 15, lore: 'Hoards shiny coins beneath mountain bridges.' },
  unicorn:        { id: 'unicorn', name: 'Sacred Unicorn', emoji: '🦄', rarity: 'Uncommon', sellValue: 28, lore: 'Roams only the purest enchanted forests.' },
  wizard:         { id: 'wizard', name: 'Archmage Merlin', emoji: '🧙', rarity: 'Rare', sellValue: 75, lore: 'Keeps ancient starlight bottled in his tower.' },
  paladin:        { id: 'paladin', name: 'Holy Paladin', emoji: '⚡', rarity: 'Epic', sellValue: 170, lore: 'Strikes down darkness with thunderous zeal.' },
  dragon:         { id: 'dragon', name: 'Crimson Dragon', emoji: '🐉', rarity: 'Legendary', sellValue: 500, lore: 'Slumbers atop mountains of ancient gold.' },
  phoenix:        { id: 'phoenix', name: 'Solar Phoenix', emoji: '🔥', rarity: 'Legendary', sellValue: 650, lore: 'Reborn from embers every century.' },
  celestial_wyrm: { id: 'celestial_wyrm', name: 'Celestial Wyrm', emoji: '🌌', rarity: 'Chroma', sellValue: 2000, lore: 'Woven from constellations above medieval skies.' },

  // Twilight Merchant Exclusives
  twilight_templar: { id: 'twilight_templar', name: 'Twilight Templar', emoji: '🌑', rarity: 'Mystical', sellValue: 2200, lore: 'Crafted only inside the Twilight Bazaar.' },
  obsidian_pharaoh: { id: 'obsidian_pharaoh', name: 'Obsidian Pharaoh', emoji: '💠', rarity: 'Mystical', sellValue: 2600, lore: 'Ruler of the midnight sands.' },
  chrono_owl:       { id: 'chrono_owl', name: 'Oracle of Delphi', emoji: '🦉', rarity: 'Mystical', sellValue: 3000, lore: 'Sees every era from bronze to iron.' },
  astral_maharaja:  { id: 'astral_maharaja', name: 'Astral Maharaja', emoji: '🪷', rarity: 'Mystical', sellValue: 3800, lore: 'Ascended monarch of the celestial court.' }
};

const PACKS = [
  {
    id: 'india_pack', name: 'Ancient India Pack', cost: 25, icon: '🪷',
    c1: '#ff9800', c2: '#bf360c', trim: '#7f1d00',
    pool: [
      { id: 'chariot_scout', weight: 38 }, { id: 'spice_merchant', weight: 30 },
      { id: 'yoga_sage', weight: 18 }, { id: 'war_elephant', weight: 9 },
      { id: 'chakra_warrior', weight: 3.8 }, { id: 'chandragupta', weight: 1 }, { id: 'lotus_crown', weight: 0.2 }
    ]
  },
  {
    id: 'defense_pack', name: 'Defense Pack', cost: 50, icon: '🛡️',
    c1: '#607d8b', c2: '#263238', trim: '#171f24',
    pool: [
      { id: 'hammer', weight: 24 }, { id: 'spear', weight: 20 }, { id: 'bow_arrow', weight: 20 },
      { id: 'knife', weight: 18 }, { id: 'sword', weight: 12 }, { id: 'catana', weight: 5 }, { id: 'cannon', weight: 1 }
    ]
  },
  { id: 'roman_pack', name: 'Roman Legion Pack', cost: 35, icon: '🏛️', c1: '#ef5350', c2: '#8e1b1b', trim: '#631111', pool: [{ id: 'legionary', weight: 38 }, { id: 'gladiator', weight: 30 }, { id: 'charioteer', weight: 19 }, { id: 'senator', weight: 9 }, { id: 'centurion', weight: 3 }, { id: 'caesar', weight: 0.85 }, { id: 'aquila', weight: 0.15 }] },
  { id: 'egypt_pack', name: 'Ancient Egypt Pack', cost: 40, icon: '🐪', c1: '#ffca28', c2: '#b26a00', trim: '#7a4600', pool: [{ id: 'scribe', weight: 38 }, { id: 'mummy', weight: 30 }, { id: 'sphinx', weight: 18 }, { id: 'anubis', weight: 10 }, { id: 'pharaoh', weight: 3.2 }, { id: 'cleopatra', weight: 0.65 }, { id: 'scarab', weight: 0.15 }] },
  { id: 'greek_pack', name: 'Greek Odyssey Pack', cost: 45, icon: '🏺', c1: '#29b6f6', c2: '#01579b', trim: '#013a6b', pool: [{ id: 'hoplite', weight: 38 }, { id: 'minotaur', weight: 28 }, { id: 'pegasus', weight: 20 }, { id: 'medusa', weight: 9 }, { id: 'athena', weight: 4.2 }, { id: 'zeus', weight: 0.65 }, { id: 'golden_fleece', weight: 0.15 }] },
  { id: 'kings_pack', name: "King's Pack", cost: 60, icon: '👑', c1: '#ec407a', c2: '#7b1fa2', trim: '#4a0d66', pool: [{ id: 'squire', weight: 32 }, { id: 'duke', weight: 26 }, { id: 'shogun', weight: 18 }, { id: 'sultan', weight: 11 }, { id: 'maharaja', weight: 7 }, { id: 'high_king', weight: 3.8 }, { id: 'emperor', weight: 1.5 }, { id: 'empress', weight: 0.5 }, { id: 'sovereign_chroma', weight: 0.2 }] },
  { id: 'myth_pack', name: 'Myth & Dragon Pack', cost: 75, icon: '🐉', c1: '#7e57c2', c2: '#311b92', trim: '#1d0e5e', pool: [{ id: 'goblin', weight: 34 }, { id: 'unicorn', weight: 28 }, { id: 'wizard', weight: 20 }, { id: 'paladin', weight: 11 }, { id: 'dragon', weight: 5 }, { id: 'phoenix', weight: 1.6 }, { id: 'celestial_wyrm', weight: 0.4 }] }
];

const TWILIGHT_TRADES = [
  { id: 'craft_templar', rewardId: 'twilight_templar', goldCost: 250, ingredients: [{ id: 'knight', qty: 2 }, { id: 'paladin', qty: 1 }] },
  { id: 'craft_obsidian', rewardId: 'obsidian_pharaoh', goldCost: 300, ingredients: [{ id: 'anubis', qty: 2 }, { id: 'pharaoh', qty: 1 }] },
  { id: 'craft_oracle', rewardId: 'chrono_owl', goldCost: 500, ingredients: [{ id: 'wizard', qty: 1 }, { id: 'senator', qty: 1 }, { id: 'scribe', qty: 2 }] },
  { id: 'craft_maharaja', rewardId: 'astral_maharaja', goldCost: 600, ingredients: [{ id: 'maharaja', qty: 2 }, { id: 'emperor', qty: 1 }] }
];

const CASTLE_REWARDS = [35, 50, 70, 90, 200];

const QUESTIONS = [
  { q: 'Which river was the lifeblood of Ancient Egyptian civilization?', opts: ['Tigris', 'Nile', 'Danube', 'Indus'], a: 1 },
  { q: 'Who was the first Emperor of Rome?', opts: ['Julius Caesar', 'Nero', 'Augustus', 'Constantine'], a: 2 },
  { q: 'What medieval siege weapon used a counterweight to hurl massive stones?', opts: ['Trebuchet', 'Longbow', 'Halberd', 'Cuirass'], a: 0 },
  { q: 'Which ancient Greek city-state was famous for its warrior society?', opts: ['Athens', 'Corinth', 'Sparta', 'Thebes'], a: 2 },
  { q: 'What writing material did Ancient Egyptians craft from Nile reeds?', opts: ['Parchment', 'Papyrus', 'Vellum', 'Clay Tablets'], a: 1 },
  { q: 'In feudal Europe, what was the land granted by a lord to a vassal called?', opts: ['Fief', 'Guild', 'Tithe', 'Moat'], a: 0 },
  { q: 'Which Seven Wonder of the Ancient World stood in Giza?', opts: ['Hanging Gardens', 'Colossus of Rhodes', 'Great Pyramid', 'Lighthouse of Alexandria'], a: 2 },
  { q: 'What was the name of King Arthur’s legendary castle?', opts: ['Tintagel', 'Camelot', 'Winchester', 'Avalon'], a: 1 },
  { q: 'Which ancient trade route connected China with the Mediterranean?', opts: ['Amber Road', 'Silk Road', 'Spice Trail', 'Salt Way'], a: 1 },
  { q: 'Who was the Carthaginian general who crossed the Alps with war elephants?', opts: ['Hannibal', 'Scipio', 'Cyrus', 'Darius'], a: 0 },
  { q: 'In medieval knights’ armor, what protected the head?', opts: ['Greave', 'Gauntlet', 'Helm', 'Pauldron'], a: 2 },
  { q: 'Which ancient empire built Machu Picchu in the Andes?', opts: ['Maya', 'Aztec', 'Inca', 'Olmec'], a: 2 },
  { q: 'What document did King John sign in 1215 limiting royal power?', opts: ['Domesday Book', 'Magna Carta', 'Code of Hammurabi', 'Twelve Tables'], a: 1 },
  { q: 'Which Greek god was the ruler of Mount Olympus?', opts: ['Poseidon', 'Apollo', 'Zeus', 'Hades'], a: 2 },
  { q: 'What was the large central tower of a medieval castle called?', opts: ['Keep', 'Drawbridge', 'Portcullis', 'Turret'], a: 0 },
  { q: 'Which Norse explorers reached North America around the year 1000 AD?', opts: ['Saxons', 'Vikings', 'Franks', 'Visigoths'], a: 1 },
  { q: 'What ancient Mesopotamian writing system used wedge-shaped marks?', opts: ['Hieroglyphics', 'Runes', 'Cuneiform', 'Linear B'], a: 2 },
  { q: 'Who led the French army to victory at Orléans in 1429?', opts: ['Joan of Arc', 'Eleanor of Aquitaine', 'Charlemagne', 'Charles Martel'], a: 0 },
  { q: 'Which Roman structure hosted gladiator contests?', opts: ['Pantheon', 'Colosseum', 'Forum', 'Aqueduct'], a: 1 },
  { q: 'What title meant "Great King" in ancient India?', opts: ['Shogun', 'Maharaja', 'Tsar', 'Pharaoh'], a: 1 },
  { q: 'Who was the Macedonian king who conquered Persia by age 30?', opts: ['Leonidas', 'Pericles', 'Alexander the Great', 'Philip II'], a: 2 },
  { q: 'In medieval times, what was an organization of craftsmen or merchants called?', opts: ['Guild', 'Manor', 'Monastery', 'Crusade'], a: 0 },
  { q: 'Which Egyptian pharaoh’s intact tomb was discovered in 1922?', opts: ['Ramses II', 'Tutankhamun', 'Akhenaten', 'Cleopatra'], a: 1 },
  { q: 'What mythical creature has the body of a lion and the head of a human?', opts: ['Griffin', 'Minotaur', 'Sphinx', 'Chimera'], a: 2 }
];

function ensureOwnerBadge(userKey, user) {
  if (!Array.isArray(user.badges)) user.badges = [];
  if (userKey === OWNER_KEY && !user.badges.includes('owner')) {
    user.badges.unshift('owner');
  }
}

function createInitialDB() {
  return {
    secret: crypto.randomBytes(32).toString('hex'),
    nextListingId: 1,
    users: {},
    bazaar: [],
    chat: [{ id: 'sys-init', type: 'system', text: '🏰 Welcome to Medivalet! Pass all 5 Castle Run levels to reach the King!', ts: Date.now() }]
  };
}

let db;
try {
  if (fs.existsSync(DB_PATH)) {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (!Array.isArray(db.chat)) db.chat = [];
    if (!Array.isArray(db.bazaar)) db.bazaar = [];
    if (!db.users) db.users = {};
    for (const [k, u] of Object.entries(db.users)) ensureOwnerBadge(k, u);
  } else {
    db = createInitialDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  }
} catch { db = createInitialDB(); }

function saveDB() {
  const tmpPath = DB_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2));
  fs.renameSync(tmpPath, DB_PATH);
}

const questSessions = new Map();
const castleRuns = new Map();
const chatCooldowns = new Map();
const chatClients = new Set();

function sendSSE(res, event, data) { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }
function broadcastChatEvent(event, data) { for (const c of chatClients) { try { sendSSE(c.res, event, data); } catch { chatClients.delete(c); } } }
function pushChatMessage(msg) { db.chat.push(msg); if (db.chat.length > 50) db.chat = db.chat.slice(-50); saveDB(); broadcastChatEvent('message', msg); }
function broadcastSystemChat(text) { pushChatMessage({ id: crypto.randomBytes(8).toString('hex'), type: 'system', text, ts: Date.now() }); }
setInterval(() => { for (const c of chatClients) { try { c.res.write(':ping\n\n'); } catch { chatClients.delete(c); } } }, 20000);

function hashPassword(password) { const salt = crypto.randomBytes(16).toString('hex'); return `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`; }
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, key] = stored.split(':');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(crypto.scryptSync(password, salt, 64).toString('hex'), 'hex'));
}
function createToken(userKey) {
  const payload = Buffer.from(JSON.stringify({ u: userKey, iat: Date.now() })).toString('base64url');
  return `${payload}.${crypto.createHmac('sha256', db.secret).update(payload).digest('base64url')}`;
}
function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', db.secret).update(payload).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try { const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); return db.users[data.u] ? data.u : null; } catch { return null; }
}
function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '', token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  const userKey = verifyToken(token);
  if (!userKey) return res.status(401).json({ error: 'Please sign in first!' });
  req.userKey = userKey; req.user = db.users[userKey]; ensureOwnerBadge(userKey, req.user); req.user.lastSeen = Date.now(); next();
}
function sanitizeUser(u) {
  return {
    username: u.username, gold: u.gold, avatar: u.avatar, inventory: u.inventory,
    lastHourlyClaim: u.lastHourlyClaim, hourlyStreak: u.hourlyStreak,
    kingWins: u.kingWins || 0, badges: u.badges || [], isOwner: u.username.toLowerCase() === OWNER_KEY
  };
}

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Medivalet — Ancient Kingdom Collectibles & Castle Run</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Fredoka:wght@400;500;600;700&family=Titan+One&display=swap" rel="stylesheet">
  <style>
    :root { --bg-dark:#161224; --bg-panel:#221c38; --bg-card:#2c2447; --gold:#f5b935; --gold-dark:#b97d10; --crimson:#d32f2f; --royal-blue:#1e88e5; --emerald:#2e7d32; --amethyst:#8e24aa; --text:#f7f3e9; --muted:#b5adc9; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Fredoka',system-ui,sans-serif; background:radial-gradient(circle at top,#281f47 0%,var(--bg-dark) 65%); color:var(--text); min-height:100vh; }
    h1,h2,h3,.brand { font-family:'Cinzel',serif; letter-spacing:0.5px; }
    #confettiCanvas { position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:300; }
    .navbar { background:rgba(18,14,31,0.92); border-bottom:3px solid #3c3061; padding:12px 24px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; position:sticky; top:0; z-index:50; backdrop-filter:blur(8px); }
    .brand { display:flex; align-items:center; gap:10px; font-size:1.55rem; font-weight:800; color:var(--gold); text-shadow:0 3px 0 #000; cursor:pointer; }
    .nav-tabs { display:flex; gap:8px; flex-wrap:wrap; }
    .btn { font-family:'Fredoka',system-ui,sans-serif; font-weight:600; border:none; border-radius:12px; padding:10px 16px; cursor:pointer; color:#fff; background:#463a6e; box-shadow:0 4px 0 #2b2247; transition:transform 0.08s,filter 0.15s; font-size:0.95rem; }
    .btn:hover:not(:disabled) { filter:brightness(1.12); }
    .btn:active:not(:disabled) { transform:translateY(3px); box-shadow:0 1px 0 #2b2247; }
    .btn-gold { background:var(--gold); color:#2b1d04; box-shadow:0 4px 0 var(--gold-dark); }
    .btn-blue { background:var(--royal-blue); box-shadow:0 4px 0 #12518a; }
    .btn-green { background:var(--emerald); box-shadow:0 4px 0 #194d1c; }
    .btn-red { background:var(--crimson); box-shadow:0 4px 0 #8a1919; }
    .btn-purple { background:var(--amethyst); box-shadow:0 4px 0 #561169; }
    .btn.active-tab { background:var(--gold); color:#2b1d04; box-shadow:0 4px 0 var(--gold-dark); }
    .hud { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    .pill { background:var(--bg-card); border:2px solid #4a3d75; border-radius:12px; padding:7px 14px; display:flex; align-items:center; gap:8px; font-weight:600; }
    .hourly-ready { animation:pulseGlow 1.5s infinite; }
    @keyframes pulseGlow { 0%,100% { box-shadow:0 4px 0 var(--gold-dark),0 0 8px rgba(245,185,53,0.4); } 50% { box-shadow:0 4px 0 var(--gold-dark),0 0 22px rgba(245,185,53,0.95); } }
    .container { max-width:1180px; margin:24px auto; padding:0 18px 90px; }
    .online-bar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:16px; padding:10px 14px; background:#18132b; border:2px solid #3c3061; border-radius:14px; font-size:0.9rem; }
    .online-chip { background:#2b224a; border:1px solid #4e3f82; padding:4px 10px; border-radius:99px; display:inline-flex; align-items:center; gap:5px; }
    .badge-chip { display:inline-flex; align-items:center; gap:3px; padding:2px 8px; border-radius:99px; font-size:0.74rem; font-weight:700; margin-left:4px; vertical-align:middle; box-shadow:0 2px 4px rgba(0,0,0,0.35); }
    .panel { background:var(--bg-panel); border:2px solid #3c3061; border-radius:20px; padding:24px; box-shadow:0 12px 30px rgba(0,0,0,0.4); }
    .hero { text-align:center; padding:30px 24px; margin-bottom:24px; background:linear-gradient(135deg,#2d2152 0%,#1c1633 100%); border:2px solid var(--gold-dark); border-radius:22px; }
    .hero h1 { font-size:2.1rem; color:var(--gold); margin-bottom:10px; }
    .hero p { color:var(--muted); max-width:680px; margin:0 auto 18px; font-size:1.05rem; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:18px; margin-top:18px; }
    .castle-wrap { display:flex; flex-direction:column; align-items:center; gap:14px; }
    .castle-hud { width:100%; max-width:660px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#171228; border:2px solid #45386e; padding:10px 16px; border-radius:14px; font-weight:600; }
    #castleCanvas { width:100%; max-width:660px; aspect-ratio:15 / 9; background:#120e1f; border:3px solid var(--gold); border-radius:16px; box-shadow:0 12px 30px rgba(0,0,0,0.6); display:block; }
    .dpad { display:grid; grid-template-columns:repeat(3,56px); grid-template-rows:repeat(2,50px); gap:6px; margin-top:4px; user-select:none; }
    .dpad-btn { background:#3b2f60; border:2px solid #594a8a; border-radius:12px; color:#fff; font-size:1.25rem; font-weight:700; cursor:pointer; box-shadow:0 4px 0 #21193a; touch-action:none; }
    .dpad-btn:active { transform:translateY(2px); background:var(--gold); color:#221600; }
    .market-top { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    .packs-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(215px,1fr)); gap:28px 22px; margin-top:24px; justify-items:center; }
    .blooket-pack-wrap { position:relative; width:205px; display:flex; flex-direction:column; align-items:center; gap:12px; transition:transform 0.18s cubic-bezier(0.22,1,0.36,1); }
    .blooket-pack-wrap:hover { transform:translateY(-8px) rotate(-1.5deg) scale(1.03); }
    .pack-info-btn { position:absolute; top:10px; right:-6px; z-index:6; width:32px; height:32px; border-radius:50%; border:3px solid #161024; background:#0bc2cf; color:#fff; font-family:'Titan One',sans-serif; font-size:1rem; cursor:pointer; box-shadow:0 4px 0 #07838c,0 6px 12px rgba(0,0,0,0.45); transition:transform 0.1s; }
    .pack-info-btn:hover { transform:scale(1.12); }
    .blooket-pack { width:196px; cursor:pointer; user-select:none; display:flex; flex-direction:column; filter:drop-shadow(0 14px 18px rgba(0,0,0,0.55)); }
    .pack-crimp { height:17px; width:100%; background-color:var(--pack-trim,#2c1a4d); background-image:repeating-linear-gradient(90deg,rgba(255,255,255,0.25) 0px,rgba(255,255,255,0.25) 3px,rgba(0,0,0,0.26) 3px,rgba(0,0,0,0.26) 6px),linear-gradient(180deg,rgba(255,255,255,0.25),rgba(0,0,0,0.28)); border:3px solid #140e21; position:relative; z-index:2; }
    .pack-crimp-top { border-radius:8px 8px 3px 3px; border-bottom:2px solid rgba(0,0,0,0.55); }
    .pack-crimp-bottom { border-radius:3px 3px 8px 8px; border-top:2px solid rgba(0,0,0,0.55); }
    .pack-body { position:relative; height:232px; width:96%; margin:-2px auto; background:linear-gradient(160deg,var(--pack-c1,#7b2cbf) 0%,var(--pack-c2,#3c096c) 100%); border-left:3px solid #140e21; border-right:3px solid #140e21; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:space-between; padding:14px 10px 12px; box-shadow:inset 0 8px 12px rgba(0,0,0,0.38),inset 0 -8px 12px rgba(0,0,0,0.38),inset 6px 0 12px rgba(255,255,255,0.12),inset -6px 0 12px rgba(0,0,0,0.22); }
    .pack-sunburst { position:absolute; inset:-60%; background:repeating-conic-gradient(from 0deg,rgba(255,255,255,0.13) 0deg 14deg,transparent 14deg 28deg); animation:spinSlow 24s linear infinite; pointer-events:none; }
    @keyframes spinSlow { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
    .pack-gloss { position:absolute; inset:0; background:linear-gradient(118deg,transparent 22%,rgba(255,255,255,0.28) 38%,rgba(255,255,255,0.08) 48%,transparent 62%); pointer-events:none; }
    .pack-title-ribbon { position:relative; z-index:2; font-family:'Titan One','Fredoka',sans-serif; font-size:1.15rem; line-height:1.1; text-align:center; color:#fff; text-transform:uppercase; letter-spacing:0.4px; transform:rotate(-3deg); text-shadow:0 3px 0 #140e21,-2px -2px 0 #140e21,2px -2px 0 #140e21,-2px 2px 0 #140e21,2px 2px 0 #140e21; }
    .pack-emblem { position:relative; z-index:2; width:96px; height:96px; border-radius:24px; background:radial-gradient(circle at 30% 30%,rgba(255,255,255,0.35),rgba(0,0,0,0.25)); border:3px solid rgba(255,255,255,0.45); display:flex; align-items:center; justify-content:center; font-size:3.7rem; box-shadow:0 8px 0 rgba(0,0,0,0.28),inset 0 -4px 0 rgba(0,0,0,0.22); transform:rotate(2deg); }
    .pack-preview-row { position:relative; z-index:2; display:flex; gap:6px; background:rgba(15,10,28,0.5); border:2px solid rgba(255,255,255,0.2); padding:3px 10px; border-radius:99px; font-size:1.05rem; }
    .pack-buy-pill { font-family:'Titan One','Fredoka',sans-serif; font-size:1.05rem; background:var(--gold); color:#2b1d04; border:3px solid #140e21; border-radius:14px; padding:7px 22px; cursor:pointer; display:flex; align-items:center; gap:7px; box-shadow:0 5px 0 var(--gold-dark); transition:transform 0.08s; }
    .pack-buy-pill:active { transform:translateY(3px); box-shadow:0 2px 0 var(--gold-dark); }
    .card { background:var(--bg-card); border:2px solid #45386e; border-radius:18px; padding:18px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:10px; position:relative; transition:transform 0.15s; }
    .card:hover { transform:translateY(-4px); }
    .avatar-box { width:84px; height:84px; border-radius:18px; display:flex; align-items:center; justify-content:center; font-size:2.8rem; box-shadow:inset 0 -5px 0 rgba(0,0,0,0.28),0 6px 14px rgba(0,0,0,0.35); border:3px solid rgba(255,255,255,0.25); }
    .chroma-bg { background:linear-gradient(135deg,#ff5252,#ffb74d,#69f0ae,#40c4ff,#e040fb) !important; background-size:300% 300% !important; animation:rainbowShift 4s ease infinite; }
    @keyframes rainbowShift { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }
    .rarity-tag { font-size:0.78rem; font-weight:700; padding:3px 10px; border-radius:99px; text-transform:uppercase; letter-spacing:0.7px; color:#fff; }
    .qty-badge { position:absolute; top:10px; right:12px; background:#141022; border:2px solid var(--gold); color:var(--gold); font-weight:700; font-size:0.85rem; padding:2px 9px; border-radius:99px; }
    .odds-list { max-height:360px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; margin:14px 0; text-align:left; }
    .odds-row { display:flex; align-items:center; justify-content:space-between; background:#18132b; padding:8px 12px; border-radius:10px; gap:8px; }
    .subtabs { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
    .toolbar { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px; align-items:center; }
    input,select { background:#161126; border:2px solid #45386e; color:var(--text); padding:10px 14px; border-radius:12px; font-family:'Fredoka',sans-serif; font-size:0.95rem; outline:none; }
    input:focus,select:focus { border-color:var(--gold); }
    .quest-options { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:14px; margin-top:22px; }
    .opt-btn { padding:20px; font-size:1.1rem; border-radius:16px; text-align:center; }
    .opt-0 { background:#c62828; box-shadow:0 6px 0 #7f1515; }
    .opt-1 { background:#1565c0; box-shadow:0 6px 0 #0b3c75; }
    .opt-2 { background:#ef6c00; box-shadow:0 6px 0 #9c4400; }
    .opt-3 { background:#2e7d32; box-shadow:0 6px 0 #184a1b; }
    .chest-row { display:flex; justify-content:center; gap:20px; margin-top:22px; flex-wrap:wrap; }
    .chest { font-size:3.8rem; background:var(--bg-card); border:3px solid var(--gold); border-radius:18px; padding:20px 28px; cursor:pointer; transition:transform 0.15s; }
    .chest:hover { transform:scale(1.08); }
    table { width:100%; border-collapse:collapse; margin-top:12px; }
    th,td { padding:12px 14px; text-align:left; border-bottom:1px solid #382d5b; }
    th { color:var(--gold); font-family:'Cinzel',serif; }
    .chat-launcher { position:fixed; bottom:20px; right:20px; z-index:80; display:flex; align-items:center; gap:8px; padding:12px 18px; border-radius:99px; border:2px solid var(--gold); background:#231b3d; color:var(--text); font-family:'Fredoka',sans-serif; font-weight:700; cursor:pointer; box-shadow:0 8px 24px rgba(0,0,0,0.55); }
    .unread-badge { background:var(--crimson); color:#fff; font-size:0.78rem; padding:2px 8px; border-radius:99px; }
    .chat-drawer { position:fixed; bottom:20px; right:20px; width:350px; max-width:calc(100vw - 24px); height:450px; max-height:calc(100vh - 95px); background:#1c1630; border:2px solid var(--gold); border-radius:20px; box-shadow:0 18px 40px rgba(0,0,0,0.65); display:flex; flex-direction:column; z-index:90; overflow:hidden; }
    .chat-header { background:#292045; padding:12px 16px; border-bottom:2px solid #3c3061; display:flex; justify-content:space-between; align-items:center; }
    .chat-messages { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; font-size:0.92rem; }
    .chat-msg { background:#261e40; padding:8px 11px; border-radius:12px; word-break:break-word; line-height:1.35; }
    .chat-msg.sys { background:rgba(245,185,53,0.14); border:1px solid rgba(245,185,53,0.35); color:#ffe082; font-size:0.86rem; }
    .chat-user { color:var(--gold); font-weight:700; margin-right:5px; }
    .chat-form { display:flex; gap:8px; padding:10px; border-top:2px solid #3c3061; background:#171228; }
    .chat-form input { flex:1; padding:8px 12px; min-width:0; }
    .modal-backdrop { position:fixed; inset:0; background:rgba(8,6,16,0.85); display:none; align-items:center; justify-content:center; z-index:100; padding:16px; }
    .modal-backdrop.open { display:flex; }
    .modal { background:var(--bg-panel); border:3px solid var(--gold); border-radius:22px; padding:28px; max-width:460px; width:100%; text-align:center; box-shadow:0 20px 50px rgba(0,0,0,0.6); position:relative; overflow:hidden; }
    .pack-shaking { animation:packShake 0.45s infinite; }
    @keyframes packShake { 0%,100% { transform:rotate(0deg) scale(1.04); } 25% { transform:rotate(-9deg) scale(1.1); } 75% { transform:rotate(9deg) scale(1.1); } }
    .reveal-pop { animation:popIn 0.35s cubic-bezier(0.18,1.35,0.45,1); }
    @keyframes popIn { 0% { transform:scale(0.35) rotate(-10deg); opacity:0; } 100% { transform:scale(1) rotate(0deg); opacity:1; } }
    .toast { position:fixed; top:82px; right:22px; z-index:200; background:#1b1530; border:2px solid var(--gold); padding:13px 20px; border-radius:14px; font-weight:600; box-shadow:0 10px 24px rgba(0,0,0,0.5); display:none; }
    .muted { color:var(--muted); }
    .hidden { display:none !important; }
  </style>
</head>
<body>
  <canvas id="confettiCanvas"></canvas>

  <nav class="navbar">
    <div class="brand" onclick="switchTab('castle')">🏰 MEDIVALET</div>
    <div class="nav-tabs">
      <button class="btn active-tab" data-tab="castle" onclick="switchTab('castle')">Castle Run</button>
      <button class="btn" data-tab="home" onclick="switchTab('home')">Trivia</button>
      <button class="btn" data-tab="market" onclick="switchTab('market')">Market</button>
      <button class="btn" data-tab="bazaar" onclick="switchTab('bazaar')">Bazaar</button>
      <button class="btn" data-tab="vault" onclick="switchTab('vault')">Vault</button>
      <button class="btn" data-tab="ranks" onclick="switchTab('ranks')">Leaderboard</button>
      <button id="ownerNavBtn" class="btn btn-gold hidden" onclick="openOwnerModal()">👑 Owner Badges</button>
    </div>
    <div class="hud">
      <button id="hourlyBtn" class="btn btn-gold" onclick="claimHourly()">⏳ Tribute</button>
      <div id="goldPill" class="pill hidden">👑 <span id="goldAmount">0</span></div>
      <div id="userPill" class="pill hidden">
        <span id="navAvatar">👨‍🌾</span>
        <span id="navUsername">Guest</span>
        <span id="navBadges"></span>
        <button class="btn btn-red" style="padding:4px 10px;font-size:0.8rem" onclick="logout()">Exit</button>
      </div>
      <button id="loginOpenBtn" class="btn btn-blue" onclick="openAuthModal()">Sign In / Join</button>
    </div>
  </nav>

  <main class="container">
    <div class="online-bar">
      <span style="font-weight:700;color:#69f0ae" id="onlineCountLabel">● 0 Online Now</span>
      <span id="onlineUsersList" class="muted">Connecting...</span>
    </div>

    <section id="tab-castle">
      <div class="panel">
        <div class="castle-wrap">
          <div style="text-align:center">
            <h2 style="color:var(--gold)">⚔️ Storm the Castle — Reach the King!</h2>
            <p class="muted" style="margin-top:4px">Pass through 5 levels with <strong>Arrow Keys / WASD</strong> or buttons below. Grab 🔑 Keys to unlock Gates and reach the 👑 King on Level 5!</p>
          </div>
          <div class="castle-hud">
            <span id="castleLevelLabel">Level 1 / 5: Outer Gate</span>
            <span id="castleHearts">❤️❤️❤️</span>
            <span id="castleKeyStatus">🚪 Gate Open</span>
            <button class="btn btn-blue" style="padding:6px 12px;font-size:0.85rem" onclick="restartCurrentLevel()">↻ Retry Level</button>
          </div>
          <canvas id="castleCanvas" width="600" height="360"></canvas>
          <div id="castleBanner" class="hidden" style="text-align:center;padding:12px 20px;background:#171228;border:2px solid var(--gold);border-radius:14px"></div>
          <div class="dpad">
            <div></div><button class="dpad-btn" onpointerdown="setMove(0,-1)" onpointerup="stopMove()" onpointerleave="stopMove()">▲</button><div></div>
            <button class="dpad-btn" onpointerdown="setMove(-1,0)" onpointerup="stopMove()" onpointerleave="stopMove()">◀</button>
            <button class="dpad-btn" onpointerdown="setMove(0,1)" onpointerup="stopMove()" onpointerleave="stopMove()">▼</button>
            <button class="dpad-btn" onpointerdown="setMove(1,0)" onpointerup="stopMove()" onpointerleave="stopMove()">▶</button>
          </div>
        </div>
      </div>
    </section>

    <section id="tab-home" class="hidden">
      <div class="hero">
        <h1>📜 Royal Trivia Quest</h1>
        <p>Answer ancient &amp; medieval trivia to earn Gold Crowns, hit 3-question streaks for Royal Chests, and spend your Gold in the Market!</p>
        <button class="btn btn-gold" style="font-size:1.15rem;padding:14px 28px" onclick="startQuest()">Begin Trivia Quest</button>
      </div>
      <div id="questArea" class="panel hidden"></div>
    </section>

    <section id="tab-market" class="hidden">
      <div class="panel">
        <div class="market-top">
          <div>
            <h2>🎪 Royal Market</h2>
            <p class="muted" style="margin-top:4px">Click any booster pack to unseal it, or press <strong>?</strong> to see drop odds.</p>
          </div>
          <button id="autoOpenBtn" class="btn" onclick="toggleAutoOpen()">🔁 Auto-Open: OFF</button>
        </div>
        <div id="packsGrid" class="packs-grid"></div>
      </div>
    </section>

    <section id="tab-bazaar" class="hidden">
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div><h2>⚖️ The Grand Bazaar</h2><p class="muted">Buy &amp; sell Medivals with other players online, or visit the Twilight Booth.</p></div>
          <button class="btn btn-gold" onclick="openListModal()">+ List a Medival</button>
        </div>
        <div class="subtabs">
          <button class="btn btn-blue" onclick="switchBazaarView('player')">Player Listings</button>
          <button class="btn btn-purple" onclick="switchBazaarView('twilight')">🌑 Twilight Merchant Booth</button>
        </div>
        <div id="bazaarPlayerView">
          <div class="toolbar">
            <input id="bazaarSearch" type="text" placeholder="Search Medival or seller..." oninput="renderBazaar()" />
            <select id="bazaarRarity" onchange="renderBazaar()"><option value="ALL">All Rarities</option><option>Common</option><option>Uncommon</option><option>Rare</option><option>Epic</option><option>Legendary</option><option>Chroma</option><option>Mystical</option></select>
            <button class="btn" onclick="loadBazaar()">🔄 Refresh</button>
          </div>
          <div id="bazaarGrid" class="grid"></div>
        </div>
        <div id="bazaarTwilightView" class="hidden">
          <p class="muted" style="margin-bottom:14px">Trade specific Medivals + Gold Crowns to forge ultra-rare <strong>Mystical</strong> collectibles!</p>
          <div id="twilightGrid" class="grid"></div>
        </div>
      </div>
    </section>

    <section id="tab-vault" class="hidden">
      <div class="panel"><h2>🛡️ Royal Vault</h2><p id="vaultSummary" class="muted" style="margin-top:6px">Sign in to view your collection.</p><div id="vaultGrid" class="grid"></div></div>
    </section>

    <section id="tab-ranks" class="hidden">
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center"><h2>🏆 Hall of Legends</h2><button class="btn" onclick="loadLeaderboard()">🔄 Refresh</button></div>
        <table><thead><tr><th>#</th><th>Status</th><th>Champion</th><th>Medivals</th><th>Gold</th><th>King Wins</th><th>Net Worth</th></tr></thead><tbody id="ranksBody"></tbody></table>
      </div>
    </section>
  </main>

  <button id="chatLauncher" class="chat-launcher" onclick="toggleChat(true)">
    <span>💬 Live Chat</span>
    <span id="onlineLauncherCount" style="color:#69f0ae;font-size:0.85rem">● 1</span>
    <span id="unreadBadge" class="unread-badge hidden">0</span>
  </button>

  <div id="chatDrawer" class="chat-drawer hidden">
    <div class="chat-header">
      <div><strong style="color:var(--gold)">🍺 Royal Tavern Chat</strong><div id="onlineStatus" style="font-size:0.78rem;color:#69f0ae">● 1 Online</div></div>
      <button class="btn" style="padding:4px 10px;font-size:0.85rem" onclick="toggleChat(false)">✕</button>
    </div>
    <div id="chatMessages" class="chat-messages"></div>
    <form class="chat-form" onsubmit="sendChat(event)">
      <input id="chatInput" type="text" maxlength="240" placeholder="Speak to the realm..." autocomplete="off" />
      <button class="btn btn-gold" style="padding:8px 14px" type="submit">Send</button>
    </form>
  </div>

  <div id="authModal" class="modal-backdrop">
    <div class="modal">
      <h2 id="authTitle" style="color:var(--gold);margin-bottom:14px">Enter the Kingdom</h2>
      <div style="display:flex;flex-direction:column;gap:12px">
        <input id="authUser" type="text" placeholder="Username (3-16 letters/numbers)" />
        <input id="authPass" type="password" placeholder="Password (min 4 chars)" />
        <p id="authError" style="color:#ff6b6b;font-size:0.9rem"></p>
        <button class="btn btn-gold" onclick="submitAuth()">Continue</button>
        <button class="btn" onclick="toggleAuthMode()" id="authToggleBtn">Need an account? Register</button>
        <button class="btn btn-red" onclick="closeModal('authModal')">Cancel</button>
      </div>
    </div>
  </div>

  <div id="ownerModal" class="modal-backdrop">
    <div class="modal">
      <h2 style="color:var(--gold);margin-bottom:8px">👑 Owner Badge Manager</h2>
      <p class="muted" style="font-size:0.88rem;margin-bottom:14px">As Realm Owner (Parota12), grant or remove badges on any player.</p>
      <div style="display:flex;flex-direction:column;gap:12px">
        <input id="badgeTargetInput" type="text" placeholder="Player username (e.g. Alex)" />
        <select id="badgeSelect"></select>
        <div style="display:flex;gap:8px">
          <button class="btn btn-green" style="flex:1" onclick="ownerBadgeAction('give')">Give Badge</button>
          <button class="btn btn-red" style="flex:1" onclick="ownerBadgeAction('remove')">Remove Badge</button>
        </div>
        <button class="btn" onclick="closeModal('ownerModal')">Close</button>
      </div>
    </div>
  </div>

  <div id="packModal" class="modal-backdrop">
    <div class="modal">
      <div id="packOpeningState" style="display:flex;flex-direction:column;align-items:center;gap:14px">
        <div id="packOpeningVisual" class="pack-shaking"></div>
        <h2 style="font-family:'Titan One',sans-serif;letter-spacing:1px">OPENING PACK...</h2>
        <button id="stopAutoOpeningBtn" class="btn btn-red hidden" onclick="stopAutoOpen()">⏹ Stop Auto-Open</button>
      </div>
      <div id="packResultState" class="hidden"></div>
    </div>
  </div>

  <div id="oddsModal" class="modal-backdrop"><div class="modal"><h2 id="oddsTitle" style="color:var(--gold)">Pack Contents</h2><div id="oddsList" class="odds-list"></div><button class="btn btn-gold" onclick="closeModal('oddsModal')">Close</button></div></div>

  <div id="listModal" class="modal-backdrop">
    <div class="modal">
      <h2 style="color:var(--gold);margin-bottom:14px">List Medival on Bazaar</h2>
      <div style="display:flex;flex-direction:column;gap:12px">
        <select id="listSelect"></select>
        <input id="listPrice" type="number" min="10" max="1000000" placeholder="Price in Gold Crowns (min 10)" />
        <button class="btn btn-gold" onclick="submitListing()">Post Listing</button>
        <button class="btn btn-red" onclick="closeModal('listModal')">Cancel</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    var CONFIG = null, USER = null, TOKEN = localStorage.getItem('medivalet_token');
    var BAZAAR_LISTINGS = [], isRegisterMode = false, questSession = null, chatOpen = false, unreadCount = 0;
    var confettiPieces = [], confettiRunning = false;
    var autoOpenEnabled = false, autoOpenActive = false, autoOpenTimer = null, autoOpenCount = 0;

    function launchConfetti(big) {
      var canvas = document.getElementById('confettiCanvas');
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      var colors = ['#f5b935','#ef5350','#29b6f6','#69f0ae','#ab47bc','#ff7043','#ffffff'];
      var count = big ? 170 : 85;
      for (var i = 0; i < count; i++) {
        confettiPieces.push({
          x: canvas.width / 2 + (Math.random() - 0.5) * 180, y: canvas.height * 0.45 + (Math.random() - 0.5) * 80,
          vx: (Math.random() - 0.5) * (big ? 16 : 11), vy: -Math.random() * (big ? 15 : 11) - 3,
          w: Math.random() * 9 + 5, h: Math.random() * 6 + 4, color: colors[Math.floor(Math.random() * colors.length)],
          tilt: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 0.25, life: 1
        });
      }
      if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(stepConfetti); }
    }

    function stepConfetti() {
      var canvas = document.getElementById('confettiCanvas'), ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiPieces = confettiPieces.filter(function(p) { return p.y < canvas.height + 40 && p.life > 0.02; });
      for (var i = 0; i < confettiPieces.length; i++) {
        var p = confettiPieces[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.vx *= 0.985; p.tilt += p.spin;
        if (p.y > canvas.height * 0.78) p.life -= 0.03;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate(p.tilt);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      }
      if (confettiPieces.length > 0) requestAnimationFrame(stepConfetti);
      else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    }

    function esc(s) {
      return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function badgesMarkup(list) {
      if (!CONFIG || !list || !list.length) return '';
      return list.map(function(id) {
        var b = CONFIG.badges[id];
        if (!b) return '';
        return '<span class="badge-chip" title="' + esc(b.name) + '" style="background:' + b.color + ';color:' + b.text + '">' + b.icon + ' ' + esc(b.name) + '</span>';
      }).join('');
    }

    async function api(url, method, body) {
      var headers = { 'Content-Type': 'application/json' };
      if (TOKEN) headers['Authorization'] = 'Bearer ' + TOKEN;
      var res = await fetch(url, { method: method || 'GET', headers: headers, body: body ? JSON.stringify(body) : null });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    }

    function toast(msg) {
      var el = document.getElementById('toast');
      el.textContent = msg; el.style.display = 'block';
      clearTimeout(el._t); el._t = setTimeout(function() { el.style.display = 'none'; }, 3200);
    }

    async function init() {
      CONFIG = await api('/api/config');
      if (TOKEN) {
        try { USER = (await api('/api/me')).user; }
        catch (e) { TOKEN = null; localStorage.removeItem('medivalet_token'); }
      }
      populateBadgeSelect();
      renderHUD(); renderMarket(); initCastleGame();
      await loadBazaar(); await loadLeaderboard(); connectLiveChat();
      setInterval(updateHourlyTimer, 1000);
      setInterval(function() { if (TOKEN) api('/api/heartbeat', 'POST').catch(function(){}); }, 12000);
      setInterval(function() { loadLeaderboard(); }, 8000);
    }

    // Owner Badge Manager
    function populateBadgeSelect() {
      var sel = document.getElementById('badgeSelect');
      sel.innerHTML = Object.values(CONFIG.badges).map(function(b) {
        return '<option value="' + b.id + '">' + b.icon + ' ' + b.name + '</option>';
      }).join('');
    }
    function openOwnerModal() {
      if (!USER || !USER.isOwner) return;
      document.getElementById('ownerModal').classList.add('open');
    }
    async function ownerBadgeAction(action) {
      var username = document.getElementById('badgeTargetInput').value.trim();
      var badgeId = document.getElementById('badgeSelect').value;
      if (!username) return toast('Enter a player username!');
      try {
        var res = await api('/api/badges/' + action, 'POST', { username: username, badgeId: badgeId });
        if (USER && res.target && res.target.username.toLowerCase() === USER.username.toLowerCase()) {
          USER.badges = res.target.badges;
          renderHUD();
        }
        await loadLeaderboard();
        toast(action === 'give' ? 'Badge granted!' : 'Badge removed!');
      } catch (e) { toast(e.message); }
    }

    // Castle Run
    var TILE = 40;
    var CASTLE_LEVELS = [
      { name:'Outer Gate', reward:35, map:['###############','#S..C.#...C...#','###.#.#.#####.#','#...#.......#.#','#.#####.###.#.#','#..C..#.#...#.#','#####.#.#.###.#','#....C..#....E#','###############'], enemies:[{x:5,y:3,minX:5,maxX:11,minY:3,maxY:3,vx:1.9,vy:0,emoji:'👺'},{x:2,y:7,minX:1,maxX:7,minY:7,maxY:7,vx:2.0,vy:0,emoji:'👺'}] },
      { name:'Castle Courtyard', reward:50, map:['###############','#S....#..C.K..#','#.###.#.#####.#','#.#C........#.#','#.#.#######.#.#','#.....C...#...#','###.#####.#.#.#','#D..C.......#.#','###############'], enemies:[{x:4,y:3,minX:4,maxX:11,minY:3,maxY:3,vx:2.3,vy:0,emoji:'⚔️'},{x:4,y:7,minX:3,maxX:11,minY:7,maxY:7,vx:-2.4,vy:0,emoji:'⚔️'},{x:1,y:2,minX:1,maxX:1,minY:2,maxY:5,vx:0,vy:1.8,emoji:'⚔️'}] },
      { name:'Stone Dungeon', reward:70, map:['###############','#S..#..C..#..K#','#.#.#.###.#.#.#','#.#...#*......#','#.#####.#####.#','#...C...*...C.#','###.###.#.###.#','#..*....#....D#','###############'], enemies:[{x:3,y:5,minX:2,maxX:12,minY:5,maxY:5,vx:2.6,vy:0,emoji:'🛡️'},{x:2,y:7,minX:1,maxX:7,minY:7,maxY:7,vx:2.2,vy:0,emoji:'🛡️'},{x:8,y:3,minX:8,maxX:13,minY:3,maxY:3,vx:-2.5,vy:0,emoji:'👺'}] },
      { name:'Royal Guard Hall', reward:90, map:['###############','#S....*.....C.#','#.###.###.###.#','#.#K#...#...#.#','#.#.#.#.#.#.#.#','#.....C.......#','###.#####.#.###','#C..*.....#..D#','###############'], enemies:[{x:4,y:1,minX:3,maxX:13,minY:1,maxY:1,vx:3.0,vy:0,emoji:'🛡️'},{x:2,y:5,minX:1,maxX:12,minY:5,maxY:5,vx:-2.8,vy:0,emoji:'⚔️'},{x:3,y:7,minX:2,maxX:9,minY:7,maxY:7,vx:2.5,vy:0,emoji:'🛡️'},{x:11,y:3,minX:11,maxX:11,minY:3,maxY:7,vx:0,vy:2.2,emoji:'⚔️'}] },
      { name:'Throne Room (Reach the King!)', reward:200, map:['###############','#......G......#','#.###.....###.#','#.#C.......C#.#','#...*.....*...#','#.#.........#.#','#.###.....###.#','#..C...S...C..#','###############'], enemies:[{x:5,y:2,minX:5,maxX:9,minY:2,maxY:2,vx:2.7,vy:0,emoji:'🛡️'},{x:4,y:3,minX:3,maxX:11,minY:3,maxY:3,vx:-3.2,vy:0,emoji:'⚔️'},{x:2,y:4,minX:1,maxX:13,minY:4,maxY:4,vx:3.4,vy:0,emoji:'🛡️'},{x:3,y:5,minX:3,maxX:11,minY:5,maxY:5,vx:-3.0,vy:0,emoji:'⚔️'},{x:5,y:6,minX:5,maxX:9,minY:6,maxY:6,vx:2.5,vy:0,emoji:'🛡️'}] }
    ];
    var castle = { runId:null, levelIdx:0, grid:[], player:{x:60,y:60,r:12,hearts:3,invuln:0,hasKey:false}, enemies:[], keysDown:{}, padMove:{x:0,y:0}, paused:false, lastTime:0, spikeTimer:0, spikesActive:false };

    function initCastleGame() {
      loadCastleLevel(0, true);
      window.addEventListener('keydown', function(e) {
        if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].indexOf(e.key) !== -1 && !document.getElementById('tab-castle').classList.contains('hidden')) e.preventDefault();
        castle.keysDown[e.key.toLowerCase()] = true;
      });
      window.addEventListener('keyup', function(e) { castle.keysDown[e.key.toLowerCase()] = false; });
      requestAnimationFrame(castleLoop);
    }
    function setMove(dx, dy) { castle.padMove = { x: dx, y: dy }; }
    function stopMove() { castle.padMove = { x: 0, y: 0 }; }

    async function loadCastleLevel(idx, freshRun) {
      if (freshRun && USER) { try { castle.runId = (await api('/api/castle/start', 'POST')).runId; } catch (e) {} }
      castle.levelIdx = idx;
      var lvl = CASTLE_LEVELS[idx];
      castle.grid = lvl.map.map(function(row) { return row.split(''); });
      castle.enemies = lvl.enemies.map(function(e) {
        return { x:(e.x+0.5)*TILE, y:(e.y+0.5)*TILE, minX:(e.minX+0.5)*TILE, maxX:(e.maxX+0.5)*TILE, minY:(e.minY+0.5)*TILE, maxY:(e.maxY+0.5)*TILE, vx:e.vx, vy:e.vy, emoji:e.emoji };
      });
      for (var r = 0; r < castle.grid.length; r++) {
        for (var c = 0; c < castle.grid[r].length; c++) {
          if (castle.grid[r][c] === 'S') { castle.player.x = (c+0.5)*TILE; castle.player.y = (r+0.5)*TILE; castle.grid[r][c] = '.'; }
        }
      }
      castle.player.hearts = 3; castle.player.invuln = 0; castle.player.hasKey = false; castle.paused = false;
      document.getElementById('castleBanner').classList.add('hidden');
      updateCastleHUD();
    }
    function restartCurrentLevel() { loadCastleLevel(castle.levelIdx, castle.levelIdx === 0); }

    function updateCastleHUD() {
      var lvl = CASTLE_LEVELS[castle.levelIdx];
      document.getElementById('castleLevelLabel').textContent = 'Level ' + (castle.levelIdx + 1) + ' / ' + CASTLE_LEVELS.length + ': ' + lvl.name;
      document.getElementById('castleHearts').textContent = '❤️'.repeat(castle.player.hearts) + '🖤'.repeat(3 - castle.player.hearts);
      var hasDoor = lvl.map.some(function(r) { return r.indexOf('D') !== -1; });
      document.getElementById('castleKeyStatus').textContent = hasDoor ? (castle.player.hasKey ? '🔑 Gate Unlocked!' : '🔒 Find Key 🔑') : (castle.levelIdx === 4 ? '👑 Reach the King!' : '🚪 Gate Open');
    }
    function isSolidTile(r, c) {
      if (r < 0 || c < 0 || r >= castle.grid.length || c >= castle.grid[0].length) return true;
      var ch = castle.grid[r][c]; return ch === '#' || (ch === 'D' && !castle.player.hasKey);
    }
    function hitsWall(nx, ny, radius) {
      var pts = [[nx-radius,ny-radius],[nx+radius,ny-radius],[nx-radius,ny+radius],[nx+radius,ny+radius]];
      return pts.some(function(p) { return isSolidTile(Math.floor(p[1]/TILE), Math.floor(p[0]/TILE)); });
    }
    function damagePlayer() {
      if (castle.player.invuln > 0 || castle.paused) return;
      castle.player.hearts -= 1; castle.player.invuln = 1.2; updateCastleHUD();
      if (castle.player.hearts <= 0) {
        castle.paused = true;
        var b = document.getElementById('castleBanner'); b.classList.remove('hidden');
        b.innerHTML = '<h3 style="color:#ff6b6b">💀 Defeated by the Castle Guard!</h3><button class="btn btn-gold" style="margin-top:8px" onclick="restartCurrentLevel()">Retry Level</button>';
      }
    }
    function castleLoop(ts) {
      if (!castle.lastTime) castle.lastTime = ts;
      var dt = Math.min((ts - castle.lastTime) / 1000, 0.05); castle.lastTime = ts;
      var visible = !document.getElementById('tab-castle').classList.contains('hidden');
      if (visible && !castle.paused) updateCastle(dt);
      if (visible) drawCastle();
      requestAnimationFrame(castleLoop);
    }
    function updateCastle(dt) {
      castle.spikeTimer += dt;
      if (castle.spikeTimer > 1.4) { castle.spikeTimer = 0; castle.spikesActive = !castle.spikesActive; }
      if (castle.player.invuln > 0) castle.player.invuln -= dt;

      var mx = castle.padMove.x, my = castle.padMove.y;
      if (castle.keysDown['arrowleft'] || castle.keysDown['a']) mx -= 1;
      if (castle.keysDown['arrowright'] || castle.keysDown['d']) mx += 1;
      if (castle.keysDown['arrowup'] || castle.keysDown['w']) my -= 1;
      if (castle.keysDown['arrowdown'] || castle.keysDown['s']) my += 1;
      if (mx !== 0 && my !== 0) { mx *= 0.7071; my *= 0.7071; }
      var speed = 175 * dt;
      var nx = castle.player.x + mx * speed;
      if (!hitsWall(nx, castle.player.y, castle.player.r)) castle.player.x = nx;
      var ny = castle.player.y + my * speed;
      if (!hitsWall(castle.player.x, ny, castle.player.r)) castle.player.y = ny;

      for (var i = 0; i < castle.enemies.length; i++) {
        var e = castle.enemies[i];
        e.x += e.vx * 60 * dt; e.y += e.vy * 60 * dt;
        if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
        if (e.y < e.minY) { e.y = e.minY; e.vy = Math.abs(e.vy); }
        if (e.y > e.maxY) { e.y = e.maxY; e.vy = -Math.abs(e.vy); }
        if (Math.hypot(e.x - castle.player.x, e.y - castle.player.y) < 23) damagePlayer();
      }

      var col = Math.floor(castle.player.x / TILE), row = Math.floor(castle.player.y / TILE);
      var tile = castle.grid[row] && castle.grid[row][col];
      if (tile === 'C') {
        castle.grid[row][col] = '.';
        if (USER && castle.runId) {
          api('/api/castle/coin', 'POST', { runId: castle.runId }).then(function(d) { USER = d.user; renderHUD(); });
          toast('🪙 +8 Gold!');
        }
      } else if (tile === 'K') {
        castle.grid[row][col] = '.'; castle.player.hasKey = true; updateCastleHUD(); toast('🔑 Gate Key collected!');
      } else if (tile === '*' && castle.spikesActive) {
        damagePlayer();
      } else if (tile === 'E' || (tile === 'D' && castle.player.hasKey)) {
        completeCastleLevel(castle.levelIdx, false);
      } else if (tile === 'G') {
        completeCastleLevel(castle.levelIdx, true);
      }
    }

    var CASTLE_REWARDS_LOCAL = [35, 50, 70, 90, 200];
    async function completeCastleLevel(lvlIdx, reachedKing) {
      castle.paused = true;
      var rewardText = CASTLE_REWARDS_LOCAL[lvlIdx];
      if (USER && castle.runId) {
        try {
          var data = await api('/api/castle/clear', 'POST', { runId: castle.runId, levelIndex: lvlIdx });
          USER = data.user; rewardText = data.reward; renderHUD(); loadLeaderboard();
        } catch (e) {}
      } else if (!USER) { toast('Sign in to save Castle Run Gold & wins!'); }
      var b = document.getElementById('castleBanner'); b.classList.remove('hidden');
      if (reachedKing) {
        launchConfetti(true);
        b.innerHTML = '<h3 style="color:var(--gold)">👑 ALL HAIL THE CHAMPION! You Reached the King!</h3><p style="margin:6px 0">Reward: <strong>+👑 ' + rewardText + ' Gold</strong></p><button class="btn btn-gold" style="margin-top:6px" onclick="loadCastleLevel(0,true)">Play Campaign Again</button>';
      } else {
        var nextIdx = lvlIdx + 1;
        b.innerHTML = '<h3 style="color:var(--gold)">🎉 Level ' + (lvlIdx + 1) + ' Cleared! +👑 ' + rewardText + ' Gold!</h3><button class="btn btn-gold" style="margin-top:8px" onclick="loadCastleLevel(' + nextIdx + ',false)">Enter Level ' + (nextIdx + 1) + ' →</button>';
      }
    }

    function drawCastle() {
      var canvas = document.getElementById('castleCanvas'), ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var r = 0; r < castle.grid.length; r++) {
        for (var c = 0; c < castle.grid[r].length; c++) {
          var ch = castle.grid[r][c], x = c * TILE, y = r * TILE;
          ctx.fillStyle = (r + c) % 2 === 0 ? '#231c3a' : '#1e1833';
          if (castle.levelIdx === 4 && c >= 6 && c <= 8 && r >= 1 && r <= 7) ctx.fillStyle = (r + c) % 2 === 0 ? '#6a1b2d' : '#581625';
          ctx.fillRect(x, y, TILE, TILE);
          if (ch === '#') {
            ctx.fillStyle = '#473c6b'; ctx.fillRect(x, y, TILE, TILE);
            ctx.strokeStyle = '#2d2447'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
          } else if (ch === '*') {
            ctx.fillStyle = castle.spikesActive ? '#d32f2f' : '#3d2a3a'; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
            ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(castle.spikesActive ? '🔥' : '▫️', x + TILE / 2, y + TILE / 2);
          } else if (ch === 'C' || ch === 'K' || ch === 'E' || ch === 'D' || ch === 'G') {
            ctx.font = ch === 'G' ? '28px sans-serif' : '22px sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            var icon = ch === 'C' ? '🪙' : ch === 'K' ? '🔑' : ch === 'E' ? '🚪' : ch === 'G' ? '👑' : (castle.player.hasKey ? '🚪' : '🔒');
            if (ch === 'G') { ctx.fillStyle = 'rgba(245,185,53,0.28)'; ctx.beginPath(); ctx.arc(x + TILE/2, y + TILE/2, 18, 0, Math.PI*2); ctx.fill(); }
            ctx.fillText(icon, x + TILE / 2, y + TILE / 2);
          }
        }
      }
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (var i = 0; i < castle.enemies.length; i++) ctx.fillText(castle.enemies[i].emoji, castle.enemies[i].x, castle.enemies[i].y);
      if (castle.player.invuln <= 0 || Math.floor(castle.player.invuln * 12) % 2 === 0) {
        ctx.fillStyle = 'rgba(30,136,229,0.35)'; ctx.beginPath(); ctx.arc(castle.player.x, castle.player.y, 15, 0, Math.PI * 2); ctx.fill();
        ctx.font = '24px sans-serif';
        var avEmoji = (USER && CONFIG && CONFIG.medivals[USER.avatar]) ? CONFIG.medivals[USER.avatar].emoji : '👨‍🌾';
        ctx.fillText(avEmoji, castle.player.x, castle.player.y + 1);
      }
    }

    // Live Chat
    function connectLiveChat() {
      var stream = new EventSource('/api/chat/stream');
      stream.addEventListener('init', function(e) {
        var data = JSON.parse(e.data), box = document.getElementById('chatMessages');
        box.innerHTML = ''; data.messages.forEach(appendChatMessage); updateOnlineCount(data.online);
      });
      stream.addEventListener('message', function(e) {
        appendChatMessage(JSON.parse(e.data));
        if (!chatOpen) {
          unreadCount++; var badge = document.getElementById('unreadBadge');
          badge.textContent = unreadCount > 99 ? '99+' : unreadCount; badge.classList.remove('hidden');
        }
      });
      stream.addEventListener('online', function(e) { updateOnlineCount(JSON.parse(e.data).online); });
    }
    function updateOnlineCount(n) {
      document.getElementById('onlineStatus').textContent = '● ' + n + ' Online';
      document.getElementById('onlineLauncherCount').textContent = '● ' + n;
    }
    function appendChatMessage(msg) {
      var container = document.getElementById('chatMessages'), div = document.createElement('div');
      div.className = 'chat-msg' + (msg.type === 'system' ? ' sys' : '');
      if (msg.type === 'system') div.textContent = msg.text;
      else {
        var ns = document.createElement('span'); ns.className = 'chat-user';
        ns.innerHTML = esc((msg.avatarEmoji || '👨‍🌾') + ' ' + msg.username) + badgesMarkup(msg.badges) + ':';
        var ts = document.createElement('span'); ts.textContent = ' ' + msg.text;
        div.appendChild(ns); div.appendChild(ts);
      }
      container.appendChild(div); container.scrollTop = container.scrollHeight;
    }
    function toggleChat(open) {
      chatOpen = open;
      document.getElementById('chatDrawer').classList.toggle('hidden', !open);
      document.getElementById('chatLauncher').classList.toggle('hidden', open);
      if (open) { unreadCount = 0; document.getElementById('unreadBadge').classList.add('hidden'); document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight; }
    }
    async function sendChat(e) {
      e.preventDefault();
      if (!USER) return openAuthModal();
      var input = document.getElementById('chatInput'), text = input.value.trim();
      if (!text) return;
      try { await api('/api/chat', 'POST', { text: text }); input.value = ''; } catch (err) { toast(err.message); }
    }

    function switchTab(tab) {
      document.querySelectorAll('main > section').forEach(function(s) { s.classList.add('hidden'); });
      document.getElementById('tab-' + tab).classList.remove('hidden');
      document.querySelectorAll('.nav-tabs .btn').forEach(function(b) { b.classList.toggle('active-tab', b.dataset.tab === tab); });
      if (tab === 'vault') renderVault();
      if (tab === 'bazaar') { loadBazaar(); renderTwilight(); }
      if (tab === 'ranks') loadLeaderboard();
    }
    function renderHUD() {
      var loggedIn = !!USER;
      document.getElementById('goldPill').classList.toggle('hidden', !loggedIn);
      document.getElementById('userPill').classList.toggle('hidden', !loggedIn);
      document.getElementById('loginOpenBtn').classList.toggle('hidden', loggedIn);
      document.getElementById('ownerNavBtn').classList.toggle('hidden', !(loggedIn && USER.isOwner));
      if (loggedIn) {
        document.getElementById('goldAmount').textContent = USER.gold.toLocaleString();
        document.getElementById('navUsername').textContent = USER.username;
        document.getElementById('navAvatar').textContent = (CONFIG.medivals[USER.avatar] && CONFIG.medivals[USER.avatar].emoji) || '👨‍🌾';
        document.getElementById('navBadges').innerHTML = badgesMarkup(USER.badges);
      }
      updateHourlyTimer();
    }
    function updateHourlyTimer() {
      var btn = document.getElementById('hourlyBtn');
      if (!USER || !CONFIG) { btn.textContent = '🎁 Hourly Tribute'; btn.classList.remove('hourly-ready'); return; }
      var remaining = CONFIG.hourlyCooldownMs - (Date.now() - (USER.lastHourlyClaim || 0));
      if (remaining <= 0) { btn.textContent = '🎁 Claim Tribute!'; btn.classList.add('hourly-ready'); }
      else {
        var mins = Math.floor(remaining / 60000), secs = Math.floor((remaining % 60000) / 1000);
        btn.textContent = '⏳ ' + String(mins).padStart(2,'0') + ':' + String(secs).padStart(2,'0');
        btn.classList.remove('hourly-ready');
      }
    }
    async function claimHourly() {
      if (!USER) return openAuthModal();
      try {
        var data = await api('/api/hourly', 'POST');
        USER = data.user; renderHUD(); launchConfetti(false);
        toast('👑 Claimed ' + data.reward + ' Gold! (Streak: ' + data.streak + 'x)');
      } catch (e) { toast(e.message); }
    }

    function openAuthModal() { document.getElementById('authError').textContent = ''; document.getElementById('authModal').classList.add('open'); }
    function closeModal(id) {
      if (id === 'packModal') stopAutoOpen();
      document.getElementById(id).classList.remove('open');
    }
    function toggleAuthMode() {
      isRegisterMode = !isRegisterMode;
      document.getElementById('authTitle').textContent = isRegisterMode ? 'Forge New Account' : 'Enter the Kingdom';
      document.getElementById('authToggleBtn').textContent = isRegisterMode ? 'Already have an account? Sign In' : 'Need an account? Register';
    }
    async function submitAuth() {
      var username = document.getElementById('authUser').value, password = document.getElementById('authPass').value;
      try {
        var data = await api(isRegisterMode ? '/api/register' : '/api/login', 'POST', { username: username, password: password });
        TOKEN = data.token; USER = data.user; localStorage.setItem('medivalet_token', TOKEN);
        closeModal('authModal'); renderHUD(); renderVault(); renderTwilight(); loadLeaderboard();
        if (!castle.runId) loadCastleLevel(castle.levelIdx, true);
        toast('Welcome, ' + USER.username + '!');
      } catch (e) { document.getElementById('authError').textContent = e.message; }
    }
    function logout() { TOKEN = null; USER = null; localStorage.removeItem('medivalet_token'); renderHUD(); renderVault(); toast('Signed out.'); }

    // Market & Auto-Open Packs
    function toggleAutoOpen() {
      autoOpenEnabled = !autoOpenEnabled;
      var btn = document.getElementById('autoOpenBtn');
      btn.textContent = autoOpenEnabled ? '🔁 Auto-Open: ON' : '🔁 Auto-Open: OFF';
      btn.classList.toggle('btn-green', autoOpenEnabled);
      if (!autoOpenEnabled) stopAutoOpen();
    }
    function stopAutoOpen() {
      autoOpenActive = false;
      clearTimeout(autoOpenTimer);
      autoOpenTimer = null;
      var stopBtn = document.getElementById('stopAutoOpeningBtn');
      if (stopBtn) stopBtn.classList.add('hidden');
      var resStop = document.getElementById('resStopAutoBtn');
      if (resStop) resStop.classList.add('hidden');
    }

    function buildPackMarkup(p) {
      var previews = p.pool.filter(function(_, i) { return i === 0 || i === Math.floor(p.pool.length/2) || i === p.pool.length - 1; })
        .map(function(item) { return CONFIG.medivals[item.id] ? CONFIG.medivals[item.id].emoji : ''; }).join(' ');
      return '<div class="blooket-pack" style="--pack-c1:' + p.c1 + ';--pack-c2:' + p.c2 + ';--pack-trim:' + p.trim + '">' +
        '<div class="pack-crimp pack-crimp-top"></div>' +
        '<div class="pack-body"><div class="pack-sunburst"></div><div class="pack-gloss"></div>' +
        '<div class="pack-title-ribbon">' + p.name + '</div><div class="pack-emblem">' + p.icon + '</div>' +
        '<div class="pack-preview-row">' + previews + '</div></div>' +
        '<div class="pack-crimp pack-crimp-bottom"></div></div>';
    }
    function renderMarket() {
      document.getElementById('packsGrid').innerHTML = CONFIG.packs.map(function(p) {
        return '<div class="blooket-pack-wrap">' +
          '<button class="pack-info-btn" title="View Pack Contents" onclick="event.stopPropagation(); showPackOdds(\\'' + p.id + '\\')">?</button>' +
          '<div onclick="startPackOpen(\\'' + p.id + '\\')">' + buildPackMarkup(p) + '</div>' +
          '<button class="pack-buy-pill" onclick="startPackOpen(\\'' + p.id + '\\')"><span>👑</span> ' + p.cost + '</button></div>';
      }).join('');
    }
    function showPackOdds(packId) {
      var pack = CONFIG.packs.find(function(p) { return p.id === packId; });
      var total = pack.pool.reduce(function(s, i) { return s + i.weight; }, 0);
      document.getElementById('oddsTitle').textContent = pack.icon + ' ' + pack.name;
      document.getElementById('oddsList').innerHTML = pack.pool.map(function(item) {
        var m = CONFIG.medivals[item.id], pct = ((item.weight / total) * 100).toFixed(2);
        if (pct.endsWith('.00')) pct = pct.slice(0, -3);
        return '<div class="odds-row"><div><span style="font-size:1.3rem;margin-right:6px">' + m.emoji + '</span><strong>' + m.name + '</strong>' +
          '<span class="rarity-tag" style="background:' + CONFIG.rarities[m.rarity].color + ';margin-left:6px">' + m.rarity + '</span></div>' +
          '<strong style="color:var(--gold)">' + pct + '%</strong></div>';
      }).join('');
      document.getElementById('oddsModal').classList.add('open');
    }
    function avatarMarkup(m) {
      var rColor = (CONFIG.rarities[m.rarity] && CONFIG.rarities[m.rarity].color) || '#78909c';
      var chroma = m.rarity === 'Chroma' ? 'chroma-bg' : '';
      return '<div class="avatar-box ' + chroma + '" style="background:' + rColor + '">' + m.emoji + '</div>';
    }

    function startPackOpen(packId) {
      if (!USER) return openAuthModal();
      autoOpenCount = 0;
      autoOpenActive = autoOpenEnabled;
      openPack(packId);
    }

    async function openPack(packId) {
      var pack = CONFIG.packs.find(function(p) { return p.id === packId; });
      if (USER.gold < pack.cost) {
        if (autoOpenActive) { stopAutoOpen(); toast('Out of Gold! Auto-Open stopped.'); }
        else toast('Need ' + pack.cost + ' Gold Crowns!');
        return;
      }
      document.getElementById('packOpeningVisual').innerHTML = buildPackMarkup(pack);
      document.getElementById('packOpeningState').classList.remove('hidden');
      document.getElementById('packResultState').classList.add('hidden');
      document.getElementById('stopAutoOpeningBtn').classList.toggle('hidden', !autoOpenActive);
      document.getElementById('packModal').classList.add('open');

      var waitMs = autoOpenActive ? 380 : 900;
      try {
        var res = await Promise.all([api('/api/packs/open', 'POST', { packId: packId }), new Promise(function(r) { setTimeout(r, waitMs); })]);
        var data = res[0]; USER = data.user; autoOpenCount++; renderHUD();
        var m = data.won, big = ['Epic','Legendary','Chroma','Mystical'].indexOf(m.rarity) !== -1;
        launchConfetti(big);
        document.getElementById('packOpeningState').classList.add('hidden');
        var el = document.getElementById('packResultState'); el.classList.remove('hidden');
        el.innerHTML = '<div class="reveal-pop">' +
          (autoOpenActive ? '<div style="color:#69f0ae;font-weight:700;margin-bottom:6px">🔁 Auto-Opening #' + autoOpenCount + ' (👑 ' + USER.gold + ' left)</div>' : '') +
          (data.isNew ? '<div style="color:var(--gold);font-family:Titan One,sans-serif;font-size:1.15rem;margin-bottom:8px">✨ NEW UNLOCK! ✨</div>' : '') +
          '<div style="display:flex;justify-content:center;margin:12px 0">' + avatarMarkup(m) + '</div>' +
          '<span class="rarity-tag" style="background:' + CONFIG.rarities[m.rarity].color + '">' + m.rarity + '</span>' +
          '<h2 style="font-family:Titan One,sans-serif;margin:12px 0 6px;font-size:1.6rem">' + m.name + '</h2>' +
          '<p class="muted" style="font-size:0.95rem;margin-bottom:18px">' + m.lore + '</p>' +
          '<div style="display:flex;gap:8px;justify-content:center">' +
          (autoOpenActive ? '<button id="resStopAutoBtn" class="btn btn-red" onclick="stopAutoOpen()">⏹ Stop Auto-Open</button>' : '') +
          '<button class="btn btn-gold" style="padding:10px 26px" onclick="closeModal(\\'packModal\\')">Collect</button></div></div>';

        if (autoOpenActive) {
          clearTimeout(autoOpenTimer);
          autoOpenTimer = setTimeout(function() {
            if (autoOpenActive) openPack(packId);
          }, 680);
        }
      } catch (e) { stopAutoOpen(); closeModal('packModal'); toast(e.message); }
    }

    function renderVault() {
      var grid = document.getElementById('vaultGrid'), summary = document.getElementById('vaultSummary');
      if (!USER) { summary.textContent = 'Sign in to inspect your collected Medivals.'; grid.innerHTML = ''; return; }
      var entries = Object.entries(USER.inventory || {});
      var totalOwned = entries.reduce(function(a, e) { return a + e[1]; }, 0);
      summary.textContent = 'Unique Medivals: ' + entries.length + ' / ' + Object.keys(CONFIG.medivals).length + ' • Total Cards: ' + totalOwned;
      entries.sort(function(a, b) { return CONFIG.rarities[CONFIG.medivals[b[0]].rarity].order - CONFIG.rarities[CONFIG.medivals[a[0]].rarity].order; });
      grid.innerHTML = entries.map(function(e) {
        var id = e[0], qty = e[1], m = CONFIG.medivals[id]; if (!m) return '';
        var eq = USER.avatar === id;
        return '<div class="card"><span class="qty-badge">x' + qty + '</span>' + avatarMarkup(m) +
          '<span class="rarity-tag" style="background:' + CONFIG.rarities[m.rarity].color + '">' + m.rarity + '</span>' +
          '<h3>' + m.name + '</h3><p class="muted" style="font-size:0.84rem">' + m.lore + '</p>' +
          '<div style="display:flex;gap:8px;width:100%;margin-top:auto">' +
          '<button class="btn ' + (eq ? 'btn-green' : 'btn-blue') + '" style="flex:1;padding:8px" onclick="equipMedival(\\'' + id + '\\')">' + (eq ? 'Equipped' : 'Equip') + '</button>' +
          '<button class="btn btn-red" style="flex:1;padding:8px" onclick="sellMedival(\\'' + id + '\\')">Sell +' + m.sellValue + '</button></div></div>';
      }).join('');
    }
    async function equipMedival(id) { USER = (await api('/api/vault/equip', 'POST', { medivalId: id })).user; renderHUD(); renderVault(); toast('Avatar updated!'); }
    async function sellMedival(id) { try { var d = await api('/api/vault/sell', 'POST', { medivalId: id }); USER = d.user; renderHUD(); renderVault(); toast('Sold +' + d.gained + ' Gold!'); } catch (e) { toast(e.message); } }

    function switchBazaarView(v) {
      document.getElementById('bazaarPlayerView').classList.toggle('hidden', v !== 'player');
      document.getElementById('bazaarTwilightView').classList.toggle('hidden', v !== 'twilight');
      if (v === 'twilight') renderTwilight();
    }
    async function loadBazaar() { BAZAAR_LISTINGS = (await api('/api/bazaar')).listings; renderBazaar(); }
    function renderBazaar() {
      var search = document.getElementById('bazaarSearch').value.toLowerCase(), rarity = document.getElementById('bazaarRarity').value;
      var filtered = BAZAAR_LISTINGS.filter(function(l) {
        var m = l.medival; if (!m) return false;
        if (rarity !== 'ALL' && m.rarity !== rarity) return false;
        if (search && m.name.toLowerCase().indexOf(search) === -1 && l.seller.toLowerCase().indexOf(search) === -1) return false;
        return true;
      });
      var grid = document.getElementById('bazaarGrid');
      if (!filtered.length) { grid.innerHTML = '<p class="muted">No player listings right now. Click "+ List a Medival" or visit the Twilight Booth!</p>'; return; }
      grid.innerHTML = filtered.map(function(l) {
        var m = l.medival, isMine = USER && l.seller.toLowerCase() === USER.username.toLowerCase();
        return '<div class="card">' + avatarMarkup(m) +
          '<span class="rarity-tag" style="background:' + CONFIG.rarities[m.rarity].color + '">' + m.rarity + '</span>' +
          '<h3>' + m.name + '</h3><p class="muted" style="font-size:0.85rem">Seller: <strong>' + esc(l.seller) + '</strong>' + badgesMarkup(l.sellerBadges) + '</p>' +
          (isMine ? '<button class="btn btn-red" style="width:100%;margin-top:auto" onclick="cancelListing(' + l.id + ')">Cancel Listing</button>'
                  : '<button class="btn btn-gold" style="width:100%;margin-top:auto" onclick="buyListing(' + l.id + ')">Buy — 👑 ' + l.price + '</button>') +
          '</div>';
      }).join('');
    }
    function openListModal() {
      if (!USER) return openAuthModal();
      var entries = Object.entries(USER.inventory || {}); if (!entries.length) return toast('Your Vault is empty!');
      document.getElementById('listSelect').innerHTML = entries.map(function(e) {
        var m = CONFIG.medivals[e[0]];
        return '<option value="' + e[0] + '">' + m.emoji + ' ' + m.name + ' (' + m.rarity + ') — Owned: ' + e[1] + '</option>';
      }).join('');
      document.getElementById('listModal').classList.add('open');
    }
    async function submitListing() {
      try {
        USER = (await api('/api/bazaar/list', 'POST', { medivalId: document.getElementById('listSelect').value, price: parseInt(document.getElementById('listPrice').value, 10) })).user;
        closeModal('listModal'); renderHUD(); renderVault(); await loadBazaar(); toast('Listed on Bazaar!');
      } catch (e) { toast(e.message); }
    }
    async function buyListing(id) {
      if (!USER) return openAuthModal();
      try { var d = await api('/api/bazaar/buy', 'POST', { listingId: id }); USER = d.user; renderHUD(); await loadBazaar(); toast('Bought ' + d.bought.name + '!'); } catch (e) { toast(e.message); }
    }
    async function cancelListing(id) {
      try { USER = (await api('/api/bazaar/cancel', 'POST', { listingId: id })).user; renderHUD(); await loadBazaar(); toast('Listing cancelled.'); } catch (e) { toast(e.message); }
    }
    function renderTwilight() {
      document.getElementById('twilightGrid').innerHTML = CONFIG.twilightTrades.map(function(t) {
        var reward = CONFIG.medivals[t.rewardId];
        var reqs = t.ingredients.map(function(ing) {
          var m = CONFIG.medivals[ing.id], have = USER ? (USER.inventory[ing.id] || 0) : 0;
          return '<div style="font-size:0.86rem;color:' + (have >= ing.qty ? '#69f0ae' : '#ff8a80') + '">' + m.emoji + ' ' + m.name + ': ' + have + '/' + ing.qty + '</div>';
        }).join('');
        return '<div class="card" style="border-color:#7b1fa2">' + avatarMarkup(reward) +
          '<span class="rarity-tag" style="background:' + CONFIG.rarities.Mystical.color + '">Mystical</span><h3>' + reward.name + '</h3>' +
          '<div style="text-align:left;width:100%;background:#18122b;padding:10px;border-radius:12px">' + reqs +
          '<div style="font-size:0.86rem;color:var(--gold);margin-top:4px">👑 ' + t.goldCost + ' Gold Crowns</div></div>' +
          '<button class="btn btn-purple" style="width:100%;margin-top:auto" onclick="craftTwilight(\\'' + t.id + '\\')">Exchange</button></div>';
      }).join('');
    }
    async function craftTwilight(tradeId) {
      if (!USER) return openAuthModal();
      try { var d = await api('/api/bazaar/twilight', 'POST', { tradeId: tradeId }); USER = d.user; renderHUD(); renderTwilight(); launchConfetti(true); toast('🌑 Forged Mystical ' + d.crafted.name + '!'); }
      catch (e) { toast(e.message); }
    }

    async function startQuest() {
      if (!USER) return openAuthModal();
      var data = await api('/api/quest/start', 'POST');
      questSession = { id: data.sessionId, total: data.total, earned: 0, streak: 0 };
      document.getElementById('questArea').classList.remove('hidden'); renderQuestion(data.index, data.question);
    }
    function renderQuestion(index, qObj) {
      document.getElementById('questArea').innerHTML =
        '<div style="display:flex;justify-content:space-between;margin-bottom:14px;font-weight:600"><span>Question ' + (index+1) + ' / ' + questSession.total + '</span><span>🔥 Streak: ' + questSession.streak + ' | 👑 Earned: ' + questSession.earned + '</span></div>' +
        '<h2 style="font-size:1.45rem;margin-bottom:10px">' + qObj.q + '</h2>' +
        '<div class="quest-options">' + qObj.opts.map(function(o, i) { return '<button class="btn opt-btn opt-' + i + '" onclick="answerQuest(' + i + ')">' + o + '</button>'; }).join('') + '</div>';
    }
    async function answerQuest(choice) {
      var data = await api('/api/quest/answer', 'POST', { sessionId: questSession.id, choice: choice });
      USER = data.user; questSession.earned = data.totalEarned; questSession.streak = data.streak; renderHUD();
      toast(data.correct ? '✅ Correct! +' + data.goldGain + ' Gold' : '❌ Incorrect!');
      if (data.chestPending) renderChestRound();
      else if (data.finished) renderQuestSummary();
      else renderQuestion(data.next.index, data.next);
    }
    function renderChestRound() {
      document.getElementById('questArea').innerHTML = '<div style="text-align:center;padding:18px"><h2 style="color:var(--gold)">🎁 3-Streak Bonus! Pick a Chest!</h2><div class="chest-row"><button class="chest" onclick="openChest()">🧰</button><button class="chest" onclick="openChest()">🧰</button><button class="chest" onclick="openChest()">🧰</button></div></div>';
    }
    async function openChest() {
      var d = await api('/api/quest/chest', 'POST', { sessionId: questSession.id });
      USER = d.user; questSession.earned = d.totalEarned; renderHUD(); toast('🧰 +' + d.bonus + ' Bonus Gold!');
      if (d.finished) renderQuestSummary(); else renderQuestion(d.next.index, d.next);
    }
    function renderQuestSummary() {
      launchConfetti(false);
      document.getElementById('questArea').innerHTML = '<div style="text-align:center;padding:20px"><h2 style="color:var(--gold);font-size:1.8rem">🏆 Quest Complete!</h2><p style="font-size:1.2rem;margin:14px 0">Earned <strong>👑 ' + questSession.earned + ' Gold</strong>!</p><button class="btn btn-gold" onclick="startQuest()">Play Again</button> <button class="btn btn-blue" onclick="switchTab(\\'market\\')">Visit Market</button></div>';
    }

    async function loadLeaderboard() {
      var data = await api('/api/leaderboard');
      document.getElementById('onlineCountLabel').textContent = '● ' + data.onlinePlayers.length + ' Online Now';
      document.getElementById('onlineUsersList').innerHTML = data.onlinePlayers.length
        ? data.onlinePlayers.map(function(p) { return '<span class="online-chip">' + p.avatar.emoji + ' ' + esc(p.username) + badgesMarkup(p.badges) + '</span>'; }).join('')
        : 'Sign in so your friends see you online!';
      document.getElementById('ranksBody').innerHTML = data.leaderboard.length
        ? data.leaderboard.map(function(p, i) {
            return '<tr><td><strong>#' + (i+1) + '</strong></td><td>' + (p.online ? '<span style="color:#69f0ae">● Online</span>' : '<span class="muted">○ Offline</span>') + '</td>' +
              '<td><span style="font-size:1.3rem;margin-right:8px">' + p.avatar.emoji + '</span>' + esc(p.username) + badgesMarkup(p.badges) + '</td>' +
              '<td>' + p.uniqueCount + '</td><td>👑 ' + p.gold.toLocaleString() + '</td><td>🏆 ' + p.kingWins + '</td><td><strong>' + p.netWorth.toLocaleString() + '</strong></td></tr>';
          }).join('')
        : '<tr><td colspan="7" class="muted">No players registered yet. Be the first!</td></tr>';
    }

    init();
  </script>
</body>
</html>`;

app.get('/', (req, res) => res.type('html').send(HTML));
app.get('/api/config', (req, res) => res.json({ rarities: RARITIES, badges: BADGES, medivals: MEDIVALS, packs: PACKS, twilightTrades: TWILIGHT_TRADES, hourlyCooldownMs: 3600 * 1000 }));

app.get('/api/chat/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  const client = { res };
  chatClients.add(client);
  sendSSE(res, 'init', { messages: db.chat, online: chatClients.size });
  broadcastChatEvent('online', { online: chatClients.size });
  req.on('close', () => { chatClients.delete(client); broadcastChatEvent('online', { online: chatClients.size }); });
});

app.post('/api/chat', requireAuth, (req, res) => {
  const text = String(req.body.text || '').replace(/\s+/g, ' ').trim();
  if (!text) return res.status(400).json({ error: 'Message cannot be empty.' });
  if (text.length > 240) return res.status(400).json({ error: 'Max 240 characters.' });
  const now = Date.now();
  if (now - (chatCooldowns.get(req.userKey) || 0) < 1200) return res.status(429).json({ error: 'Slow down a moment!' });
  chatCooldowns.set(req.userKey, now);
  pushChatMessage({ id: crypto.randomBytes(8).toString('hex'), type: 'user', username: req.user.username, avatarEmoji: MEDIVALS[req.user.avatar]?.emoji || '👨‍🌾', badges: req.user.badges || [], text, ts: now });
  res.json({ ok: true });
});

app.post('/api/register', (req, res) => {
  const username = String(req.body.username || '').trim(), password = String(req.body.password || '');
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) return res.status(400).json({ error: 'Username must be 3–16 letters/numbers/underscores.' });
  if (password.length < 4) return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  const key = username.toLowerCase();
  if (db.users[key]) return res.status(409).json({ error: 'Username already taken.' });
  db.users[key] = {
    username, passwordHash: hashPassword(password), gold: 120, avatar: 'peasant',
    inventory: { peasant: 1 }, lastHourlyClaim: 0, hourlyStreak: 0, kingWins: 0,
    badges: key === OWNER_KEY ? ['owner'] : [], lastSeen: Date.now()
  };
  saveDB(); broadcastSystemChat(`🎺 ${username} has joined Medivalet!`);
  res.json({ token: createToken(key), user: sanitizeUser(db.users[key]) });
});

app.post('/api/login', (req, res) => {
  const key = String(req.body.username || '').trim().toLowerCase(), user = db.users[key];
  if (!user || !verifyPassword(String(req.body.password || ''), user.passwordHash)) return res.status(401).json({ error: 'Invalid username or password.' });
  ensureOwnerBadge(key, user);
  user.lastSeen = Date.now(); saveDB(); res.json({ token: createToken(key), user: sanitizeUser(user) });
});

app.get('/api/me', requireAuth, (req, res) => res.json({ user: sanitizeUser(req.user) }));
app.post('/api/heartbeat', requireAuth, (req, res) => res.json({ ok: true }));

// Owner Badge Endpoints (Parota12 only)
app.post('/api/badges/give', requireAuth, (req, res) => {
  if (req.userKey !== OWNER_KEY) return res.status(403).json({ error: 'Only Owner Parota12 can give badges!' });
  const targetKey = String(req.body.username || '').trim().toLowerCase();
  const badgeId = String(req.body.badgeId || '');
  const target = db.users[targetKey];
  if (!target) return res.status(404).json({ error: 'Player not found. They must register first.' });
  if (!BADGES[badgeId]) return res.status(400).json({ error: 'Invalid badge.' });
  if (!Array.isArray(target.badges)) target.badges = [];
  if (!target.badges.includes(badgeId)) target.badges.push(badgeId);
  saveDB();
  broadcastSystemChat(`👑 Owner ${req.user.username} gave ${BADGES[badgeId].icon} ${BADGES[badgeId].name} badge to ${target.username}!`);
  res.json({ target: sanitizeUser(target) });
});

app.post('/api/badges/remove', requireAuth, (req, res) => {
  if (req.userKey !== OWNER_KEY) return res.status(403).json({ error: 'Only Owner Parota12 can remove badges!' });
  const targetKey = String(req.body.username || '').trim().toLowerCase();
  const badgeId = String(req.body.badgeId || '');
  const target = db.users[targetKey];
  if (!target) return res.status(404).json({ error: 'Player not found.' });
  if (targetKey === OWNER_KEY && badgeId === 'owner') return res.status(400).json({ error: 'Cannot remove Owner badge from Parota12.' });
  target.badges = (target.badges || []).filter(b => b !== badgeId);
  saveDB();
  res.json({ target: sanitizeUser(target) });
});

app.post('/api/hourly', requireAuth, (req, res) => {
  const now = Date.now(), COOLDOWN = 3600 * 1000, elapsed = now - (req.user.lastHourlyClaim || 0);
  if (elapsed < COOLDOWN) return res.status(400).json({ error: 'Royal Tribute is not ready yet!' });
  req.user.hourlyStreak = (req.user.lastHourlyClaim && elapsed <= COOLDOWN * 3) ? Math.min((req.user.hourlyStreak || 0) + 1, 6) : 1;
  const reward = 200 + (req.user.hourlyStreak - 1) * 25;
  req.user.gold += reward; req.user.lastHourlyClaim = now; saveDB();
  res.json({ reward, streak: req.user.hourlyStreak, user: sanitizeUser(req.user) });
});

app.post('/api/packs/open', requireAuth, (req, res) => {
  const pack = PACKS.find(p => p.id === req.body.packId);
  if (!pack) return res.status(404).json({ error: 'Pack not found.' });
  if (req.user.gold < pack.cost) return res.status(400).json({ error: `Need ${pack.cost} Gold!` });
  const totalWeight = pack.pool.reduce((s, i) => s + i.weight, 0);
  let roll = Math.random() * totalWeight, wonId = pack.pool[0].id;
  for (const item of pack.pool) { roll -= item.weight; if (roll <= 0) { wonId = item.id; break; } }
  const won = MEDIVALS[wonId], isNew = !req.user.inventory[wonId];
  req.user.gold -= pack.cost; req.user.inventory[wonId] = (req.user.inventory[wonId] || 0) + 1; saveDB();
  if (won.rarity === 'Legendary' || won.rarity === 'Chroma') broadcastSystemChat(`✨ ${req.user.username} unboxed ${won.emoji} ${won.name} (${won.rarity}) from ${pack.name}!`);
  res.json({ won, isNew, user: sanitizeUser(req.user) });
});

app.post('/api/vault/equip', requireAuth, (req, res) => {
  const id = req.body.medivalId;
  if (!req.user.inventory[id]) return res.status(400).json({ error: 'Not owned.' });
  req.user.avatar = id; saveDB(); res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/vault/sell', requireAuth, (req, res) => {
  const id = req.body.medivalId, item = MEDIVALS[id];
  if (!item || !req.user.inventory[id]) return res.status(400).json({ error: 'Cannot sell.' });
  req.user.inventory[id] -= 1;
  if (req.user.inventory[id] <= 0) { delete req.user.inventory[id]; if (req.user.avatar === id) req.user.avatar = Object.keys(req.user.inventory)[0] || 'peasant'; }
  req.user.gold += item.sellValue; saveDB(); res.json({ gained: item.sellValue, user: sanitizeUser(req.user) });
});

app.get('/api/bazaar', (req, res) => {
  const listings = db.bazaar.map(l => ({
    ...l,
    medival: MEDIVALS[l.medivalId],
    sellerBadges: db.users[l.seller.toLowerCase()]?.badges || []
  })).sort((a, b) => b.createdAt - a.createdAt);
  res.json({ listings });
});

app.post('/api/bazaar/list', requireAuth, (req, res) => {
  const medivalId = req.body.medivalId, price = parseInt(req.body.price, 10);
  if (!MEDIVALS[medivalId]) return res.status(404).json({ error: 'Invalid Medival.' });
  if (!Number.isInteger(price) || price < 10 || price > 1000000) return res.status(400).json({ error: 'Price must be 10–1,000,000 Gold.' });
  if (!req.user.inventory[medivalId]) return res.status(400).json({ error: 'Not owned.' });
  req.user.inventory[medivalId] -= 1;
  if (req.user.inventory[medivalId] <= 0) { delete req.user.inventory[medivalId]; if (req.user.avatar === medivalId) req.user.avatar = Object.keys(req.user.inventory)[0] || 'peasant'; }
  db.bazaar.push({ id: db.nextListingId++, seller: req.user.username, medivalId, price, createdAt: Date.now() });
  saveDB(); res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/bazaar/buy', requireAuth, (req, res) => {
  const idx = db.bazaar.findIndex(l => l.id === parseInt(req.body.listingId, 10));
  if (idx === -1) return res.status(404).json({ error: 'Already sold.' });
  const listing = db.bazaar[idx];
  if (listing.seller.toLowerCase() === req.userKey) return res.status(400).json({ error: 'Cancel your own listing instead.' });
  if (req.user.gold < listing.price) return res.status(400).json({ error: 'Not enough Gold!' });
  req.user.gold -= listing.price; req.user.inventory[listing.medivalId] = (req.user.inventory[listing.medivalId] || 0) + 1;
  if (db.users[listing.seller.toLowerCase()]) db.users[listing.seller.toLowerCase()].gold += listing.price;
  db.bazaar.splice(idx, 1); saveDB(); res.json({ bought: MEDIVALS[listing.medivalId], user: sanitizeUser(req.user) });
});

app.post('/api/bazaar/cancel', requireAuth, (req, res) => {
  const idx = db.bazaar.findIndex(l => l.id === parseInt(req.body.listingId, 10));
  if (idx === -1) return res.status(404).json({ error: 'Not found.' });
  if (db.bazaar[idx].seller.toLowerCase() !== req.userKey) return res.status(403).json({ error: 'Not yours.' });
  req.user.inventory[db.bazaar[idx].medivalId] = (req.user.inventory[db.bazaar[idx].medivalId] || 0) + 1;
  db.bazaar.splice(idx, 1); saveDB(); res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/bazaar/twilight', requireAuth, (req, res) => {
  const trade = TWILIGHT_TRADES.find(t => t.id === req.body.tradeId);
  if (!trade) return res.status(404).json({ error: 'Offer not found.' });
  if (req.user.gold < trade.goldCost) return res.status(400).json({ error: `Requires ${trade.goldCost} Gold.` });
  for (const ing of trade.ingredients) if ((req.user.inventory[ing.id] || 0) < ing.qty) return res.status(400).json({ error: `Not enough ${MEDIVALS[ing.id].name}!` });
  req.user.gold -= trade.goldCost;
  for (const ing of trade.ingredients) { req.user.inventory[ing.id] -= ing.qty; if (req.user.inventory[ing.id] <= 0) delete req.user.inventory[ing.id]; }
  const crafted = MEDIVALS[trade.rewardId];
  req.user.inventory[trade.rewardId] = (req.user.inventory[trade.rewardId] || 0) + 1;
  if (!req.user.inventory[req.user.avatar]) req.user.avatar = trade.rewardId;
  saveDB(); broadcastSystemChat(`🌑 ${req.user.username} forged Mystical ${crafted.emoji} ${crafted.name}!`);
  res.json({ crafted, user: sanitizeUser(req.user) });
});

app.post('/api/quest/start', requireAuth, (req, res) => {
  const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 8), sessionId = crypto.randomBytes(12).toString('hex');
  questSessions.set(sessionId, { userKey: req.userKey, questions: shuffled, index: 0, streak: 0, earnedGold: 0, chestPending: false });
  res.json({ sessionId, total: shuffled.length, index: 0, question: { q: shuffled[0].q, opts: shuffled[0].opts } });
});

app.post('/api/quest/answer', requireAuth, (req, res) => {
  const session = questSessions.get(req.body.sessionId);
  if (!session || session.userKey !== req.userKey) return res.status(400).json({ error: 'Quest expired.' });
  if (session.chestPending) return res.status(400).json({ error: 'Open your chest first!' });
  const current = session.questions[session.index], correct = parseInt(req.body.choice, 10) === current.a;
  let goldGain = 0;
  if (correct) { session.streak += 1; goldGain = 10 + Math.min(session.streak * 4, 24); session.earnedGold += goldGain; req.user.gold += goldGain; if (session.streak % 3 === 0) session.chestPending = true; saveDB(); }
  else session.streak = 0;
  session.index += 1;
  const finished = session.index >= session.questions.length && !session.chestPending, nextQ = session.index < session.questions.length ? session.questions[session.index] : null;
  if (finished) questSessions.delete(req.body.sessionId);
  res.json({ correct, goldGain, streak: session.streak, totalEarned: session.earnedGold, chestPending: session.chestPending, finished, next: nextQ ? { index: session.index, q: nextQ.q, opts: nextQ.opts } : null, user: sanitizeUser(req.user) });
});

app.post('/api/quest/chest', requireAuth, (req, res) => {
  const session = questSessions.get(req.body.sessionId);
  if (!session || session.userKey !== req.userKey || !session.chestPending) return res.status(400).json({ error: 'No chest.' });
  const bonus = [25, 40, 65][Math.floor(Math.random() * 3)];
  session.earnedGold += bonus; session.chestPending = false; req.user.gold += bonus; saveDB();
  const finished = session.index >= session.questions.length, nextQ = !finished ? session.questions[session.index] : null;
  if (finished) questSessions.delete(req.body.sessionId);
  res.json({ bonus, totalEarned: session.earnedGold, finished, next: nextQ ? { index: session.index, q: nextQ.q, opts: nextQ.opts } : null, user: sanitizeUser(req.user) });
});

app.post('/api/castle/start', requireAuth, (req, res) => {
  const runId = crypto.randomBytes(10).toString('hex');
  castleRuns.set(runId, { userKey: req.userKey, expectedLevel: 0, coinsInLevel: 0 });
  res.json({ runId });
});

app.post('/api/castle/coin', requireAuth, (req, res) => {
  const run = castleRuns.get(req.body.runId);
  if (!run || run.userKey !== req.userKey || run.coinsInLevel >= 6) return res.json({ user: sanitizeUser(req.user) });
  run.coinsInLevel += 1; req.user.gold += 8; saveDB(); res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/castle/clear', requireAuth, (req, res) => {
  const run = castleRuns.get(req.body.runId), lvl = parseInt(req.body.levelIndex, 10);
  if (!run || run.userKey !== req.userKey || lvl !== run.expectedLevel) return res.status(400).json({ error: 'Invalid run.' });
  const reward = CASTLE_REWARDS[lvl] || 35;
  req.user.gold += reward; run.coinsInLevel = 0;
  if (lvl === 4) { req.user.kingWins = (req.user.kingWins || 0) + 1; castleRuns.delete(req.body.runId); broadcastSystemChat(`👑 ${req.user.username} passed all 5 Castle Run levels and reached THE KING! (+${reward} Gold)`); }
  else run.expectedLevel += 1;
  saveDB(); res.json({ reward, user: sanitizeUser(req.user) });
});

app.get('/api/leaderboard', (req, res) => {
  const now = Date.now();
  const players = Object.values(db.users).map(u => {
    const uniqueCount = Object.keys(u.inventory || {}).length;
    const totalValue = Object.entries(u.inventory || {}).reduce((acc, [id, qty]) => acc + (MEDIVALS[id]?.sellValue || 0) * qty, 0);
    return { username: u.username, online: now - (u.lastSeen || 0) < 30000, gold: u.gold, avatar: MEDIVALS[u.avatar] || MEDIVALS.peasant, badges: u.badges || [], uniqueCount, kingWins: u.kingWins || 0, netWorth: u.gold + totalValue };
  }).sort((a, b) => b.netWorth - a.netWorth);
  res.json({ leaderboard: players.slice(0, 30), onlinePlayers: players.filter(p => p.online) });
});

app.listen(PORT, () => console.log(`🏰 Medivalet running on port ${PORT}`));
```
