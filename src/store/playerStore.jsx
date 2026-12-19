/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { emptyStats } from '@/data/characteristics';
import { classes } from '@/data/classes';
import { STARTER_EQUIPMENT, STARTER_INVENTORY, normalizeEquipment } from '@/data/items';

const STORAGE_KEY = 'stagnation-player';

// Объединяет стакы с одинаковым itemId в один.
function mergeInventoryStacks(inventory) {
    const merged = {};
    for (const item of inventory) {
        if (!merged[item.itemId]) {
            merged[item.itemId] = { itemId: item.itemId, qty: 0 };
        }
        merged[item.itemId].qty += item.qty;
    }
    return Object.values(merged);
}

// Текущие значения жизненных показателей (максимум здоровья/выносливости считается из характеристик).
const DEFAULT_VITALS = { health: 100, stamina: 100, hunger: 100, thirst: 100, radiation: 0, biohazard: 0 };

function defaultClassLevels() {
    return classes.reduce((acc, c) => ({ ...acc, [c.id]: 1 }), {});
}

function defaultState() {
    return {
        selectedClass: null, // id выбранного класса (null — не выбран)
        classLevels: defaultClassLevels(), // уровень каждого класса (1–6)
        purchasedPoints: 0, // докупленные очки характеристик (0–25)
        appliedStats: emptyStats(), // применённые характеристики
        vitals: { ...DEFAULT_VITALS }, // текущие жизненные показатели
        inventory: STARTER_INVENTORY.map((x) => ({ ...x })), // предметы в рюкзаке
        equipment: { ...STARTER_EQUIPMENT }, // надетая амуниция по слотам
        log: [], // журнал событий (движение/регенерация/голод/жажда) для отладки
        avatar: null, // { type: 'base' | 'custom', src: string }
        blackRubles: 500, // чёрные рубли
        classTokens: 0, // ЖС — жетоны класса
        metroTokens: 0, // ЖМ — жетоны метро
        groupTokens: 0, // ЖГ — жетоны группировки
        lastClassChangeAt: null, // timestamp последней смены класса (null — никогда)
        location: 'МетроДепо', // текущая локация игрока (станция или окрестности)
        mapPosition: null, // позиция на карте окрестностей { row, col } (null — не в окрестностях)
        mutants: [], // мутанты на текущей локации { row, col, mutantId, hp, maxHp, defeated }
        // Профиль игрока
        nick: 'Игрок', // никнейм
        gender: 'male', // мужской/женский
        status: '', // короткая строка статуса
        grouping: null, // группировка (null — не состоит)
        groupingRank: null, // звание в группировке
        level: 1, // уровень персонажа
        rank: 'Новичок', // ранг
        experience: 0, // опыт
        expToNextLevel: 500, // опыт до следующего уровня
        registeredAt: new Date().toLocaleDateString('ru-RU'), // дата регистрации
    };
}

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        const parsed = JSON.parse(raw);
        return {
            ...defaultState(),
            ...parsed,
            classLevels: { ...defaultClassLevels(), ...(parsed.classLevels || {}) },
            appliedStats: { ...emptyStats(), ...(parsed.appliedStats || {}) },
            vitals: { ...DEFAULT_VITALS, ...(parsed.vitals || {}) },
            equipment: normalizeEquipment({ ...STARTER_EQUIPMENT, ...(parsed.equipment || {}) }),
            quickSlots: Array.isArray(parsed.quickSlots) && parsed.quickSlots.length === 5
                ? parsed.quickSlots.map((s) => (typeof s === 'string' ? s : null))
                : [null, null, null, null, null],
            log: Array.isArray(parsed.log) ? parsed.log : [],
            mutants: Array.isArray(parsed.mutants) ? parsed.mutants : [],
            inventory: Array.isArray(parsed.inventory)
                ? mergeInventoryStacks(parsed.inventory.map((x) => ({ ...x })))
                : mergeInventoryStacks(STARTER_INVENTORY.map((x) => ({ ...x }))),
        };
    } catch {
        return defaultState();
    }
}

// Записывает дефолтный игровой стейт в localStorage (этап (а)) — «вход» без API.
// Нужно на этапе (а): PlayerProvider пишет ключ только после маунта, а RequireAuth
// проверяет ключ до маунта игрового дерева. После этапа (в) заменяется серверной сессией.
export function seedPlayerState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState()))
    } catch {
        // localStorage может быть недоступен (приватный режим и т.п.)
    }
}

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
    const [state, setState] = useState(loadState);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // localStorage может быть недоступен (приватный режим и т.п.)
        }
    }, [state]);

    // Принимает объект-патч или функцию (prev) => patch. Функциональная форма
    // нужна, чтобы при пошаговом движении корректно накапливать изменения виталов.
    const update = useCallback((patch) => setState((prev) => {
        const next = typeof patch === 'function' ? patch(prev) : patch;
        return { ...prev, ...next, inventory: next.inventory ? mergeInventoryStacks(next.inventory) : prev.inventory };
    }), []);

    return (
        <PlayerContext.Provider value={{ state, update }}>
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const ctx = useContext(PlayerContext);
    if (!ctx) throw new Error('usePlayer должен использоваться внутри PlayerProvider');
    return ctx;
}