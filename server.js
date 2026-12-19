const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'db.json');
const DATABASE_URL = process.env.DATABASE_URL;

app.use(express.json());

const RARITIES = {
  Common: { color: '#78909c', order: 1 }, Uncommon: { color: '#2e7d32', order: 2 },
  Rare: { color: '#1565c0', order: 3 }, Epic: { color: '#c62828', order: 4 },
  Legendary: { color: '#ef6c00', order: 5 }, Chroma: { color: '#d81b60', order: 6 },
  Mystical: { color: '#6a1b9a', order: 7 }
};

const BADGES = {
  owner:     { id: 'owner', name: 'Owner', icon: '👑', color: '#f5b935', text: '#2b1d04' },
  co_owner:  { id: 'co_owner', name: 'Co-Owner', icon: '⚜️', color: '#e91e63', text: '#fff' },
  mousrees:  { id: 'mousrees', name: 'Mousrees', icon: '🏅', color: '#fb8c00', text: '#fff' },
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
  peasant: { id: 'peasant', name: 'Village Farmer', emoji: '👨‍🌾', rarity: 'Common', sellValue: 5, lore: 'Works the royal fields from dawn till dusk.' },
  baker: { id: 'baker', name: 'Royal Baker', emoji: '🥖', rarity: 'Common', sellValue: 5, lore: 'Bakes loaves tough enough to double as shields.' },
  blacksmith: { id: 'blacksmith', name: 'Iron Blacksmith', emoji: '⚒️', rarity: 'Uncommon', sellValue: 12, lore: 'Forges blades for the castle garrison.' },
  bard: { id: 'bard', name: 'Wandering Bard', emoji: '🪕', rarity: 'Rare', sellValue: 25, lore: 'Knows every ballad across seven kingdoms.' },
  knight: { id: 'knight', name: 'Silver Knight', emoji: '🛡️', rarity: 'Epic', sellValue: 60, lore: 'Sworn defender of the Stone Citadel.' },
  king: { id: 'king', name: 'King Arthur', emoji: '👑', rarity: 'Legendary', sellValue: 200, lore: 'Wielder of the legendary sword of Camelot.' },
  golden_crown: { id: 'golden_crown', name: 'Gilded Crown', emoji: '✨', rarity: 'Chroma', sellValue: 800, lore: 'Shimmers with the light of a thousand suns.' },

  chariot_scout: { id: 'chariot_scout', name: 'Chariot Scout', emoji: '🐎', rarity: 'Common', sellValue: 6, lore: 'Races across the Indus valley at sunrise.' },
  spice_merchant: { id: 'spice_merchant', name: 'Spice Merchant', emoji: '🌶️', rarity: 'Common', sellValue: 6, lore: 'Trades cardamom, saffron, and fine silk.' },
  yoga_sage: { id: 'yoga_sage', name: 'Forest Sage', emoji: '🧘', rarity: 'Uncommon', sellValue: 14, lore: 'Meditates beside ancient sacred banyan trees.' },
  war_elephant: { id: 'war_elephant', name: 'War Elephant', emoji: '🐘', rarity: 'Rare', sellValue: 35, lore: 'Armored giant of ancient royal armies.' },
  chakra_warrior: { id: 'chakra_warrior', name: 'Chakra Warrior', emoji: '🌀', rarity: 'Epic', sellValue: 85, lore: 'Wields spinning steel rings with deadly precision.' },
  chandragupta: { id: 'chandragupta', name: 'Emperor Chandragupta', emoji: '👑', rarity: 'Legendary', sellValue: 280, lore: 'Unifier of the mighty Mauryan Empire.' },
  lotus_crown: { id: 'lotus_crown', name: 'Sacred Lotus', emoji: '🪷', rarity: 'Chroma', sellValue: 1100, lore: 'Radiates golden wisdom across the Ganges.' },

  hammer: { id: 'hammer', name: 'Hammer', emoji: '🔨', rarity: 'Uncommon', sellValue: 18, lore: 'Crushes heavy shields and castle doors.' },
  spear: { id: 'spear', name: 'Spear', emoji: '🔱', rarity: 'Uncommon', sellValue: 18, lore: 'Long iron-tipped shaft used to hold castle walls.' },
  bow_arrow: { id: 'bow_arrow', name: 'Bow & Arrow', emoji: '🏹', rarity: 'Uncommon', sellValue: 18, lore: 'Strikes invaders from atop the highest watchtower.' },
  knife: { id: 'knife', name: 'Knife', emoji: '🔪', rarity: 'Rare', sellValue: 45, lore: 'Swift hidden blade carried by royal scouts.' },
  sword: { id: 'sword', name: 'Sword', emoji: '⚔️', rarity: 'Epic', sellValue: 130, lore: 'Balanced steel forged for frontline knights.' },
  catana: { id: 'catana', name: 'Catana', emoji: '🗡️', rarity: 'Legendary', sellValue: 450, lore: 'Razor-sharp curved blade of master duelists.' },
  cannon: { id: 'cannon', name: 'Cannon', emoji: '💣', rarity: 'Chroma', sellValue: 1600, lore: 'Thundering siege artillery that shakes fortress walls!' },

  ginger_knight: { id: 'ginger_knight', name: 'Gingerbread Knight', emoji: '🍪', rarity: 'Common', sellValue: 12, lore: 'Forged in the royal bakery for winter.' },
  carol_bard: { id: 'carol_bard', name: 'Winter Caroler', emoji: '🔔', rarity: 'Common', sellValue: 12, lore: 'Sings medieval hymns through snowy streets.' },
  elf_smith: { id: 'elf_smith', name: 'Toymaker Elf', emoji: '🧝', rarity: 'Uncommon', sellValue: 24, lore: 'Crafts wooden swords and sleigh bells.' },
  reindeer_steed: { id: 'reindeer_steed', name: 'Royal Reindeer', emoji: '🦌', rarity: 'Rare', sellValue: 55, lore: 'Pulls the King’s golden winter carriage.' },
  nutcracker: { id: 'nutcracker', name: 'Iron Nutcracker', emoji: '💂', rarity: 'Epic', sellValue: 140, lore: 'Stands watch beside the Great Hall tree.' },
  yule_king: { id: 'yule_king', name: 'Father Winter', emoji: '🎅', rarity: 'Legendary', sellValue: 450, lore: 'Brings chests of gold to every kingdom.' },
  frost_crown: { id: 'frost_crown', name: 'Starlight Wreath', emoji: '❄️', rarity: 'Chroma', sellValue: 1750, lore: 'Frozen starlight from the longest winter night.' },

  nord_rower: { id: 'nord_rower', name: 'Longship Rower', emoji: '🚣', rarity: 'Common', sellValue: 14, lore: 'Crosses icy northern seas without fear.' },
  shieldmaiden: { id: 'shieldmaiden', name: 'Shieldmaiden', emoji: '🛡️', rarity: 'Uncommon', sellValue: 28, lore: 'Holds the northern shield wall unbroken.' },
  berserker: { id: 'berserker', name: 'Axe Berserker', emoji: '🪓', rarity: 'Rare', sellValue: 65, lore: 'Charges into battle howling at the storm.' },
  frost_giant: { id: 'frost_giant', name: 'Frost Jotun', emoji: '🧊', rarity: 'Epic', sellValue: 160, lore: 'Towers above the frozen mountain peaks.' },
  valkyrie: { id: 'valkyrie', name: 'Sky Valkyrie', emoji: '🪽', rarity: 'Legendary', sellValue: 480, lore: 'Rides through aurora skies on winged steeds.' },
  odin: { id: 'odin', name: 'Allfather Odin', emoji: '🦅', rarity: 'Legendary', sellValue: 620, lore: 'Watches all nine realms with twin ravens.' },
  mjolnir_chroma: { id: 'mjolnir_chroma', name: 'Storm Hammer', emoji: '⚡', rarity: 'Chroma', sellValue: 1900, lore: 'Crackles with thunder across the northern sky.' },

  legionary: { id: 'legionary', name: 'Roman Legionary', emoji: '⚔️', rarity: 'Common', sellValue: 8, lore: 'Marches twenty miles a day in full armor.' },
  gladiator: { id: 'gladiator', name: 'Arena Gladiator', emoji: '🏛️', rarity: 'Uncommon', sellValue: 15, lore: 'Champion of the Colosseum sands.' },
  charioteer: { id: 'charioteer', name: 'Charioteer', emoji: '🐎', rarity: 'Rare', sellValue: 35, lore: 'Unmatched speed around the Circus Maximus.' },
  senator: { id: 'senator', name: 'Roman Senator', emoji: '📜', rarity: 'Epic', sellValue: 80, lore: 'Commands the laws and decrees of the Republic.' },
  centurion: { id: 'centurion', name: 'Iron Centurion', emoji: '🪖', rarity: 'Epic', sellValue: 95, lore: 'Leads eighty soldiers into any storm.' },
  caesar: { id: 'caesar', name: 'Julius Caesar', emoji: '🌿', rarity: 'Legendary', sellValue: 300, lore: 'Came, saw, and conquered.' },
  aquila: { id: 'aquila', name: 'Imperial Aquila', emoji: '🦅', rarity: 'Chroma', sellValue: 1000, lore: 'The sacred golden eagle standard of Rome.' },

  scribe: { id: 'scribe', name: 'Temple Scribe', emoji: '🪶', rarity: 'Common', sellValue: 10, lore: 'Records royal decrees in sacred hieroglyphs.' },
  mummy: { id: 'mummy', name: 'Tomb Mummy', emoji: '🏺', rarity: 'Uncommon', sellValue: 18, lore: 'Awakens when treasure hunters draw near.' },
  sphinx: { id: 'sphinx', name: 'Great Sphinx', emoji: '🦁', rarity: 'Rare', sellValue: 40, lore: 'Guards the pyramids with ancient riddles.' },
  anubis: { id: 'anubis', name: 'Jackal Anubis', emoji: '🐺', rarity: 'Epic', sellValue: 100, lore: 'Guardian of scales and ancient tombs.' },
  pharaoh: { id: 'pharaoh', name: 'Pharaoh Khufu', emoji: '🔱', rarity: 'Legendary', sellValue: 320, lore: 'Builder of the Great Pyramid of Giza.' },
  cleopatra: { id: 'cleopatra', name: 'Queen Cleopatra', emoji: '🐍', rarity: 'Legendary', sellValue: 400, lore: 'Master diplomat of the Nile.' },
  scarab: { id: 'scarab', name: 'Sun Scarab', emoji: '🪲', rarity: 'Chroma', sellValue: 1200, lore: 'Carries the golden essence of Ra.' },

  hoplite: { id: 'hoplite', name: 'Spartan Hoplite', emoji: '🛡️', rarity: 'Common', sellValue: 10, lore: 'Never breaks formation in the phalanx.' },
  minotaur: { id: 'minotaur', name: 'Labyrinth Minotaur', emoji: '🐂', rarity: 'Uncommon', sellValue: 20, lore: 'Guards the twisting halls of Crete.' },
  pegasus: { id: 'pegasus', name: 'Winged Pegasus', emoji: '🪽', rarity: 'Rare', sellValue: 45, lore: 'Soars above Mount Olympus at dawn.' },
  medusa: { id: 'medusa', name: 'Gorgon Medusa', emoji: '🐍', rarity: 'Epic', sellValue: 110, lore: 'One glance turns foolish heroes into stone.' },
  athena: { id: 'athena', name: 'Goddess Athena', emoji: '🦉', rarity: 'Legendary', sellValue: 350, lore: 'Patron of wisdom and tactical victory.' },
  zeus: { id: 'zeus', name: 'Lord Zeus', emoji: '⚡', rarity: 'Legendary', sellValue: 450, lore: 'Hurls thunderbolts from the highest peak.' },
  golden_fleece: { id: 'golden_fleece', name: 'Golden Fleece', emoji: '🐑', rarity: 'Chroma', sellValue: 1300, lore: 'Prized relic sought by the Argonauts.' },

  squire: { id: 'squire', name: 'Royal Squire', emoji: '🗡️', rarity: 'Common', sellValue: 14, lore: 'Polishes crowns and guards the throne room doors.' },
  duke: { id: 'duke', name: 'Noble Duke', emoji: '🎩', rarity: 'Uncommon', sellValue: 26, lore: 'Collects taxes across three grand provinces.' },
  shogun: { id: 'shogun', name: 'Iron Shogun', emoji: '⛩️', rarity: 'Rare', sellValue: 65, lore: 'Supreme military ruler of the eastern islands.' },
  sultan: { id: 'sultan', name: 'Desert Sultan', emoji: '🕌', rarity: 'Rare', sellValue: 70, lore: 'Commands vast caravans of spice and silk.' },
  maharaja: { id: 'maharaja', name: 'Grand Maharaja', emoji: '🐘', rarity: 'Epic', sellValue: 160, lore: 'Rides atop armored elephants draped in rubies.' },
  high_king: { id: 'high_king', name: 'High King', emoji: '👑', rarity: 'Epic', sellValue: 185, lore: 'Crowned sovereign of the seven united realms.' },
  emperor: { id: 'emperor', name: 'Grand Emperor', emoji: '🦁', rarity: 'Legendary', sellValue: 480, lore: 'Rules an empire stretching from sea to sea.' },
  empress: { id: 'empress', name: 'Empress Aurelia', emoji: '💎', rarity: 'Legendary', sellValue: 600, lore: 'Outsmarts rival courts with sapphire grace.' },
  sovereign_chroma: { id: 'sovereign_chroma', name: 'Eternal Sovereign', emoji: '🌟', rarity: 'Chroma', sellValue: 1800, lore: 'The radiant spirit of every ancient throne.' },

  goblin: { id: 'goblin', name: 'Cave Goblin', emoji: '👺', rarity: 'Common', sellValue: 15, lore: 'Hoards shiny coins beneath mountain bridges.' },
  unicorn: { id: 'unicorn', name: 'Sacred Unicorn', emoji: '🦄', rarity: 'Uncommon', sellValue: 28, lore: 'Roams only the purest enchanted forests.' },
  wizard: { id: 'wizard', name: 'Archmage Merlin', emoji: '🧙', rarity: 'Rare', sellValue: 75, lore: 'Keeps ancient starlight bottled in his tower.' },
  paladin: { id: 'paladin', name: 'Holy Paladin', emoji: '⚡', rarity: 'Epic', sellValue: 170, lore: 'Strikes down darkness with thunderous zeal.' },
  dragon: { id: 'dragon', name: 'Crimson Dragon', emoji: '🐉', rarity: 'Legendary', sellValue: 500, lore: 'Slumbers atop mountains of ancient gold.' },
  phoenix: { id: 'phoenix', name: 'Solar Phoenix', emoji: '🔥', rarity: 'Legendary', sellValue: 650, lore: 'Reborn from embers every century.' },
  celestial_wyrm: { id: 'celestial_wyrm', name: 'Celestial Wyrm', emoji: '🌌', rarity: 'Chroma', sellValue: 2000, lore: 'Woven from constellations above medieval skies.' },

  twilight_templar: { id: 'twilight_templar', name: 'Twilight Templar', emoji: '🌑', rarity: 'Mystical', sellValue: 4500, lore: 'Crafted only inside the Twilight Bazaar.' },
  obsidian_pharaoh: { id: 'obsidian_pharaoh', name: 'Obsidian Pharaoh', emoji: '💠', rarity: 'Mystical', sellValue: 5500, lore: 'Ruler of the midnight sands.' },
  chrono_owl: { id: 'chrono_owl', name: 'Oracle of Delphi', emoji: '🦉', rarity: 'Mystical', sellValue: 6500, lore: 'Sees every era from bronze to iron.' },
  astral_maharaja: { id: 'astral_maharaja', name: 'Astral Maharaja', emoji: '🪷', rarity: 'Mystical', sellValue: 8000, lore: 'Ascended monarch of the celestial court.' }
};

const PACKS = [
  { id: 'india_pack', name: 'Ancient India Pack', cost: 25, icon: '🪷', c1: '#ff9800', c2: '#bf360c', trim: '#7f1d00', pool: [{ id: 'chariot_scout', weight: 38 }, { id: 'spice_merchant', weight: 30 }, { id: 'yoga_sage', weight: 18 }, { id: 'war_elephant', weight: 9 }, { id: 'chakra_warrior', weight: 3.8 }, { id: 'chandragupta', weight: 1 }, { id: 'lotus_crown', weight: 0.2 }] },
  { id: 'defense_pack', name: 'Defense Pack', cost: 50, icon: '🛡️', c1: '#607d8b', c2: '#263238', trim: '#171f24', pool: [{ id: 'hammer', weight: 24 }, { id: 'spear', weight: 20 }, { id: 'bow_arrow', weight: 20 }, { id: 'knife', weight: 18 }, { id: 'sword', weight: 12 }, { id: 'catana', weight: 5 }, { id: 'cannon', weight: 1 }] },
  { id: 'xmas_pack', name: 'Medieval Christmas', cost: 55, icon: '🎄', c1: '#c62828', c2: '#1b5e20', trim: '#0d3b12', pool: [{ id: 'ginger_knight', weight: 34 }, { id: 'carol_bard', weight: 26 }, { id: 'elf_smith', weight: 20 }, { id: 'reindeer_steed', weight: 11 }, { id: 'nutcracker', weight: 6 }, { id: 'yule_king', weight: 2.6 }, { id: 'frost_crown', weight: 0.4 }] },
  { id: 'viking_pack', name: 'Viking Raiders Pack', cost: 65, icon: '🪓', c1: '#0288d1', c2: '#1a237e', trim: '#0d134a', pool: [{ id: 'nord_rower', weight: 35 }, { id: 'shieldmaiden', weight: 27 }, { id: 'berserker', weight: 19 }, { id: 'frost_giant', weight: 11 }, { id: 'valkyrie', weight: 5.5 }, { id: 'odin', weight: 2.1 }, { id: 'mjolnir_chroma', weight: 0.4 }] },
  { id: 'roman_pack', name: 'Roman Legion Pack', cost: 35, icon: '🏛️', c1: '#ef5350', c2: '#8e1b1b', trim: '#631111', pool: [{ id: 'legionary', weight: 38 }, { id: 'gladiator', weight: 30 }, { id: 'charioteer', weight: 19 }, { id: 'senator', weight: 9 }, { id: 'centurion', weight: 3 }, { id: 'caesar', weight: 0.85 }, { id: 'aquila', weight: 0.15 }] },
  { id: 'egypt_pack', name: 'Ancient Egypt Pack', cost: 40, icon: '🐪', c1: '#ffca28', c2: '#b26a00', trim: '#7a4600', pool: [{ id: 'scribe', weight: 38 }, { id: 'mummy', weight: 30 }, { id: 'sphinx', weight: 18 }, { id: 'anubis', weight: 10 }, { id: 'pharaoh', weight: 3.2 }, { id: 'cleopatra', weight: 0.65 }, { id: 'scarab', weight: 0.15 }] },
  { id: 'greek_pack', name: 'Greek Odyssey Pack', cost: 45, icon: '🏺', c1: '#29b6f6', c2: '#01579b', trim: '#013a6b', pool: [{ id: 'hoplite', weight: 38 }, { id: 'minotaur', weight: 28 }, { id: 'pegasus', weight: 20 }, { id: 'medusa', weight: 9 }, { id: 'athena', weight: 4.2 }, { id: 'zeus', weight: 0.65 }, { id: 'golden_fleece', weight: 0.15 }] },
  { id: 'kings_pack', name: "King's Pack", cost: 60, icon: '👑', c1: '#ec407a', c2: '#7b1fa2', trim: '#4a0d66', pool: [{ id: 'squire', weight: 32 }, { id: 'duke', weight: 26 }, { id: 'shogun', weight: 18 }, { id: 'sultan', weight: 11 }, { id: 'maharaja', weight: 7 }, { id: 'high_king', weight: 3.8 }, { id: 'emperor', weight: 1.5 }, { id: 'empress', weight: 0.5 }, { id: 'sovereign_chroma', weight: 0.2 }] },
  { id: 'myth_pack', name: 'Myth & Dragon Pack', cost: 75, icon: '🐉', c1: '#7e57c2', c2: '#311b92', trim: '#1d0e5e', pool: [{ id: 'goblin', weight: 34 }, { id: 'unicorn', weight: 28 }, { id: 'wizard', weight: 20 }, { id: 'paladin', weight: 11 }, { id: 'dragon', weight: 5 }, { id: 'phoenix', weight: 1.6 }, { id: 'celestial_wyrm', weight: 0.4 }] }
];

const TWILIGHT_TRADES = [
  { id: 'craft_templar', rewardId: 'twilight_templar', goldCost: 2500, ingredients: [{ id: 'paladin', qty: 3 }, { id: 'sword', qty: 2 }, { id: 'dragon', qty: 1 }] },
  { id: 'craft_obsidian', rewardId: 'obsidian_pharaoh', goldCost: 3500, ingredients: [{ id: 'anubis', qty: 4 }, { id: 'pharaoh', qty: 2 }, { id: 'cleopatra', qty: 1 }] },
  { id: 'craft_oracle', rewardId: 'chrono_owl', goldCost: 4500, ingredients: [{ id: 'wizard', qty: 3 }, { id: 'senator', qty: 3 }, { id: 'athena', qty: 1 }, { id: 'zeus', qty: 1 }] },
  { id: 'craft_maharaja', rewardId: 'astral_maharaja', goldCost: 6000, ingredients: [{ id: 'maharaja', qty: 4 }, { id: 'emperor', qty: 2 }, { id: 'chandragupta', qty: 1 }] }
];

const CASTLE_REWARDS = [35, 45, 55, 65, 75, 85, 95, 110, 125, 140, 155, 170, 185, 200, 500];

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

// 9x Bigger Archer PvP Arena (1920 x 960)
const PVP_W = 1920, PVP_H = 960;
const PVP_ROCKS = [
  { x: 360, y: 240, r: 34 }, { x: 360, y: 720, r: 34 },
  { x: 680, y: 480, r: 38 }, { x: 680, y: 180, r: 30 }, { x: 680, y: 780, r: 30 },
  { x: 960, y: 310, r: 40 }, { x: 960, y: 650, r: 40 },
  { x: 1240, y: 480, r: 38 }, { x: 1240, y: 180, r: 30 }, { x: 1240, y: 780, r: 30 },
  { x: 1560, y: 240, r: 34 }, { x: 1560, y: 720, r: 34 }
];

function ensureUserFields(userKey, user) {
  if (!Array.isArray(user.badges)) user.badges = [];
  if (userKey === OWNER_KEY && !user.badges.includes('owner')) user.badges.unshift('owner');
  if (typeof user.lifetimeGold !== 'number') user.lifetimeGold = user.gold || 0;
  if (typeof user.packsOpened !== 'number') user.packsOpened = 0;
  if (typeof user.createdAt !== 'number') user.createdAt = Date.now();
  if (!Array.isArray(user.friends)) user.friends = [];
  if (!Array.isArray(user.friendRequests)) user.friendRequests = [];
  if (typeof user.bestDragon !== 'number') user.bestDragon = 0;
  if (typeof user.bestElephant !== 'number') user.bestElephant = 0;
  if (typeof user.bestSnowflake !== 'number') user.bestSnowflake = 0;
  if (typeof user.archeryWins !== 'number') user.archeryWins = 0;
}

function isStaff(userKey, user) { return userKey === OWNER_KEY || (user.badges || []).includes('co_owner'); }

function createInitialDB() {
  return {
    secret: crypto.randomBytes(32).toString('hex'),
    nextListingId: 1,
    users: {}, bazaar: [], trades: [],
    news: [{ id: 'N_init', title: 'Welcome to Medivalet!', body: 'Explore the 9x bigger Archer PvP arena, Snowflake Catch, and the new Mousrees badge!', author: 'Parota12', ts: Date.now() }],
    chat: [{ id: 'sys-init', type: 'system', text: '🏰 Welcome to Medivalet! Check out the 9x larger Archer PvP arena and News in your Profile!', ts: Date.now() }]
  };
}

let db = createInitialDB();
let pool = null;

if (DATABASE_URL) {
  pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
  pool.on('error', err => console.error('PG pool error:', err.message));
}

async function initDB() {
  if (pool) {
    await pool.query('CREATE TABLE IF NOT EXISTS medivalet_state (id TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW())');
    const res = await pool.query('SELECT data FROM medivalet_state WHERE id = $1', ['main']);
    if (res.rows.length > 0) db = res.rows[0].data;
    else { db = createInitialDB(); await pool.query('INSERT INTO medivalet_state (id, data) VALUES ($1, $2::jsonb)', ['main', JSON.stringify(db)]); }
    console.log('🐘 Connected to Neon PostgreSQL database');
  } else if (fs.existsSync(DB_PATH)) {
    try { db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); } catch { db = createInitialDB(); }
  }
  if (!Array.isArray(db.chat)) db.chat = [];
  if (!Array.isArray(db.bazaar)) db.bazaar = [];
  if (!Array.isArray(db.trades)) db.trades = [];
  if (!Array.isArray(db.news)) db.news = [];
  if (!db.users) db.users = {};
  for (const [k, u] of Object.entries(db.users)) ensureUserFields(k, u);
}

let savePending = false, isSaving = false;
async function flushDB() {
  if (isSaving) { savePending = true; return; }
  isSaving = true;
  try {
    do {
      savePending = false;
      if (pool) await pool.query('INSERT INTO medivalet_state (id, data, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()', ['main', JSON.stringify(db)]);
      else { const tmp = DB_PATH + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db, null, 2)); fs.renameSync(tmp, DB_PATH); }
    } while (savePending);
  } catch (err) { console.error('Save error:', err.message); } finally { isSaving = false; }
}
function saveDB() { flushDB(); }

const questSessions = new Map(), castleRuns = new Map(), arcadeRuns = new Map(), chatCooldowns = new Map(), chatClients = new Set(), pvpMatches = new Map();
function sendSSE(res, event, data) { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }
function broadcastChatEvent(event, data) { for (const c of chatClients) { try { sendSSE(c.res, event, data); } catch { chatClients.delete(c); } } }
function pushChatMessage(msg) { db.chat.push(msg); if (db.chat.length > 50) db.chat = db.chat.slice(-50); saveDB(); broadcastChatEvent('message', msg); }
function broadcastSystemChat(text) { pushChatMessage({ id: crypto.randomBytes(8).toString('hex'), type: 'system', text, ts: Date.now() }); }
setInterval(() => { for (const c of chatClients) { try { c.res.write(':ping\n\n'); } catch { chatClients.delete(c); } } }, 20000);

function pvpSnapshot(m) { return { id: m.id, status: m.status, winner: m.winner, p1: m.p1, p2: m.p2, arrows: m.arrows, rocks: PVP_ROCKS, w: PVP_W, h: PVP_H }; }
function broadcastPvp(m) { const snap = pvpSnapshot(m); for (const res of m.clients) { try { sendSSE(res, 'state', snap); } catch { m.clients.delete(res); } } }
setInterval(() => {
  const now = Date.now();
  for (const [id, m] of pvpMatches.entries()) {
    if (m.status === 'waiting' && now - m.createdAt > 180000) { pvpMatches.delete(id); continue; }
    if (m.status !== 'active') continue;
    for (let i = m.arrows.length - 1; i >= 0; i--) {
      const a = m.arrows[i]; a.x += a.vx * 0.05; a.y += a.vy * 0.05;
      if (a.x < 0 || a.x > PVP_W || a.y < 0 || a.y > PVP_H || PVP_ROCKS.some(rk => Math.hypot(a.x - rk.x, a.y - rk.y) < rk.r)) { m.arrows.splice(i, 1); continue; }
      const target = a.owner === m.p1.key ? m.p2 : m.p1;
      if (target && Math.hypot(a.x - target.x, a.y - target.y) < 22) {
        m.arrows.splice(i, 1); target.hearts -= 1;
        if (target.hearts <= 0) {
          const winner = a.owner === m.p1.key ? m.p1 : m.p2, loser = target;
          m.status = 'finished'; m.winner = winner.name;
          if (db.users[winner.key]) { addGold(db.users[winner.key], 75); db.users[winner.key].archeryWins = (db.users[winner.key].archeryWins || 0) + 1; }
          if (db.users[loser.key]) addGold(db.users[loser.key], 10);
          saveDB(); broadcastSystemChat(`🏹 ${winner.name} defeated ${loser.name} in Live 1v1 Archer PvP! (+75 Gold)`);
          setTimeout(() => pvpMatches.delete(id), 10000); break;
        }
      }
    }
    broadcastPvp(m);
  }
}, 50);

function hashPassword(p) { const s = crypto.randomBytes(16).toString('hex'); return `${s}:${crypto.scryptSync(p, s, 64).toString('hex')}`; }
function verifyPassword(p, stored) { if (!stored || !stored.includes(':')) return false; const [s, k] = stored.split(':'); return crypto.timingSafeEqual(Buffer.from(k, 'hex'), Buffer.from(crypto.scryptSync(p, s, 64).toString('hex'), 'hex')); }
function createToken(userKey) { const payload = Buffer.from(JSON.stringify({ u: userKey, iat: Date.now() })).toString('base64url'); return `${payload}.${crypto.createHmac('sha256', db.secret).update(payload).digest('base64url')}`; }
function verifyToken(token) { if (!token || !token.includes('.')) return null; const [payload, sig] = token.split('.'); const expected = crypto.createHmac('sha256', db.secret).update(payload).digest('base64url'); if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null; try { const d = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); return db.users[d.u] ? d.u : null; } catch { return null; } }
function getOptionalUserKey(req) { const a = req.headers.authorization || ''; return verifyToken(a.startsWith('Bearer ') ? a.slice(7) : null); }
function requireAuth(req, res, next) { const uk = getOptionalUserKey(req); if (!uk) return res.status(401).json({ error: 'Please sign in first!' }); req.userKey = uk; req.user = db.users[uk]; ensureUserFields(uk, req.user); req.user.lastSeen = Date.now(); next(); }
function addGold(user, amt) { user.gold += amt; user.lifetimeGold = (user.lifetimeGold || 0) + amt; }
function sanitizeUser(u) {
  const k = u.username.toLowerCase();
  return {
    username: u.username, gold: u.gold, lifetimeGold: u.lifetimeGold || u.gold, packsOpened: u.packsOpened || 0, createdAt: u.createdAt || Date.now(),
    avatar: u.avatar, inventory: u.inventory, lastHourlyClaim: u.lastHourlyClaim, hourlyStreak: u.hourlyStreak,
    kingWins: u.kingWins || 0, castleUnlocked: u.castleUnlocked || 0, bestDragon: u.bestDragon || 0, bestElephant: u.bestElephant || 0, bestSnowflake: u.bestSnowflake || 0, archeryWins: u.archeryWins || 0,
    badges: u.badges || [], muted: !!u.muted,
    friends: (u.friends || []).map(fk => db.users[fk] ? { username: db.users[fk].username, avatar: db.users[fk].avatar, badges: db.users[fk].badges || [] } : null).filter(Boolean),
    friendRequests: (u.friendRequests || []).map(fk => db.users[fk] ? { username: db.users[fk].username, avatar: db.users[fk].avatar, badges: db.users[fk].badges || [] } : null).filter(Boolean),
    pendingTradeCount: (db.trades || []).filter(t => t.status === 'pending' && t.toKey === k).length,
    isOwner: k === OWNER_KEY, isCoOwner: (u.badges || []).includes('co_owner')
  };
}

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/api/config', (req, res) => res.json({ rarities: RARITIES, badges: BADGES, medivals: MEDIVALS, packs: PACKS, twilightTrades: TWILIGHT_TRADES, hourlyCooldownMs: 3600 * 1000, pvpW: PVP_W, pvpH: PVP_H, pvpRocks: PVP_ROCKS }));

// News Routes (Owner posts, everyone reads)
app.get('/api/news', (req, res) => res.json({ news: (db.news || []).slice().reverse() }));
app.post('/api/news', requireAuth, (req, res) => {
  if (req.userKey !== OWNER_KEY) return res.status(403).json({ error: 'Only Owner Parota12 can post News!' });
  const title = String(req.body.title || '').trim().slice(0, 80), body = String(req.body.body || '').trim().slice(0, 500);
  if (!title || !body) return res.status(400).json({ error: 'Title and message are required.' });
  db.news.push({ id: 'N_' + crypto.randomBytes(4).toString('hex'), title, body, author: req.user.username, ts: Date.now() });
  if (db.news.length > 30) db.news = db.news.slice(-30);
  saveDB(); broadcastSystemChat(`📰 Owner ${req.user.username} posted News: ${title}`);
  res.json({ news: db.news.slice().reverse() });
});
app.delete('/api/news/:id', requireAuth, (req, res) => {
  if (req.userKey !== OWNER_KEY) return res.status(403).json({ error: 'Owner only!' });
  db.news = (db.news || []).filter(n => n.id !== req.params.id);
  saveDB(); res.json({ news: db.news.slice().reverse() });
});

app.get('/api/chat/stream', (req, res) => { res.setHeader('Content-Type', 'text/event-stream'); res.setHeader('Cache-Control', 'no-cache'); res.setHeader('Connection', 'keep-alive'); res.setHeader('X-Accel-Buffering', 'no'); res.flushHeaders?.(); const c = { res }; chatClients.add(c); sendSSE(res, 'init', { messages: db.chat, online: chatClients.size }); broadcastChatEvent('online', { online: chatClients.size }); req.on('close', () => { chatClients.delete(c); broadcastChatEvent('online', { online: chatClients.size }); }); });
app.post('/api/chat', requireAuth, (req, res) => { if (req.user.muted) return res.status(403).json({ error: 'You are muted in chat!' }); const text = String(req.body.text || '').replace(/\s+/g, ' ').trim(); if (!text || text.length > 240) return res.status(400).json({ error: '1–240 characters.' }); const now = Date.now(); if (now - (chatCooldowns.get(req.userKey) || 0) < 1200) return res.status(429).json({ error: 'Slow down!' }); chatCooldowns.set(req.userKey, now); pushChatMessage({ id: crypto.randomBytes(8).toString('hex'), type: 'user', username: req.user.username, avatarEmoji: MEDIVALS[req.user.avatar]?.emoji || '👨‍🌾', badges: req.user.badges || [], text, ts: now }); res.json({ ok: true }); });
app.post('/api/chat/mute', requireAuth, (req, res) => { if (!isStaff(req.userKey, req.user)) return res.status(403).json({ error: 'Staff only!' }); const tk = String(req.body.username || '').trim().toLowerCase(), target = db.users[tk]; if (!target) return res.status(404).json({ error: 'Player not found.' }); if (tk === OWNER_KEY) return res.status(403).json({ error: 'Cannot mute Owner!' }); if (req.userKey !== OWNER_KEY && (target.badges || []).includes('co_owner')) return res.status(403).json({ error: 'Cannot mute Co-Owner.' }); target.muted = !!req.body.muted; saveDB(); broadcastSystemChat(target.muted ? `🔇 ${req.user.username} muted ${target.username} in chat.` : `🔊 ${req.user.username} unmuted ${target.username} in chat.`); res.json({ target: sanitizeUser(target) }); });

app.post('/api/register', (req, res) => { const u = String(req.body.username || '').trim(), p = String(req.body.password || ''); if (!/^[a-zA-Z0-9_]{3,16}$/.test(u)) return res.status(400).json({ error: '3–16 letters/numbers/underscores.' }); if (p.length < 4) return res.status(400).json({ error: 'Password min 4 chars.' }); const k = u.toLowerCase(); if (db.users[k]) return res.status(409).json({ error: 'Username taken.' }); db.users[k] = { username: u, passwordHash: hashPassword(p), gold: 120, lifetimeGold: 120, packsOpened: 0, createdAt: Date.now(), avatar: 'peasant', inventory: { peasant: 1 }, lastHourlyClaim: 0, hourlyStreak: 0, kingWins: 0, castleUnlocked: 0, bestDragon: 0, bestElephant: 0, bestSnowflake: 0, archeryWins: 0, badges: k === OWNER_KEY ? ['owner'] : [], muted: false, friends: [], friendRequests: [], lastSeen: Date.now() }; saveDB(); broadcastSystemChat(`🎺 ${u} joined Medivalet!`); res.json({ token: createToken(k), user: sanitizeUser(db.users[k]) }); });
app.post('/api/login', (req, res) => { const k = String(req.body.username || '').trim().toLowerCase(), u = db.users[k]; if (!u || !verifyPassword(String(req.body.password || ''), u.passwordHash)) return res.status(401).json({ error: 'Invalid login.' }); ensureUserFields(k, u); u.lastSeen = Date.now(); saveDB(); res.json({ token: createToken(k), user: sanitizeUser(u) }); });
app.get('/api/me', requireAuth, (req, res) => res.json({ user: sanitizeUser(req.user) }));
app.post('/api/heartbeat', requireAuth, (req, res) => res.json({ ok: true }));

app.post('/api/badges/give', requireAuth, (req, res) => { if (!isStaff(req.userKey, req.user)) return res.status(403).json({ error: 'Staff only!' }); const tk = String(req.body.username || '').trim().toLowerCase(), bid = String(req.body.badgeId || ''), target = db.users[tk]; if (!target) return res.status(404).json({ error: 'Player not found.' }); if (!BADGES[bid]) return res.status(400).json({ error: 'Invalid badge.' }); if (req.userKey !== OWNER_KEY && (bid === 'owner' || bid === 'co_owner')) return res.status(403).json({ error: 'Only Parota12 can grant Owner or Co-Owner!' }); ensureUserFields(tk, target); if (!target.badges.includes(bid)) target.badges.push(bid); saveDB(); broadcastSystemChat(`👑 ${req.user.username} gave ${BADGES[bid].icon} ${BADGES[bid].name} badge to ${target.username}!`); res.json({ target: sanitizeUser(target) }); });
app.post('/api/badges/remove', requireAuth, (req, res) => { if (!isStaff(req.userKey, req.user)) return res.status(403).json({ error: 'Staff only!' }); const tk = String(req.body.username || '').trim().toLowerCase(), bid = String(req.body.badgeId || ''), target = db.users[tk]; if (!target) return res.status(404).json({ error: 'Player not found.' }); if (tk === OWNER_KEY && bid === 'owner') return res.status(400).json({ error: 'Cannot remove Owner badge.' }); if (req.userKey !== OWNER_KEY && (bid === 'owner' || bid === 'co_owner' || tk === OWNER_KEY)) return res.status(403).json({ error: 'Co-Owners cannot remove Owner or Co-Owner!' }); target.badges = (target.badges || []).filter(b => b !== bid); saveDB(); res.json({ target: sanitizeUser(target) }); });

app.get('/api/players/search', (req, res) => { const q = String(req.query.q || '').trim().toLowerCase(); res.json({ players: Object.values(db.users).filter(u => !q || u.username.toLowerCase().includes(q)).slice(0, 12).map(u => ({ username: u.username, avatar: u.avatar, badges: u.badges || [], online: Date.now() - (u.lastSeen || 0) < 30000 })) }); });
app.get('/api/profile/:username', (req, res) => { const tk = String(req.params.username || '').trim().toLowerCase(), t = db.users[tk]; if (!t) return res.status(404).json({ error: 'Player not found.' }); ensureUserFields(tk, t); const vk = getOptionalUserKey(req), v = vk ? db.users[vk] : null; let fsStatus = 'none'; if (v) { if (vk === tk) fsStatus = 'self'; else if ((v.friends || []).includes(tk)) fsStatus = 'friends'; else if ((t.friendRequests || []).includes(vk)) fsStatus = 'outgoing'; else if ((v.friendRequests || []).includes(tk)) fsStatus = 'incoming'; } res.json({ profile: { username: t.username, avatar: t.avatar, badges: t.badges || [], gold: t.gold, lifetimeGold: t.lifetimeGold || t.gold, packsOpened: t.packsOpened || 0, createdAt: t.createdAt || Date.now(), kingWins: t.kingWins || 0, inventory: t.inventory || {}, online: Date.now() - (t.lastSeen || 0) < 30000, friendCount: (t.friends || []).length, friendStatus: fsStatus } }); });
app.post('/api/friends/request', requireAuth, (req, res) => { const tk = String(req.body.username || '').trim().toLowerCase(), t = db.users[tk]; if (!t || tk === req.userKey) return res.status(400).json({ error: 'Invalid player.' }); ensureUserFields(tk, t); if (req.user.friends.includes(tk)) return res.status(400).json({ error: 'Already friends!' }); if (req.user.friendRequests.includes(tk)) { req.user.friendRequests = req.user.friendRequests.filter(k => k !== tk); req.user.friends.push(tk); t.friends.push(req.userKey); saveDB(); return res.json({ status: 'friends', user: sanitizeUser(req.user) }); } if (!t.friendRequests.includes(req.userKey)) t.friendRequests.push(req.userKey); saveDB(); res.json({ status: 'outgoing', user: sanitizeUser(req.user) }); });
app.post('/api/friends/respond', requireAuth, (req, res) => { const fk = String(req.body.username || '').trim().toLowerCase(), fu = db.users[fk]; req.user.friendRequests = req.user.friendRequests.filter(k => k !== fk); if (req.body.accept && fu) { ensureUserFields(fk, fu); if (!req.user.friends.includes(fk)) req.user.friends.push(fk); if (!fu.friends.includes(req.userKey)) fu.friends.push(req.userKey); } saveDB(); res.json({ user: sanitizeUser(req.user) }); });
app.post('/api/friends/remove', requireAuth, (req, res) => { const tk = String(req.body.username || '').trim().toLowerCase(), t = db.users[tk]; req.user.friends = req.user.friends.filter(k => k !== tk); if (t) t.friends = (t.friends || []).filter(k => k !== req.userKey); saveDB(); res.json({ user: sanitizeUser(req.user) }); });

app.get('/api/trades', requireAuth, (req, res) => res.json({ trades: (db.trades || []).filter(t => t.fromKey === req.userKey || t.toKey === req.userKey).slice(-30).reverse() }));
app.post('/api/trade/send', requireAuth, (req, res) => {
  const tk = String(req.body.toUsername || '').trim().toLowerCase(), tu = db.users[tk]; if (!tu || tk === req.userKey) return res.status(400).json({ error: 'Invalid recipient.' });
  const og = Math.max(0, parseInt(req.body.offerGold, 10) || 0), wg = Math.max(0, parseInt(req.body.wantGold, 10) || 0), oi = {}, wi = {};
  for (const [id, q] of Object.entries(req.body.offerItems || {})) { const qty = parseInt(q, 10); if (MEDIVALS[id] && qty > 0) oi[id] = qty; }
  for (const [id, q] of Object.entries(req.body.wantItems || {})) { const qty = parseInt(q, 10); if (MEDIVALS[id] && qty > 0) wi[id] = qty; }
  if ((!Object.keys(oi).length && !og) || (!Object.keys(wi).length && !wg)) return res.status(400).json({ error: 'Must offer & request something!' });
  if (req.user.gold < og || tu.gold < wg) return res.status(400).json({ error: 'Not enough Gold.' });
  for (const [id, q] of Object.entries(oi)) if ((req.user.inventory[id] || 0) < q) return res.status(400).json({ error: `Not enough ${MEDIVALS[id].name}.` });
  for (const [id, q] of Object.entries(wi)) if ((tu.inventory[id] || 0) < q) return res.status(400).json({ error: `${tu.username} lacks ${MEDIVALS[id].name}.` });
  const trade = { id: 'T_' + crypto.randomBytes(6).toString('hex'), fromKey: req.userKey, fromName: req.user.username, toKey: tk, toName: tu.username, offerItems: oi, offerGold: og, wantItems: wi, wantGold: wg, status: 'pending', createdAt: Date.now() };
  db.trades.push(trade); if (db.trades.length > 200) db.trades = db.trades.slice(-200); saveDB(); res.json({ trade });
});
app.post('/api/trade/respond', requireAuth, (req, res) => {
  const tr = (db.trades || []).find(t => t.id === req.body.tradeId); if (!tr || tr.status !== 'pending') return res.status(404).json({ error: 'Trade inactive.' });
  if (req.body.action === 'cancel') { if (tr.fromKey !== req.userKey) return res.status(403).end(); tr.status = 'cancelled'; saveDB(); return res.json({ user: sanitizeUser(req.user) }); }
  if (tr.toKey !== req.userKey) return res.status(403).end();
  if (req.body.action === 'decline') { tr.status = 'declined'; saveDB(); return res.json({ user: sanitizeUser(req.user) }); }
  const fu = db.users[tr.fromKey], tu = req.user; if (!fu || fu.gold < tr.offerGold || tu.gold < tr.wantGold) return res.status(400).json({ error: 'Missing Gold.' });
  for (const [id, q] of Object.entries(tr.offerItems)) if ((fu.inventory[id] || 0) < q) return res.status(400).json({ error: 'Missing items.' });
  for (const [id, q] of Object.entries(tr.wantItems)) if ((tu.inventory[id] || 0) < q) return res.status(400).json({ error: 'Missing items.' });
  fu.gold -= tr.offerGold; tu.gold += tr.offerGold; tu.gold -= tr.wantGold; fu.gold += tr.wantGold;
  for (const [id, q] of Object.entries(tr.offerItems)) { fu.inventory[id] -= q; if (fu.inventory[id] <= 0) delete fu.inventory[id]; tu.inventory[id] = (tu.inventory[id] || 0) + q; }
  for (const [id, q] of Object.entries(tr.wantItems)) { tu.inventory[id] -= q; if (tu.inventory[id] <= 0) delete tu.inventory[id]; fu.inventory[id] = (fu.inventory[id] || 0) + q; }
  if (!fu.inventory[fu.avatar]) fu.avatar = Object.keys(fu.inventory)[0] || 'peasant';
  if (!tu.inventory[tu.avatar]) tu.avatar = Object.keys(tu.inventory)[0] || 'peasant';
  tr.status = 'accepted'; saveDB(); broadcastSystemChat(`🤝 ${fu.username} and ${tu.username} completed a trade!`); res.json({ user: sanitizeUser(tu) });
});

app.post('/api/hourly', requireAuth, (req, res) => { const now = Date.now(), CD = 3600000, el = now - (req.user.lastHourlyClaim || 0); if (el < CD) return res.status(400).json({ error: 'Tribute not ready!' }); req.user.hourlyStreak = (req.user.lastHourlyClaim && el <= CD * 3) ? Math.min((req.user.hourlyStreak || 0) + 1, 6) : 1; const rw = 200 + (req.user.hourlyStreak - 1) * 25; addGold(req.user, rw); req.user.lastHourlyClaim = now; saveDB(); res.json({ reward: rw, streak: req.user.hourlyStreak, user: sanitizeUser(req.user) }); });
app.post('/api/packs/open', requireAuth, (req, res) => { const pk = PACKS.find(p => p.id === req.body.packId); if (!pk) return res.status(404).json({ error: 'Pack missing.' }); if (req.user.gold < pk.cost) return res.status(400).json({ error: `Need ${pk.cost} Gold!` }); const tot = pk.pool.reduce((s, i) => s + i.weight, 0); let r = Math.random() * tot, wid = pk.pool[0].id; for (const it of pk.pool) { r -= it.weight; if (r <= 0) { wid = it.id; break; } } const won = MEDIVALS[wid], isNew = !req.user.inventory[wid]; req.user.gold -= pk.cost; req.user.packsOpened = (req.user.packsOpened || 0) + 1; req.user.inventory[wid] = (req.user.inventory[wid] || 0) + 1; saveDB(); if (won.rarity === 'Legendary' || won.rarity === 'Chroma') broadcastSystemChat(`✨ ${req.user.username} unboxed ${won.emoji} ${won.name} (${won.rarity})!`); res.json({ won, isNew, user: sanitizeUser(req.user) }); });
app.post('/api/vault/equip', requireAuth, (req, res) => { if (!req.user.inventory[req.body.medivalId]) return res.status(400).json({ error: 'Not owned.' }); req.user.avatar = req.body.medivalId; saveDB(); res.json({ user: sanitizeUser(req.user) }); });
app.post('/api/vault/sell', requireAuth, (req, res) => { const id = req.body.medivalId, it = MEDIVALS[id]; if (!it || !req.user.inventory[id]) return res.status(400).json({ error: 'Cannot sell.' }); req.user.inventory[id]--; if (req.user.inventory[id] <= 0) { delete req.user.inventory[id]; if (req.user.avatar === id) req.user.avatar = Object.keys(req.user.inventory)[0] || 'peasant'; } addGold(req.user, it.sellValue); saveDB(); res.json({ gained: it.sellValue, user: sanitizeUser(req.user) }); });

app.get('/api/bazaar', (req, res) => res.json({ listings: db.bazaar.map(l => ({ ...l, medival: MEDIVALS[l.medivalId], sellerBadges: db.users[l.seller.toLowerCase()]?.badges || [] })).sort((a, b) => b.createdAt - a.createdAt) }));
app.post('/api/bazaar/list', requireAuth, (req, res) => { const id = req.body.medivalId, pr = parseInt(req.body.price, 10); if (!MEDIVALS[id] || !Number.isInteger(pr) || pr < 10 || pr > 1000000 || !req.user.inventory[id]) return res.status(400).json({ error: 'Invalid listing.' }); req.user.inventory[id]--; if (req.user.inventory[id] <= 0) { delete req.user.inventory[id]; if (req.user.avatar === id) req.user.avatar = Object.keys(req.user.inventory)[0] || 'peasant'; } db.bazaar.push({ id: db.nextListingId++, seller: req.user.username, medivalId: id, price: pr, createdAt: Date.now() }); saveDB(); res.json({ user: sanitizeUser(req.user) }); });
app.post('/api/bazaar/buy', requireAuth, (req, res) => { const idx = db.bazaar.findIndex(l => l.id === parseInt(req.body.listingId, 10)); if (idx === -1) return res.status(404).json({ error: 'Sold.' }); const l = db.bazaar[idx]; if (l.seller.toLowerCase() === req.userKey) return res.status(400).json({ error: 'Own listing.' }); if (req.user.gold < l.price) return res.status(400).json({ error: 'Not enough Gold!' }); req.user.gold -= l.price; req.user.inventory[l.medivalId] = (req.user.inventory[l.medivalId] || 0) + 1; if (db.users[l.seller.toLowerCase()]) addGold(db.users[l.seller.toLowerCase()], l.price); db.bazaar.splice(idx, 1); saveDB(); res.json({ bought: MEDIVALS[l.medivalId], user: sanitizeUser(req.user) }); });
app.post('/api/bazaar/cancel', requireAuth, (req, res) => { const idx = db.bazaar.findIndex(l => l.id === parseInt(req.body.listingId, 10)); if (idx === -1 || db.bazaar[idx].seller.toLowerCase() !== req.userKey) return res.status(403).json({ error: 'Not yours.' }); req.user.inventory[db.bazaar[idx].medivalId] = (req.user.inventory[db.bazaar[idx].medivalId] || 0) + 1; db.bazaar.splice(idx, 1); saveDB(); res.json({ user: sanitizeUser(req.user) }); });
app.post('/api/bazaar/twilight', requireAuth, (req, res) => { const tr = TWILIGHT_TRADES.find(t => t.id === req.body.tradeId); if (!tr) return res.status(404).json({ error: 'Missing.' }); if (req.user.gold < tr.goldCost) return res.status(400).json({ error: `Need ${tr.goldCost} Gold.` }); for (const ing of tr.ingredients) if ((req.user.inventory[ing.id] || 0) < ing.qty) return res.status(400).json({ error: `Need ${ing.qty}x ${MEDIVALS[ing.id].name}!` }); req.user.gold -= tr.goldCost; for (const ing of tr.ingredients) { req.user.inventory[ing.id] -= ing.qty; if (req.user.inventory[ing.id] <= 0) delete req.user.inventory[ing.id]; } const cr = MEDIVALS[tr.rewardId]; req.user.inventory[tr.rewardId] = (req.user.inventory[tr.rewardId] || 0) + 1; if (!req.user.inventory[req.user.avatar]) req.user.avatar = tr.rewardId; saveDB(); broadcastSystemChat(`🌑 ${req.user.username} forged Mystical ${cr.emoji} ${cr.name}!`); res.json({ crafted: cr, user: sanitizeUser(req.user) }); });

app.post('/api/quest/start', requireAuth, (req, res) => { const sh = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 8), sid = crypto.randomBytes(12).toString('hex'); questSessions.set(sid, { userKey: req.userKey, questions: sh, index: 0, streak: 0, earnedGold: 0, chestPending: false }); res.json({ sessionId: sid, total: sh.length, index: 0, question: { q: sh[0].q, opts: sh[0].opts } }); });
app.post('/api/quest/answer', requireAuth, (req, res) => { const s = questSessions.get(req.body.sessionId); if (!s || s.userKey !== req.userKey || s.chestPending) return res.status(400).json({ error: 'Invalid.' }); const cur = s.questions[s.index], ok = parseInt(req.body.choice, 10) === cur.a; let gg = 0; if (ok) { s.streak++; gg = 10 + Math.min(s.streak * 4, 24); s.earnedGold += gg; addGold(req.user, gg); if (s.streak % 3 === 0) s.chestPending = true; saveDB(); } else s.streak = 0; s.index++; const fin = s.index >= s.questions.length && !s.chestPending, nq = s.index < s.questions.length ? s.questions[s.index] : null; if (fin) questSessions.delete(req.body.sessionId); res.json({ correct: ok, goldGain: gg, streak: s.streak, totalEarned: s.earnedGold, chestPending: s.chestPending, finished: fin, next: nq ? { index: s.index, q: nq.q, opts: nq.opts } : null, user: sanitizeUser(req.user) }); });
app.post('/api/quest/chest', requireAuth, (req, res) => { const s = questSessions.get(req.body.sessionId); if (!s || s.userKey !== req.userKey || !s.chestPending) return res.status(400).json({ error: 'No chest.' }); const b = [25, 40, 65][Math.floor(Math.random() * 3)]; s.earnedGold += b; s.chestPending = false; addGold(req.user, b); saveDB(); const fin = s.index >= s.questions.length, nq = !fin ? s.questions[s.index] : null; if (fin) questSessions.delete(req.body.sessionId); res.json({ bonus: b, totalEarned: s.earnedGold, finished: fin, next: nq ? { index: s.index, q: nq.q, opts: nq.opts } : null, user: sanitizeUser(req.user) }); });

app.post('/api/castle/start', requireAuth, (req, res) => { const sl = Math.min(Math.max(0, parseInt(req.body.startLevel, 10) || 0), req.user.castleUnlocked || 0), rid = crypto.randomBytes(10).toString('hex'); castleRuns.set(rid, { userKey: req.userKey, expectedLevel: sl, coinsInLevel: 0 }); res.json({ runId: rid }); });
app.post('/api/castle/coin', requireAuth, (req, res) => { const r = castleRuns.get(req.body.runId); if (!r || r.userKey !== req.userKey || r.coinsInLevel >= 6) return res.json({ user: sanitizeUser(req.user) }); r.coinsInLevel++; addGold(req.user, 8); saveDB(); res.json({ user: sanitizeUser(req.user) }); });
app.post('/api/castle/clear', requireAuth, (req, res) => { const r = castleRuns.get(req.body.runId), lvl = parseInt(req.body.levelIndex, 10); if (!r || r.userKey !== req.userKey || lvl !== r.expectedLevel) return res.status(400).json({ error: 'Invalid.' }); const rw = CASTLE_REWARDS[lvl] || 35; addGold(req.user, rw); r.coinsInLevel = 0; if (lvl === 14) { req.user.kingWins = (req.user.kingWins || 0) + 1; req.user.castleUnlocked = 0; castleRuns.delete(req.body.runId); broadcastSystemChat(`👑 ${req.user.username} conquered all 15 Castle Run levels and reached THE KING! (+${rw} Gold)`); } else { if (lvl + 1 > (req.user.castleUnlocked || 0)) req.user.castleUnlocked = lvl + 1; r.expectedLevel++; } saveDB(); res.json({ reward: rw, user: sanitizeUser(req.user) }); });

app.post('/api/arcade/start', requireAuth, (req, res) => { const g = ['dragon', 'elephant', 'snowflake', 'archery'].includes(req.body.game) ? req.body.game : 'dragon', rid = crypto.randomBytes(10).toString('hex'); arcadeRuns.set(rid, { userKey: req.userKey, game: g, startedAt: Date.now() }); res.json({ runId: rid }); });
app.post('/api/arcade/finish', requireAuth, (req, res) => {
  const run = arcadeRuns.get(req.body.runId); if (!run || run.userKey !== req.userKey) return res.status(400).json({ error: 'Invalid.' }); arcadeRuns.delete(req.body.runId);
  const el = Math.max(1, (Date.now() - run.startedAt) / 1000), sd = Math.min(Math.max(0, parseInt(req.body.distance, 10) || 0), Math.floor(el * 100) + 80), sc = Math.min(Math.max(0, parseInt(req.body.coins, 10) || 0), Math.floor(el * 3) + 5);
  let ge = 0;
  if (run.game === 'snowflake') { const sb = Math.min(sd, Math.floor(el * 10) + 15); ge = Math.min(500, Math.floor(sb * 1.5) + sc * 5); if (sb > (req.user.bestSnowflake || 0)) req.user.bestSnowflake = sb; }
  else if (run.game === 'archery') { const won = !!req.body.won && el >= 2.5, hl = Math.min(5, Math.max(0, parseInt(req.body.hits, 10) || 0)); ge = won ? 50 + sc * 5 : hl * 4; if (won) req.user.archeryWins = (req.user.archeryWins || 0) + 1; }
  else { ge = Math.min(500, Math.floor(sd / 40) + sc * 5); if (run.game === 'dragon' && sd > (req.user.bestDragon || 0)) req.user.bestDragon = sd; if (run.game === 'elephant' && sd > (req.user.bestElephant || 0)) req.user.bestElephant = sd; }
  if (ge > 0) addGold(req.user, ge); saveDB();
  if (run.game === 'archery' && req.body.won) broadcastSystemChat(`🏹 ${req.user.username} defeated the Arena Knight in Archer PvP! (+${ge} Gold)`);
  res.json({ goldEarned: ge, distance: sd, user: sanitizeUser(req.user) });
});

app.get('/api/pvp/lobby', (req, res) => { const w = []; for (const m of pvpMatches.values()) if (m.status === 'waiting') w.push({ id: m.id, hostName: m.p1.name, hostEmoji: m.p1.emoji }); res.json({ matches: w }); });
app.post('/api/pvp/create', requireAuth, (req, res) => { for (const [id, m] of pvpMatches.entries()) if (m.p1.key === req.userKey && m.status === 'waiting') pvpMatches.delete(id); const id = 'P_' + crypto.randomBytes(5).toString('hex'); pvpMatches.set(id, { id, status: 'waiting', winner: null, createdAt: Date.now(), clients: new Set(), arrows: [], p1: { key: req.userKey, name: req.user.username, emoji: MEDIVALS[req.user.avatar]?.emoji || '👨‍🌾', x: 200, y: 480, hearts: 5, lastShot: 0 }, p2: null }); res.json({ matchId: id }); });
app.post('/api/pvp/join', requireAuth, (req, res) => { const m = pvpMatches.get(req.body.matchId); if (!m || m.status !== 'waiting') return res.status(404).json({ error: 'Not available.' }); if (m.p1.key === req.userKey) return res.status(400).json({ error: 'Own match!' }); m.p2 = { key: req.userKey, name: req.user.username, emoji: MEDIVALS[req.user.avatar]?.emoji || '👨‍🌾', x: 1720, y: 480, hearts: 5, lastShot: 0 }; m.status = 'active'; broadcastPvp(m); res.json({ matchId: m.id }); });
app.get('/api/pvp/stream', (req, res) => { const m = pvpMatches.get(req.query.matchId); if (!m) return res.status(404).end(); res.setHeader('Content-Type', 'text/event-stream'); res.setHeader('Cache-Control', 'no-cache'); res.setHeader('Connection', 'keep-alive'); res.setHeader('X-Accel-Buffering', 'no'); res.flushHeaders?.(); m.clients.add(res); sendSSE(res, 'state', pvpSnapshot(m)); req.on('close', () => m.clients.delete(res)); });
app.post('/api/pvp/move', requireAuth, (req, res) => { const m = pvpMatches.get(req.body.matchId); if (!m || m.status !== 'active') return res.json({ ok: false }); const p = m.p1.key === req.userKey ? m.p1 : (m.p2?.key === req.userKey ? m.p2 : null); if (!p) return res.status(403).end(); const nx = Math.max(20, Math.min(PVP_W - 20, Number(req.body.x) || p.x)), ny = Math.max(20, Math.min(PVP_H - 20, Number(req.body.y) || p.y)); if (!PVP_ROCKS.some(rk => Math.hypot(nx - rk.x, ny - rk.y) < rk.r + 14)) { p.x = nx; p.y = ny; } res.json({ ok: true }); });
app.post('/api/pvp/shoot', requireAuth, (req, res) => { const m = pvpMatches.get(req.body.matchId); if (!m || m.status !== 'active') return res.json({ ok: false }); const p = m.p1.key === req.userKey ? m.p1 : (m.p2?.key === req.userKey ? m.p2 : null); const now = Date.now(); if (!p || now - p.lastShot < 350) return res.json({ ok: false }); const dx = Number(req.body.dx) || 0, dy = Number(req.body.dy) || 0, len = Math.hypot(dx, dy) || 1; p.lastShot = now; m.arrows.push({ x: p.x + (dx / len) * 22, y: p.y + (dy / len) * 22, vx: (dx / len) * 520, vy: (dy / len) * 520, owner: req.userKey }); res.json({ ok: true }); });
app.post('/api/pvp/leave', requireAuth, (req, res) => { const m = pvpMatches.get(req.body.matchId); if (!m) return res.json({ ok: true }); if (m.status === 'waiting' && m.p1.key === req.userKey) pvpMatches.delete(m.id); else if (m.status === 'active') { const w = m.p1.key === req.userKey ? m.p2 : m.p1; m.status = 'finished'; m.winner = w?.name || null; if (w && db.users[w.key]) { addGold(db.users[w.key], 35); saveDB(); } broadcastPvp(m); setTimeout(() => pvpMatches.delete(m.id), 5000); } res.json({ ok: true }); });

app.get('/api/leaderboard', (req, res) => { const now = Date.now(); const players = Object.values(db.users).map(u => { const uc = Object.keys(u.inventory || {}).length, tv = Object.entries(u.inventory || {}).reduce((a, [id, q]) => a + (MEDIVALS[id]?.sellValue || 0) * q, 0); return { username: u.username, online: now - (u.lastSeen || 0) < 30000, gold: u.gold, avatar: MEDIVALS[u.avatar] || MEDIVALS.peasant, badges: u.badges || [], uniqueCount: uc, kingWins: u.kingWins || 0, netWorth: u.gold + tv }; }).sort((a, b) => b.netWorth - a.netWorth); res.json({ leaderboard: players.slice(0, 30), onlinePlayers: players.filter(p => p.online) }); });

initDB().then(() => { app.listen(PORT, () => console.log(`🏰 Medivalet running on port ${PORT}`)); }).catch(err => { console.error('Failed:', err); process.exit(1); });
