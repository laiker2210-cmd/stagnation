// Предметы, слоты экипировки и стартовый набор (Этап 2: рюкзак + амуниция).

export const EQUIPMENT_SLOTS = [
    { id: 'weaponMain', label: 'Основное оружие' },
    { id: 'weaponSide', label: 'Вторичное оружие' },
    { id: 'melee', label: 'Ближний бой' },
    { id: 'helmet', label: 'Шлем' },
    { id: 'armor', label: 'Броня' },
    { id: 'artifact', label: 'Артефакт' },
    { id: 'backpack', label: 'Рюкзак' },
];

// Ключи статов на русском для отображения в UI.
export const STATS_LABELS = {
    damage: 'Урон',
    accuracy: 'Точность',
    range: 'Дальность',
    rpm: 'Выстрелы/мин',
    armor: 'Броня',
    bio: 'Защита от био',
    rad: 'Защита от радиации',
    slotsBonus: 'Бонус слотов',
    thirst: 'Жажда',
    hunger: 'Голод',
    health: 'Здоровье',
};

export const ITEMS = [
    {
        id: 'knife-rust',
        name: 'Нож «Ржавый»',
        type: 'weapon',
        slot: 'melee',
        weight: 1.2,
        stackable: false,
        icon: '/icons/weapon.svg',
        description: 'Базовое холодное оружие. Урон: 16, Точность: 82%, Дальность: ближний, 42 уд/мин.',
        stats: {
            damage: 16,
            accuracy: 82,
            range: 'ближний',
            rpm: 42,
        },
    },
    {
        id: 'pistol-makar',
        name: 'Пистолет «Макар»',
        type: 'weapon',
        slot: 'weaponSide',
        weight: 1.0,
        stackable: false,
        icon: '/icons/weapon.svg',
        description: 'Пистолет калибра 9×18. Урон: 24, Точность: 71%, Дальность: 35м, 45 выстр/мин, магазин на 12 патронов.',
        ammoType: '9×18',
        magSize: 12,
        stats: {
            damage: 24,
            accuracy: 71,
            range: 35,
            rpm: 45,
        },
    },
    {
        id: 'jacket-civil',
        name: 'Куртка выживальщика',
        type: 'armor',
        slot: 'armor',
        weight: 4.0,
        stackable: false,
        icon: '/icons/armor.svg',
        description: 'Базовая броня. Броня: 14, Защита от био: 6, Защита от радиации: 4.',
        stats: {
            armor: 14,
            bio: 6,
            rad: 4,
        },
    },
    {
        id: 'hood-filter',
        name: 'Капюшон с фильтром',
        type: 'helmet',
        slot: 'helmet',
        weight: 1.5,
        stackable: false,
        icon: '/icons/armor.svg',
        description: 'Лёгкий шлем. Броня: 6, Защита от био: 8, Защита от радиации: 5.',
        stats: {
            armor: 6,
            bio: 8,
            rad: 5,
        },
    },
    {
        id: 'backpack-canvas',
        name: 'Брезентовый рюкзак',
        type: 'gear',
        slot: 'backpack',
        weight: 1.8,
        stackable: false,
        icon: '/icons/gear.svg',
        description: 'Стартовый рюкзак. Бонус слотов: +0.',
        stats: {
            slotsBonus: 0,
        },
    },
    {
        id: 'ammo-9x18',
        name: 'Патроны 9×18',
        type: 'ammo',
        slot: null,
        weight: 0.01,
        stackable: true,
        icon: '/icons/ammo.svg',
        description: 'Пистолетные патроны калибра 9×18. Упаковка: 30 шт.',
        packSize: 30,
    },
    {
        id: 'water-bottle',
        name: 'Вода (0.5л)',
        type: 'consumable',
        slot: null,
        weight: 0.5,
        stackable: true,
        icon: '/icons/consumable.svg',
        description: 'Бутылка воды 0.5л. Восстанавливает 30 жажды.',
        effects: { thirst: 30 },
        stats: { thirst: 30 },
    },
    {
        id: 'bread-ration',
        name: 'Паёк хлеба',
        type: 'consumable',
        slot: null,
        weight: 0.3,
        stackable: true,
        icon: '/icons/consumable.svg',
        description: 'Кусок хлеба. Восстанавливает 20 голода.',
        effects: { hunger: 20 },
        stats: { hunger: 20 },
    },
    {
        id: 'medkit-basic',
        name: 'Аптечка базовая',
        type: 'med',
        slot: null,
        weight: 0.2,
        stackable: true,
        icon: '/icons/med.svg',
        description: 'Базовая аптечка. Восстанавливает 40 здоровья.',
        effects: { health: 40 },
        stats: { health: 40 },
    },
];

export const ITEM_BY_ID = ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: item }), {});

// Краткое описание - первое предложение (до первой точки).
export function getShortDescription(item) {
    if (!item?.description) return '';
    const dotIndex = item.description.indexOf('.');
    if (dotIndex === -1) return item.description;
    return item.description.slice(0, dotIndex + 1);
}

// Явный маппинг ammoType → itemId (расширяется при добавлении новых патронов).
export const AMMO_TYPE_MAP = {
    '9×18': 'ammo-9x18',
};

export const STARTER_INVENTORY = [
    { itemId: 'ammo-9x18', qty: 60 },
    { itemId: 'water-bottle', qty: 2 },
    { itemId: 'bread-ration', qty: 2 },
    { itemId: 'medkit-basic', qty: 1 },
];

export const STARTER_EQUIPMENT = {
    weaponMain: null,
    weaponSide: { itemId: 'pistol-makar', condition: 100, magCurrent: 12, magSize: 12 },
    melee: { itemId: 'knife-rust', condition: 100 },
    helmet: { itemId: 'hood-filter', condition: 100 },
    armor: { itemId: 'jacket-civil', condition: 100 },
    artifact: null,
    backpack: { itemId: 'backpack-canvas', condition: 100 },
};

export function createEquipmentInstance(itemId) {
    const item = ITEM_BY_ID[itemId];
    if (!item) return null;

    if (item.type === 'weapon') {
        const magSize = item.magSize ?? 0;
        return {
            itemId,
            condition: 100,
            magCurrent: magSize,
            magSize,
        };
    }

    return {
        itemId,
        condition: 100,
    };
}

export function normalizeEquipment(input = {}) {
    return EQUIPMENT_SLOTS.reduce((acc, slot) => {
        const raw = input?.[slot.id] ?? STARTER_EQUIPMENT[slot.id] ?? null;
        if (!raw) {
            acc[slot.id] = null;
            return acc;
        }

        // Совместимость со старым форматом: строка itemId.
        if (typeof raw === 'string') {
            acc[slot.id] = createEquipmentInstance(raw);
            return acc;
        }

        const itemId = raw.itemId;
        const item = ITEM_BY_ID[itemId];
        if (!item) {
            acc[slot.id] = null;
            return acc;
        }

        if (item.type === 'weapon') {
            const magSize = raw.magSize ?? item.magSize ?? 0;
            acc[slot.id] = {
                itemId,
                condition: raw.condition ?? 100,
                magCurrent: Math.max(0, Math.min(magSize, raw.magCurrent ?? magSize)),
                magSize,
            };
            return acc;
        }

        acc[slot.id] = {
            itemId,
            condition: raw.condition ?? 100,
        };
        return acc;
    }, {});
}
