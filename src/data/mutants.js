// Мутанты - данные и спавн на карте окрестностей.

export const MUTANT_TYPES = [
    {
        id: 'rat-big',
        name: 'Гигантская крыса',
        hp: 30,
        damage: 5,
        xp: 10,
        loot: [
            { itemId: 'bread-ration', chance: 0.3 },
        ],
        icon: '🐀',
        difficulty: 'easy',
    },
    {
        id: 'crawler',
        name: 'Ползун',
        hp: 60,
        damage: 12,
        xp: 25,
        loot: [
            { itemId: 'medkit-basic', chance: 0.2 },
            { itemId: 'water-bottle', chance: 0.4 },
        ],
        icon: '🦎',
        difficulty: 'medium',
    },
    {
        id: 'hollow-person',
        name: 'Пустошный',
        hp: 100,
        damage: 20,
        xp: 50,
        loot: [
            { itemId: 'ammo-9x18', chance: 0.5 },
            { itemId: 'medkit-basic', chance: 0.3 },
        ],
        icon: '🧟',
        difficulty: 'hard',
    },
    {
        id: 'mutant-dog',
        name: 'Мутант-пёс',
        hp: 80,
        damage: 18,
        xp: 40,
        loot: [
            { itemId: 'bread-ration', chance: 0.4 },
            { itemId: 'water-bottle', chance: 0.3 },
        ],
        icon: '🐕',
        difficulty: 'medium',
    },
    {
        id: 'spider-giant',
        name: 'Гигантский паук',
        hp: 50,
        damage: 15,
        xp: 30,
        loot: [
            { itemId: 'medkit-basic', chance: 0.25 },
        ],
        icon: '🕷️',
        difficulty: 'medium',
    },
    {
        id: 'boss-titan',
        name: 'Титан',
        hp: 300,
        damage: 40,
        xp: 200,
        loot: [
            { itemId: 'ammo-9x18', chance: 0.8 },
            { itemId: 'medkit-basic', chance: 0.6 },
            { itemId: 'water-bottle', chance: 0.7 },
            { itemId: 'bread-ration', chance: 0.7 },
        ],
        icon: '👹',
        difficulty: 'boss',
    },
];

export const MUTANT_BY_ID = MUTANT_TYPES.reduce((acc, m) => ({ ...acc, [m.id]: m }), {});

// Спавн мутантов на карте окрестностей.
// Каждый мутант имеет позицию на карте и тип.
export function generateMutantSpawns(mapSize, count = 15) {
    const spawns = [];
    const usedPositions = new Set();

    for (let i = 0; i < count; i++) {
        let row, col, key;
        let attempts = 0;
        do {
            row = Math.floor(Math.random() * mapSize);
            col = Math.floor(Math.random() * mapSize);
            key = `${row}:${col}`;
            attempts++;
        } while (usedPositions.has(key) && attempts < 100);

        usedPositions.add(key);

        // Весовой рандом: лёгкие мутанты чаще, боссы реже.
        const weights = MUTANT_TYPES.map((m) => {
            if (m.difficulty === 'easy') return 40;
            if (m.difficulty === 'medium') return 30;
            if (m.difficulty === 'hard') return 20;
            if (m.difficulty === 'boss') return 2;
            return 10;
        });
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let rand = Math.random() * totalWeight;
        let mutantType = MUTANT_TYPES[0];
        for (let j = 0; j < MUTANT_TYPES.length; j++) {
            rand -= weights[j];
            if (rand <= 0) {
                mutantType = MUTANT_TYPES[j];
                break;
            }
        }

        spawns.push({
            row,
            col,
            mutantId: mutantType.id,
            hp: mutantType.hp,
            maxHp: mutantType.hp,
            defeated: false,
        });
    }

    return spawns;
}
