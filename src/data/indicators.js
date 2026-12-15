// Расчёт жизненных и вторичных/боевых показателей из характеристик (разделы 3–4).
// Чистые функции без UI - источник данных для TopBar/HealthModal и будущего боя/экипировки.

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// Значение характеристики по id (0, если не задано).
function stat(appliedStats, id) {
    return appliedStats?.[id] ?? 0;
}

// Жизненные показатели (раздел 4). Возвращает объект по ключам, готовый для отображения.
// appliedStats — применённые характеристики; current — текущие значения (из стора).
export function deriveVitals(appliedStats, current = {}) {
    const healthStat = stat(appliedStats, 'health');
    const enduranceStat = stat(appliedStats, 'endurance');

    const healthMax = 100 + 6 * healthStat; // +6 к максимуму здоровья за очко
    const staminaMax = 100 + 6 * enduranceStat; // +6 к запасу выносливости за очко

    return {
        health: {
            label: 'Здоровье',
            value: clamp(current.health ?? healthMax, 0, healthMax),
            max: healthMax,
            color: '#e74c3c',
        },
        stamina: {
            label: 'Выносливость',
            value: clamp(current.stamina ?? staminaMax, 0, staminaMax),
            max: staminaMax,
            color: '#2ecc71',
        },
        hunger: { label: 'Голод', value: current.hunger ?? 100, max: 100, color: '#e67e22' },
        thirst: { label: 'Жажда', value: current.thirst ?? 100, max: 100, color: '#3498db' },
        radiation: { label: 'Радиация', value: current.radiation ?? 0, max: 100, color: '#f1c40f' },
        biohazard: { label: 'Биоопасность', value: current.biohazard ?? 0, max: 100, color: '#9b59b6' },
    };
}

// Базовый переносимый вес (без очков Силы и рюкзака).
export const BASE_CARRY_WEIGHT = 15; // кг

// Бонус слотов рюкзака (по умолчанию 0, при экипировке - добавляется).
export const BACKPACK_SLOT_BONUS = 15; // кг за экипированный рюкзак

// Вторичные/боевые показатели (раздел 4), рассчитанные из характеристик.
// Пока не выводятся в UI - готовы для боя, экипировки и крафта.
export function deriveSecondary(appliedStats) {
    const strength = stat(appliedStats, 'strength');
    const agility = stat(appliedStats, 'agility');
    const intellect = stat(appliedStats, 'intellect');
    const health = stat(appliedStats, 'health');
    const accuracy = stat(appliedStats, 'accuracy');
    const luck = stat(appliedStats, 'luck');
    const craft = stat(appliedStats, 'craft');

    return {
        carryWeight: { label: 'Переносимый вес', value: BASE_CARRY_WEIGHT + strength }, // базовый +1 кг за очко Силы
        dodge: { label: 'Уклонение', value: Math.min(40, agility * 2) }, // % уклонения (потолок 40%)
        hitDodger: { label: 'Попадание по уклоняющемуся', value: Math.min(90, agility * 1) }, // % попадания по уклоняющемуся (потолок 90%)
        critChance: { label: 'Шанс крита', value: Math.min(75, 5 + intellect * 1 + accuracy * 0.5 + luck * 0.5) }, // % (потолок 75%)
        gunAccuracy: { label: 'Меткость стрельбы', value: Math.min(95, 60 + accuracy * 1.5 + intellect * 0.5) }, // % попадания (потолок 95%)
        defense: { label: 'Защита', value: health * 1.5 }, // защита
        critResist: { label: 'Сопротивление криту', value: health * 0.5 }, // % сопротивления криту (множитель входящего крита мин. ×1.1)
        incomingCritReduction: { label: 'Снижение входящего крита', value: Math.max(5, intellect * 1) }, // % снижения входящего крита (мин. 5%)
        xpMutants: { label: 'Бонус опыта с мутантов', value: intellect * 0.5 }, // бонус опыта с мутантов, %
        xpPlayers: { label: 'Бонус опыта с игроков', value: intellect * 1 }, // бонус опыта с игроков, %
        craftCostReduction: { label: 'Снижение расхода при крафте', value: Math.min(50, craft * 1) }, // % снижения расхода при крафте (цена не ниже 50%)
        repairKitBonus: { label: 'Эффективность ремкомплекта', value: craft * 2 }, // % эффективности ремкомплекта
    };
}

// Расчёт бонуса переносимого веса от экипированного рюкзака.
export function computeBackpackBonus(equipment, itemById) {
    const backpackEntry = equipment?.backpack;
    if (!backpackEntry) return 0;
    const itemId = typeof backpackEntry === 'string' ? backpackEntry : backpackEntry.itemId;
    const item = itemById?.[itemId];
    if (!item) return 0;
    // Базовый рюкзак (+15 кг), другие рюкзаки — через stats.slotsBonus.
    if (item.id === 'backpack-canvas') return BACKPACK_SLOT_BONUS;
    return (item.stats?.slotsBonus ?? 0) * BACKPACK_SLOT_BONUS;
}

// Суммарный вес: инвентарь + экипировка.
export function computeInventoryWeight(inventory = [], equipment = {}, itemById = {}) {
    const invWeight = inventory.reduce((sum, stack) => {
        const item = itemById[stack.itemId];
        if (!item) return sum;
        return sum + item.weight * (stack.qty ?? 0);
    }, 0);

    const equippedIds = Object.values(equipment)
        .filter(Boolean)
        .map((entry) => (typeof entry === 'string' ? entry : entry.itemId));
    const eqWeight = equippedIds.reduce((sum, itemId) => {
        const item = itemById[itemId];
        return sum + (item?.weight ?? 0);
    }, 0);

    return Number((invWeight + eqWeight).toFixed(2));
}

// Расход и регенерация жизненных показателей (раздел 4).
// Тик раз в 2 минуты (только пока игрок в игре): регенерация + голод/жажда.
export const REGEN_INTERVAL_MS = 120000; // 2 минуты
export const REGEN_STAMINA = 10; // +выносливости за тик (до максимума)
export const REGEN_HEALTH = 50; // +здоровья за тик (до максимума)
export const HUNGER_PER_TICK = 4; // голод −4 за 2 мин → 100→0 за 50 мин
export const THIRST_PER_TICK = 5; // жажда −5 за 2 мин → 100→0 за 40 мин
export const STAMINA_PER_STEP = 1; // выносливость за шаг движения

// Списание выносливости при перемещении на один сектор.
export function stepVitals(vitals = {}) {
    return {
        ...vitals,
        stamina: Math.max(0, (vitals.stamina ?? 0) - STAMINA_PER_STEP),
    };
}

// Раз в 2 минуты: регенерация выносливости/здоровья (не выше максимума)
// и списание голода/жажды (не ниже 0).
export function applyTick(vitals = {}, appliedStats) {
    const d = deriveVitals(appliedStats, vitals);
    return {
        ...vitals,
        health: clamp((vitals.health ?? d.health.max) + REGEN_HEALTH, 0, d.health.max),
        stamina: clamp((vitals.stamina ?? d.stamina.max) + REGEN_STAMINA, 0, d.stamina.max),
        hunger: Math.max(0, (vitals.hunger ?? 100) - HUNGER_PER_TICK),
        thirst: Math.max(0, (vitals.thirst ?? 100) - THIRST_PER_TICK),
    };
}
