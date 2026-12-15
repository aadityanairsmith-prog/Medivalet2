const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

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

const MEDIVALS = {
  // Peasant's Pouch
  peasant:      { id: 'peasant', name: 'Village Farmer', emoji: '👨‍🌾', rarity: 'Common', sellValue: 5, lore: 'Works the royal fields from dawn till dusk.' },
  baker:        { id: 'baker', name: 'Royal Baker', emoji: '🥖', rarity: 'Common', sellValue: 5, lore: 'Bakes loaves tough enough to double as shields.' },
  blacksmith:   { id: 'blacksmith', name: 'Iron Blacksmith', emoji: '⚒️', rarity: 'Uncommon', sellValue: 12, lore: 'Forges blades for the castle garrison.' },
  bard:         { id: 'bard', name: 'Wandering Bard', emoji: '🪕', rarity: 'Rare', sellValue: 25, lore: 'Knows every ballad across seven kingdoms.' },
  knight:       { id: 'knight', name: 'Silver Knight', emoji: '🛡️', rarity: 'Epic', sellValue: 60, lore: 'Sworn defender of the Stone Citadel.' },
  king:         { id: 'king', name: 'King Arthur', emoji: '👑', rarity: 'Legendary', sellValue: 200, lore: 'Wielder of the legendary sword of Camelot.' },
  golden_crown: { id: 'golden_crown', name: 'Gilded Crown', emoji: '✨', rarity: 'Chroma', sellValue: 800, lore: 'Shimmers with the light of a thousand suns.' },

  // Defense Pack
  hammer: { id: 'hammer', name: 'Hammer', emoji: '🔨', rarity: 'Uncommon', sellValue: 18, lore: 'Crushes heavy shields and castle doors.' },
  knife:  { id: 'knife', name: 'Knife', emoji: '🔪', rarity: 'Rare', sellValue: 45, lore: 'Swift hidden blade carried by royal scouts.' },
  sword:  { id: 'sword', name: 'Sword', emoji: '⚔️', rarity: 'Epic', sellValue: 130, lore: 'Balanced steel forged for frontline knights.' },
  catana: { id: 'catana', name: 'Catana', emoji: '🗡️', rarity: 'Legendary', sellValue: 450, lore: 'Razor-sharp curved blade of master duelists.' },
  cannon: { id: 'cannon', name: 'Cannon', emoji: '💣', rarity: 'Chroma', sellValue: 1600, lore: 'Thundering siege artillery that shakes fortress walls!' },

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

  // Twilight Merchant Exclusives (Mystical)
  twilight_templar: { id: 'twilight_templar', name: 'Twilight Templar', emoji: '🌑', rarity: 'Mystical', sellValue: 2200, lore: 'Crafted only inside the Twilight Bazaar.' },
  obsidian_pharaoh: { id: 'obsidian_pharaoh', name: 'Obsidian Pharaoh', emoji: '💠', rarity: 'Mystical', sellValue: 2600, lore: 'Ruler of the midnight sands.' },
  chrono_owl:       { id: 'chrono_owl', name: 'Oracle of Delphi', emoji: '🦉', rarity: 'Mystical', sellValue: 3000, lore: 'Sees every era from bronze to iron.' },
  astral_maharaja:  { id: 'astral_maharaja', name: 'Astral Maharaja', emoji: '🪷', rarity: 'Mystical', sellValue: 3800, lore: 'Ascended monarch of the celestial court.' }
};

const PACKS = [
  {
    id: 'peasant_pouch', name: "Peasant's Pouch", cost: 20, icon: '🎒',
    c1: '#c67c4e', c2: '#6d3b1e', trim: '#522a13',
    pool: [
      { id: 'peasant', weight: 40 }, { id: 'baker', weight: 30 }, { id: 'blacksmith', weight: 18 },
      { id: 'bard', weight: 8 }, { id: 'knight', weight: 3.2 }, { id: 'king', weight: 0.7 }, { id: 'golden_crown', weight: 0.1 }
    ]
  },
  {
    id: 'defense_pack', name: 'Defense Pack', cost: 50, icon: '🛡️',
    c1: '#607d8b', c2: '#263238', trim: '#171f24',
    pool: [
      { id: 'hammer', weight: 48 }, { id: 'knife', weight: 28 }, { id: 'sword', weight: 16 },
      { id: 'catana', weight: 7 }, { id: 'cannon', weight: 1 }
    ]
  },
  {
    id: 'roman_pack', name: 'Roman Legion Pack', cost: 35, icon: '🏛️',
    c1: '#ef5350', c2: '#8e1b1b', trim: '#631111',
    pool: [
      { id: 'legionary', weight: 38 }, { id: 'gladiator', weight: 30 }, { id: 'charioteer', weight: 19 },
      { id: 'senator', weight: 9 }, { id: 'centurion', weight: 3 }, { id: 'caesar', weight: 0.85 }, { id: 'aquila', weight: 0.15 }
    ]
  },
  {
    id: 'egypt_pack', name: 'Ancient Egypt Pack', cost: 40, icon: '🐪',
    c1: '#ffca28', c2: '#b26a00', trim: '#7a4600',
    pool: [
      { id: 'scribe', weight: 38 }, { id: 'mummy', weight: 30 }, { id: 'sphinx', weight: 18 },
      { id: 'anubis', weight: 10 }, { id: 'pharaoh', weight: 3.2 }, { id: 'cleopatra', weight: 0.65 }, { id: 'scarab', weight: 0.15 }
    ]
  },
  {
    id: 'greek_pack', name: 'Greek Odyssey Pack', cost: 45, icon: '🏺',
    c1: '#29b6f6', c2: '#01579b', trim: '#013a6b',
    pool: [
      { id: 'hoplite', weight: 38 }, { id: 'minotaur', weight: 28 }, { id: 'pegasus', weight: 20 },
      { id: 'medusa', weight: 9 }, { id: 'athena', weight: 4.2 }, { id: 'zeus', weight: 0.65 }, { id: 'golden_fleece', weight: 0.15 }
    ]
  },
  {
    id: 'kings_pack', name: "King's Pack", cost: 60, icon: '👑',
    c1: '#ec407a', c2: '#7b1fa2', trim: '#4a0d66',
    pool: [
      { id: 'squire', weight: 32 }, { id: 'duke', weight: 26 }, { id: 'shogun', weight: 18 },
      { id: 'sultan', weight: 11 }, { id: 'maharaja', weight: 7 }, { id: 'high_king', weight: 3.8 },
      { id: 'emperor', weight: 1.5 }, { id: 'empress', weight: 0.5 }, { id: 'sovereign_chroma', weight: 0.2 }
    ]
  },
  {
    id: 'myth_pack', name: 'Myth & Dragon Pack', cost: 75, icon: '🐉',
    c1: '#7e57c2', c2: '#311b92', trim: '#1d0e5e',
    pool: [
      { id: 'goblin', weight: 34 }, { id: 'unicorn', weight: 28 }, { id: 'wizard', weight: 20 },
      { id: 'paladin', weight: 11 }, { id: 'dragon', weight: 5 }, { id: 'phoenix', weight: 1.6 }, { id: 'celestial_wyrm', weight: 0.4 }
    ]
  }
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

// ================= PERSISTENCE (NO NPCs) =================

function createInitialDB() {
  return {
    secret: crypto.randomBytes(32).toString('hex'),
    nextListingId: 1,
    users: {},
    bazaar: [],
    chat: [
      { id: 'sys-init', type: 'system', text: '🏰 Welcome to Medivalet! Pass all 5 Castle Run levels to reach the King!', ts: Date.now() }
    ]
  };
}

let db;
try {
  if (fs.existsSync(DB_PATH)) {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (!Array.isArray(db.chat)) db.chat = [];
    if (!Array.isArray(db.bazaar)) db.bazaar = [];
    if (!db.users) db.users = {};
  } else {
    db = createInitialDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  }
} catch {
  db = createInitialDB();
}

function saveDB() {
  const tmpPath = DB_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2));
  fs.renameSync(tmpPath, DB_PATH);
}

const questSessions = new Map();
const castleRuns = new Map();
const chatCooldowns = new Map();
const chatClients = new Set();

// ================= LIVE CHAT SSE =================

function sendSSE(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function broadcastChatEvent(event, data) {
  for (const client of chatClients) {
    try { sendSSE(client.res, event, data); }
    catch { chatClients.delete(client); }
  }
}

function pushChatMessage(msg) {
  db.chat.push(msg);
  if (db.chat.length > 50) db.chat = db.chat.slice(-50);
  saveDB();
  broadcastChatEvent('message', msg);
}

function broadcastSystemChat(text) {
  pushChatMessage({
    id: crypto.randomBytes(8).toString('hex'),
    type: 'system',
    text,
    ts: Date.now()
  });
}

setInterval(() => {
  for (const client of chatClients) {
    try { client.res.write(':ping\n\n'); }
    catch { chatClients.delete(client); }
  }
}, 20000);

// ================= AUTH =================

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, key] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

function createToken(userKey) {
  const payload = Buffer.from(JSON.stringify({ u: userKey, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', db.secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', db.secret).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return db.users[data.u] ? data.u : null;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  const userKey = verifyToken(token);
  if (!userKey) return res.status(401).json({ error: 'Please sign in first!' });
  req.userKey = userKey;
  req.user = db.users[userKey];
  req.user.lastSeen = Date.now();
  next();
}

function sanitizeUser(user) {
  return {
    username: user.username,
    gold: user.gold,
    avatar: user.avatar,
    inventory: user.inventory,
    lastHourlyClaim: user.lastHourlyClaim,
    hourlyStreak: user.hourlyStreak,
    kingWins: user.kingWins || 0
  };
}

// ================= ROUTES =================

app.get('/api/config', (req, res) => {
  res.json({
    rarities: RARITIES,
    medivals: MEDIVALS,
    packs: PACKS,
    twilightTrades: TWILIGHT_TRADES,
    hourlyCooldownMs: 3600 * 1000
  });
});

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

  req.on('close', () => {
    chatClients.delete(client);
    broadcastChatEvent('online', { online: chatClients.size });
  });
});

app.post('/api/chat', requireAuth, (req, res) => {
  const text = String(req.body.text || '').replace(/\s+/g, ' ').trim();
  if (!text) return res.status(400).json({ error: 'Message cannot be empty.' });
  if (text.length > 240) return res.status(400).json({ error: 'Max 240 characters.' });

  const now = Date.now();
  const last = chatCooldowns.get(req.userKey) || 0;
  if (now - last < 1200) return res.status(429).json({ error: 'Slow down a moment!' });
  chatCooldowns.set(req.userKey, now);

  pushChatMessage({
    id: crypto.randomBytes(8).toString('hex'),
    type: 'user',
    username: req.user.username,
    avatarEmoji: MEDIVALS[req.user.avatar]?.emoji || '👨‍🌾',
    text,
    ts: now
  });
  res.json({ ok: true });
});

app.post('/api/register', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) {
    return res.status(400).json({ error: 'Username must be 3–16 characters (letters, numbers, underscores).' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }

  const key = username.toLowerCase();
  if (db.users[key]) return res.status(409).json({ error: 'That royal name is already taken.' });

  db.users[key] = {
    username,
    passwordHash: hashPassword(password),
    gold: 120,
    avatar: 'peasant',
    inventory: { peasant: 1 },
    lastHourlyClaim: 0,
    hourlyStreak: 0,
    kingWins: 0,
    lastSeen: Date.now()
  };
  saveDB();
  broadcastSystemChat(`🎺 ${username} has joined Medivalet!`);
  res.json({ token: createToken(key), user: sanitizeUser(db.users[key]) });
});

app.post('/api/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const key = username.toLowerCase();
  const user = db.users[key];

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  user.lastSeen = Date.now();
  saveDB();
  res.json({ token: createToken(key), user: sanitizeUser(user) });
});

app.get('/api/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/heartbeat', requireAuth, (req, res) => {
  res.json({ ok: true });
});

// Hourly Tribute
app.post('/api/hourly', requireAuth, (req, res) => {
  const now = Date.now();
  const COOLDOWN = 3600 * 1000;
  const elapsed = now - (req.user.lastHourlyClaim || 0);
  if (elapsed < COOLDOWN) return res.status(400).json({ error: 'Your next Royal Tribute is not ready yet!' });

  req.user.hourlyStreak = (req.user.lastHourlyClaim && elapsed <= COOLDOWN * 3)
    ? Math.min((req.user.hourlyStreak || 0) + 1, 6)
    : 1;
  const reward = 200 + (req.user.hourlyStreak - 1) * 25;
  req.user.gold += reward;
  req.user.lastHourlyClaim = now;
  saveDB();
  res.json({ reward, streak: req.user.hourlyStreak, user: sanitizeUser(req.user) });
});

// Packs
app.post('/api/packs/open', requireAuth, (req, res) => {
  const pack = PACKS.find(p => p.id === req.body.packId);
  if (!pack) return res.status(404).json({ error: 'Pack not found.' });
  if (req.user.gold < pack.cost) return res.status(400).json({ error: `Need ${pack.cost} Gold Crowns!` });

  const totalWeight = pack.pool.reduce((s, i) => s + i.weight, 0);
  let roll = Math.random() * totalWeight;
  let wonId = pack.pool[0].id;
  for (const item of pack.pool) {
    roll -= item.weight;
    if (roll <= 0) { wonId = item.id; break; }
  }

  const won = MEDIVALS[wonId];
  const isNew = !req.user.inventory[wonId];
  req.user.gold -= pack.cost;
  req.user.inventory[wonId] = (req.user.inventory[wonId] || 0) + 1;
  saveDB();

  if (won.rarity === 'Legendary' || won.rarity === 'Chroma') {
    broadcastSystemChat(`✨ ${req.user.username} unboxed ${won.emoji} ${won.name} (${won.rarity}) from ${pack.name}!`);
  }
  res.json({ won, isNew, user: sanitizeUser(req.user) });
});

// Vault
app.post('/api/vault/equip', requireAuth, (req, res) => {
  const id = req.body.medivalId;
  if (!req.user.inventory[id]) return res.status(400).json({ error: 'You do not own that Medival.' });
  req.user.avatar = id;
  saveDB();
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/vault/sell', requireAuth, (req, res) => {
  const id = req.body.medivalId;
  const item = MEDIVALS[id];
  if (!item || !req.user.inventory[id]) return res.status(400).json({ error: 'Cannot sell item.' });

  req.user.inventory[id] -= 1;
  if (req.user.inventory[id] <= 0) {
    delete req.user.inventory[id];
    if (req.user.avatar === id) req.user.avatar = Object.keys(req.user.inventory)[0] || 'peasant';
  }
  req.user.gold += item.sellValue;
  saveDB();
  res.json({ gained: item.sellValue, user: sanitizeUser(req.user) });
});

// Bazaar
app.get('/api/bazaar', (req, res) => {
  const listings = db.bazaar.map(l => ({ ...l, medival: MEDIVALS[l.medivalId] })).sort((a, b) => b.createdAt - a.createdAt);
  res.json({ listings });
});

app.post('/api/bazaar/list', requireAuth, (req, res) => {
  const medivalId = req.body.medivalId;
  const price = parseInt(req.body.price, 10);
  if (!MEDIVALS[medivalId]) return res.status(404).json({ error: 'Invalid Medival.' });
  if (!Number.isInteger(price) || price < 10 || price > 1000000) return res.status(400).json({ error: 'Price must be 10–1,000,000 Gold.' });
  if (!req.user.inventory[medivalId]) return res.status(400).json({ error: 'You do not own this Medival.' });

  req.user.inventory[medivalId] -= 1;
  if (req.user.inventory[medivalId] <= 0) {
    delete req.user.inventory[medivalId];
    if (req.user.avatar === medivalId) req.user.avatar = Object.keys(req.user.inventory)[0] || 'peasant';
  }

  const listing = { id: db.nextListingId++, seller: req.user.username, medivalId, price, createdAt: Date.now() };
  db.bazaar.push(listing);
  saveDB();
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/bazaar/buy', requireAuth, (req, res) => {
  const listingId = parseInt(req.body.listingId, 10);
  const idx = db.bazaar.findIndex(l => l.id === listingId);
  if (idx === -1) return res.status(404).json({ error: 'Listing already sold.' });
  const listing = db.bazaar[idx];
  if (listing.seller.toLowerCase() === req.userKey) return res.status(400).json({ error: 'Cancel your own listing instead.' });
  if (req.user.gold < listing.price) return res.status(400).json({ error: 'Not enough Gold Crowns!' });

  req.user.gold -= listing.price;
  req.user.inventory[listing.medivalId] = (req.user.inventory[listing.medivalId] || 0) + 1;
  const sellerUser = db.users[listing.seller.toLowerCase()];
  if (sellerUser) sellerUser.gold += listing.price;

  db.bazaar.splice(idx, 1);
  saveDB();
  res.json({ bought: MEDIVALS[listing.medivalId], user: sanitizeUser(req.user) });
});

app.post('/api/bazaar/cancel', requireAuth, (req, res) => {
  const listingId = parseInt(req.body.listingId, 10);
  const idx = db.bazaar.findIndex(l => l.id === listingId);
  if (idx === -1) return res.status(404).json({ error: 'Listing not found.' });
  const listing = db.bazaar[idx];
  if (listing.seller.toLowerCase() !== req.userKey) return res.status(403).json({ error: 'Not your listing.' });

  req.user.inventory[listing.medivalId] = (req.user.inventory[listing.medivalId] || 0) + 1;
  db.bazaar.splice(idx, 1);
  saveDB();
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/bazaar/twilight', requireAuth, (req, res) => {
  const trade = TWILIGHT_TRADES.find(t => t.id === req.body.tradeId);
  if (!trade) return res.status(404).json({ error: 'Offer not found.' });
  if (req.user.gold < trade.goldCost) return res.status(400).json({ error: `Requires ${trade.goldCost} Gold.` });
  for (const ing of trade.ingredients) {
    if ((req.user.inventory[ing.id] || 0) < ing.qty) return res.status(400).json({ error: `Not enough ${MEDIVALS[ing.id].name}!` });
  }

  req.user.gold -= trade.goldCost;
  for (const ing of trade.ingredients) {
    req.user.inventory[ing.id] -= ing.qty;
    if (req.user.inventory[ing.id] <= 0) delete req.user.inventory[ing.id];
  }
  const crafted = MEDIVALS[trade.rewardId];
  req.user.inventory[trade.rewardId] = (req.user.inventory[trade.rewardId] || 0) + 1;
  if (!req.user.inventory[req.user.avatar]) req.user.avatar = trade.rewardId;
  saveDB();

  broadcastSystemChat(`🌑 ${req.user.username} forged the Mystical ${crafted.emoji} ${crafted.name}!`);
  res.json({ crafted, user: sanitizeUser(req.user) });
});

// Trivia Quest
app.post('/api/quest/start', requireAuth, (req, res) => {
  const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 8);
  const sessionId = crypto.randomBytes(12).toString('hex');
  questSessions.set(sessionId, { userKey: req.userKey, questions: shuffled, index: 0, streak: 0, earnedGold: 0, chestPending: false });
  res.json({ sessionId, total: shuffled.length, index: 0, question: { q: shuffled[0].q, opts: shuffled[0].opts } });
});

app.post('/api/quest/answer', requireAuth, (req, res) => {
  const { sessionId, choice } = req.body;
  const session = questSessions.get(sessionId);
  if (!session || session.userKey !== req.userKey) return res.status(400).json({ error: 'Quest expired.' });
  if (session.chestPending) return res.status(400).json({ error: 'Open your Royal Chest first!' });

  const current = session.questions[session.index];
  const correct = parseInt(choice, 10) === current.a;
  let goldGain = 0;

  if (correct) {
    session.streak += 1;
    goldGain = 10 + Math.min(session.streak * 4, 24);
    session.earnedGold += goldGain;
    req.user.gold += goldGain;
    if (session.streak % 3 === 0) session.chestPending = true;
    saveDB();
  } else {
    session.streak = 0;
  }

  session.index += 1;
  const finished = session.index >= session.questions.length && !session.chestPending;
  const nextQ = session.index < session.questions.length ? session.questions[session.index] : null;
  if (finished) questSessions.delete(sessionId);

  res.json({
    correct, goldGain, streak: session.streak, totalEarned: session.earnedGold,
    chestPending: session.chestPending, finished,
    next: nextQ ? { index: session.index, q: nextQ.q, opts: nextQ.opts } : null,
    user: sanitizeUser(req.user)
  });
});

app.post('/api/quest/chest', requireAuth, (req, res) => {
  const session = questSessions.get(req.body.sessionId);
  if (!session || session.userKey !== req.userKey || !session.chestPending) return res.status(400).json({ error: 'No chest.' });

  const bonus = [25, 40, 65][Math.floor(Math.random() * 3)];
  session.earnedGold += bonus;
  session.chestPending = false;
  req.user.gold += bonus;
  saveDB();

  const finished = session.index >= session.questions.length;
  const nextQ = !finished ? session.questions[session.index] : null;
  if (finished) questSessions.delete(req.body.sessionId);

  res.json({
    bonus, totalEarned: session.earnedGold, finished,
    next: nextQ ? { index: session.index, q: nextQ.q, opts: nextQ.opts } : null,
    user: sanitizeUser(req.user)
  });
});

// Castle Run (Server-Saved Progress & Rewards)
app.post('/api/castle/start', requireAuth, (req, res) => {
  const runId = crypto.randomBytes(10).toString('hex');
  castleRuns.set(runId, { userKey: req.userKey, expectedLevel: 0, coinsInLevel: 0 });
  res.json({ runId });
});

app.post('/api/castle/coin', requireAuth, (req, res) => {
  const run = castleRuns.get(req.body.runId);
  if (!run || run.userKey !== req.userKey || run.coinsInLevel >= 6) return res.json({ user: sanitizeUser(req.user) });
  run.coinsInLevel += 1;
  req.user.gold += 8;
  saveDB();
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/castle/clear', requireAuth, (req, res) => {
  const run = castleRuns.get(req.body.runId);
  const lvl = parseInt(req.body.levelIndex, 10);
  if (!run || run.userKey !== req.userKey || lvl !== run.expectedLevel) {
    return res.status(400).json({ error: 'Invalid castle run.' });
  }
  const reward = CASTLE_REWARDS[lvl] || 35;
  req.user.gold += reward;
  run.coinsInLevel = 0;

  if (lvl === 4) {
    req.user.kingWins = (req.user.kingWins || 0) + 1;
    castleRuns.delete(req.body.runId);
    broadcastSystemChat(`👑 ${req.user.username} passed all 5 Castle Run levels and reached THE KING! (+${reward} Gold)`);
  } else {
    run.expectedLevel += 1;
  }
  saveDB();
  res.json({ reward, user: sanitizeUser(req.user) });
});

// Leaderboard & Online Presence
app.get('/api/leaderboard', (req, res) => {
  const now = Date.now();
  const players = Object.values(db.users).map(u => {
    const uniqueCount = Object.keys(u.inventory || {}).length;
    const totalValue = Object.entries(u.inventory || {}).reduce((acc, [id, qty]) => acc + (MEDIVALS[id]?.sellValue || 0) * qty, 0);
    return {
      username: u.username,
      online: now - (u.lastSeen || 0) < 30000,
      gold: u.gold,
      avatar: MEDIVALS[u.avatar] || MEDIVALS.peasant,
      uniqueCount,
      kingWins: u.kingWins || 0,
      netWorth: u.gold + totalValue
    };
  });

  players.sort((a, b) => b.netWorth - a.netWorth);
  const onlinePlayers = players.filter(p => p.online);
  res.json({ leaderboard: players.slice(0, 30), onlinePlayers });
});

app.listen(PORT, () => {
  console.log(`🏰 Medivalet running on port ${PORT}`);
});