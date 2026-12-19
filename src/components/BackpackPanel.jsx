import { useMemo, useState } from 'react';
import { usePlayer } from '@/store/playerStore';
import { deriveSecondary, computeInventoryWeight, computeBackpackBonus, deriveVitals } from '@/data/indicators';
import {
    EQUIPMENT_SLOTS,
    ITEM_BY_ID,
    STATS_LABELS,
    createEquipmentInstance,
} from '@/data/items';
import ItemCard from './ItemCard';
import pagerStyles from '@/styles/components/chatpanel.module.scss';
import styles from '@/styles/components/backpack.module.scss';
import panelStyles from '@/styles/components/pagepanel.module.scss';

const ITEM_TYPE_COLORS = {
    weapon: '#e74c3c',
    armor: '#3498db',
    helmet: '#3498db',
    consumable: '#2ecc71',
    ammo: '#f39c12',
    med: '#e91e63',
    gear: '#9b59b6',
};

const FILTERS = [
    { id: 'all', label: 'Все' },
    { id: 'weapon', label: 'Оружие' },
    { id: 'armor', label: 'Броня' },
    { id: 'helmet', label: 'Шлем' },
    { id: 'consumable', label: 'Расходники' },
    { id: 'ammo', label: 'Патроны' },
    { id: 'med', label: 'Мед' },
    { id: 'gear', label: 'Снаряжение' },
];

function formatDetails(item, stackQty, equipEntry) {
    const lines = [
        `ID: ${item.id}`,
        `Тип: ${item.type}`,
        `Вес: ${item.weight} кг`,
    ];

    if (item.slot) lines.push(`Слот: ${item.slot}`);
    if (typeof stackQty === 'number') {
        if (item.packSize) {
            console.log(item.packSize);
            lines.push(`Остаток: ${stackQty} шт. (${Math.ceil(stackQty / item.packSize)} пач.)`);
        } else {
            lines.push(`Остаток: ${stackQty}`);
        }
        
        
    }
    if (item.packSize) lines.push(`В пачке: ${item.packSize} патронов`);

    if (equipEntry?.condition !== undefined) lines.push(`Состояние: ${equipEntry.condition}%`);
    if (equipEntry?.magCurrent !== undefined && equipEntry?.magSize !== undefined) {
        lines.push(`Патроны в магазине: ${equipEntry.magCurrent}/${equipEntry.magSize}`);
    }

    if (item.ammoType) lines.push(`Тип патронов: ${item.ammoType}`);

    if (item.stats) {
        Object.entries(item.stats).forEach(([key, value]) => {
            const label = STATS_LABELS[key] || key;
            lines.push(`${label}: ${value}`);
        });
    }

    return lines;
}

export default function BackpackPanel() {
    const { state, update } = usePlayer();
    const [tab, setTab] = useState('inventory');
    const [filter, setFilter] = useState('all');
    const [expandedIndex, setExpandedIndex] = useState(null);
    const [page, setPage] = useState(1); // 12d: пагинация по 10, сброс при смене вкладки — в onClick таба

    const secondary = useMemo(() => deriveSecondary(state.appliedStats), [state.appliedStats]);
    const backpackBonus = useMemo(
        () => computeBackpackBonus(state.equipment, ITEM_BY_ID),
        [state.equipment],
    );
    const carryMax = secondary.carryWeight.value + backpackBonus;
    const carryNow = useMemo(
        () => computeInventoryWeight(state.inventory, state.equipment, ITEM_BY_ID),
        [state.inventory, state.equipment],
    );
    const overburdened = carryNow > carryMax;

    const visibleStacks = useMemo(() => state.inventory.filter((stack) => {
        const item = ITEM_BY_ID[stack.itemId];
        if (!item) return false;
        if (filter === 'all') return true;
        return item.type === filter;
    }), [state.inventory, filter]);

    // 12d: пагинация по 10 (паттерн ChatPanel: полный массив в памяти, в DOM — срез страницы).
    // Сброс страницы — в обработчике смены вкладки (setPage(1) в onClick таба), без эффектов.
    const listArr = useMemo(() => (tab === 'inventory' ? visibleStacks : EQUIPMENT_SLOTS), [tab, visibleStacks]);
    const totalPages = useMemo(() => Math.max(1, Math.ceil(listArr.length / 10)), [listArr]);
    const clampedPage = Math.min(Math.max(page, 1), totalPages);
    const listPage = useMemo(() => listArr.slice((clampedPage - 1) * 10, clampedPage * 10), [listArr, clampedPage]);
    const prevDisabled = clampedPage <= 1;
    const nextDisabled = clampedPage >= totalPages;

    function equipFromStack(stack) {
        const item = ITEM_BY_ID[stack.itemId];
        if (!item?.slot) return;

        update((prev) => {
            const inv = prev.inventory.map((x) => ({ ...x }));
            const eq = { ...prev.equipment };
            const idx = inv.findIndex((x) => x.itemId === stack.itemId);
            if (idx < 0) return {};

            // Для патронов вычитаем packSize (целую пачку), для остального — 1
            const removeQty = item.packSize ?? 1;
            inv[idx].qty = (inv[idx].qty ?? 0) - removeQty;
            if (inv[idx].qty <= 0) inv.splice(idx, 1);

            const old = eq[item.slot];
            if (old) {
                const oldItemId = typeof old === 'string' ? old : old.itemId;
                const oldIdx = inv.findIndex((x) => x.itemId === oldItemId);
                if (oldIdx >= 0) {
                    inv[oldIdx].qty = (inv[oldIdx].qty ?? 0) + 1;
                } else {
                    inv.push({ itemId: oldItemId, qty: 1 });
                }
            }

            eq[item.slot] = createEquipmentInstance(item.id);
            return { inventory: inv, equipment: eq };
        });
    }

    function unequip(slotId) {
        update((prev) => {
            const current = prev.equipment?.[slotId];
            if (!current) return {};

            const currentItemId = typeof current === 'string' ? current : current.itemId;
            const currentItem = ITEM_BY_ID[currentItemId];
            const inv = prev.inventory.map((x) => ({ ...x }));
            const idx = inv.findIndex((x) => x.itemId === currentItemId);
            
            // Для патронов возвращаем packSize, для остального — 1
            const returnQty = currentItem?.packSize ?? 1;
            if (idx >= 0) inv[idx].qty = (inv[idx].qty ?? 0) + returnQty;
            else inv.push({ itemId: currentItemId, qty: returnQty });

            return {
                inventory: inv,
                equipment: { ...prev.equipment, [slotId]: null },
            };
        });
    }

    function handleUseConsumable(stack) {
        const item = ITEM_BY_ID[stack.itemId];
        if (!item?.effects) return;

        update((prev) => {
            const inv = prev.inventory.map((x) => ({ ...x }));
            const idx = inv.findIndex((x) => x.itemId === stack.itemId);
            if (idx < 0) return {};

            inv[idx].qty -= 1;
            if (inv[idx].qty <= 0) inv.splice(idx, 1);

            const vitals = deriveVitals(prev.appliedStats, prev.vitals);
            const nextVitals = { ...prev.vitals };

            if (item.effects.health) {
                nextVitals.health = Math.min(vitals.health.max, (prev.vitals.health ?? vitals.health.value) + item.effects.health);
            }
            if (item.effects.hunger) {
                nextVitals.hunger = Math.min(vitals.hunger.max, (prev.vitals.hunger ?? vitals.hunger.value) + item.effects.hunger);
            }
            if (item.effects.thirst) {
                nextVitals.thirst = Math.min(vitals.thirst.max, (prev.vitals.thirst ?? vitals.thirst.value) + item.effects.thirst);
            }

            return { inventory: inv, vitals: nextVitals };
        });
    }

    return (
        <div className={panelStyles.pagePanel}>
            <h2 className={styles.title}>Рюкзак</h2>

            <div className={styles.carry}>
                Вес: <strong>{carryNow.toFixed(1)}</strong> / {carryMax.toFixed(1)} кг
                {overburdened && <span className={styles.over}> — перегружен!</span>}
            </div>

            <div className={styles.tabs}>
                <button
                    type="button"
                    className={`${styles.tab} ${tab === 'inventory' ? styles.activeTab : ''}`}
                    onClick={() => { setTab('inventory'); setPage(1); }}
                >
                    Инвентарь
                </button>
                <button
                    type="button"
                    className={`${styles.tab} ${tab === 'equipment' ? styles.activeTab : ''}`}
                    onClick={() => { setTab('equipment'); setPage(1); }}
                >
                    Амуниция
                </button>
            </div>

            {tab === 'inventory' && (
                <>
                    <div className={styles.filters}>
                        {FILTERS.map((f) => (
                            <button
                                key={f.id}
                                type="button"
                                className={`${styles.filter} ${filter === f.id ? styles.active : ''}`}
                                onClick={() => setFilter(f.id)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <div className={styles.items}>
                        {visibleStacks.length === 0 && <p className={styles.empty}>Нет предметов по фильтру</p>}
                        {listPage.map((stack, index) => {
                            const item = ITEM_BY_ID[stack.itemId];
                            const canEquip = Boolean(item?.slot);
                            const canUse = item?.type === 'consumable' || item?.type === 'med';
                            const isExpanded = expandedIndex === index;

                            if (isExpanded) {
                                return (
                                    <div key={`${stack.itemId}-${index}`} className={styles.itemExpanded}>
                                        <div className={styles.expandedHeader}>
                                            <div className={styles.itemIcon}>
                                                <img src={item?.icon || '/icons/weapon.svg'} alt="" className={styles.itemIconImg} />
                                            </div>
                                            <div className={styles.expandedTitleInfo}>
                                                <span className={`${styles.itemName} ${styles.expandedTitle}`} style={{ color: ITEM_TYPE_COLORS[item?.type] || undefined }}>
                                                    {item?.name ?? stack.itemId}
                                                </span>
                                                <button type="button" className={styles.closeBtn} onClick={() => setExpandedIndex(null)}>
                                                    Закрыть ×
                                                </button>
                                            </div>
                                        </div>
                                        <div className={styles.expandedDesc}>{item?.description}</div>
                                        <ul className={styles.expandedDetails}>
                                            {formatDetails(item, stack.qty, null).map((line) => (
                                                <li key={line}>{line}</li>
                                            ))}
                                        </ul>
                                        <div className={styles.itemActions}>
                                            <button
                                                type="button"
                                                className={styles.btn}
                                                onClick={() => setExpandedIndex(null)}
                                            >
                                                {item?.packSize ? `×${Math.ceil(stack.qty / item.packSize)}` : `×${stack.qty}`}
                                            </button>
                                            {canEquip && (
                                                <button
                                                    type="button"
                                                    className={styles.btn}
                                                    onClick={() => { equipFromStack(stack); setExpandedIndex(null); }}
                                                    disabled={stack.qty <= 0}
                                                >
                                                    Экипировать
                                                </button>
                                            )}
                                            {canUse && (
                                                <button
                                                    type="button"
                                                    className={styles.btn}
                                                    onClick={() => { handleUseConsumable(stack); setExpandedIndex(null); }}
                                                    disabled={stack.qty <= 0}
                                                >
                                                    Использовать
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={`${stack.itemId}-${index}`} className={styles.item}>
                                <div className={styles.itemIcon}>
                                    <img src={item?.icon || '/icons/weapon.svg'} alt="" className={styles.itemIconImg} />
                                </div>
                                <div className={styles.itemInfo}>
                                    <span
                                        className={styles.itemNameClickable}
                                        style={{ color: ITEM_TYPE_COLORS[item?.type] || undefined }}
                                        onClick={() => setExpandedIndex(index)}
                                    >
                                        {item?.name ?? stack.itemId}
                                    </span>
                                    <span className={styles.itemDesc}>
                                        {item?.type} · {item?.weight} кг
                                        {item?.packSize ? ` · ${Math.ceil(stack.qty / item.packSize)} пач.` : ` · ост. ${stack.qty}`}
                                    </span>
                                </div>
                                <div className={styles.itemActions}>
                                        {canEquip && (
                                            <button
                                                type="button"
                                                className={styles.btn}
                                                onClick={() => equipFromStack(stack)}
                                                disabled={stack.qty <= 0}
                                            >
                                                Экипировать
                                            </button>
                                        )}
                                        {canUse && (
                                            <button
                                                type="button"
                                                className={styles.btn}
                                                onClick={() => handleUseConsumable(stack)}
                                                disabled={stack.qty <= 0}
                                            >
                                                Использовать
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {tab === 'equipment' && (
                <div className={styles.items}>
                    {listPage.map((slot, index) => {
                        const entry = state.equipment?.[slot.id];
                        const itemId = entry ? (typeof entry === 'string' ? entry : entry.itemId) : null;
                        const item = itemId ? ITEM_BY_ID[itemId] : null;
                        const isExpanded = expandedIndex === `equip-${index}`;

                        if (isExpanded && item) {
                            return (
                                <div key={slot.id} className={styles.itemExpanded}>
                                    <div className={styles.expandedHeader}>
                                        <span className={`${styles.itemName} ${styles.expandedTitle}`}>{slot.label}</span>
                                        <button type="button" className={styles.closeBtn} onClick={() => setExpandedIndex(null)}>
                                            Закрыть ×
                                        </button>
                                    </div>
                                    <ItemCard item={item} mode="expanded" showIcon={false} />
                                    <ul className={styles.expandedDetails}>
                                        {formatDetails(item, undefined, typeof entry === 'string' ? null : entry).map((line) => (
                                            <li key={line}>{line}</li>
                                        ))}
                                    </ul>
                                    <div className={styles.itemActions}>
                                        <button type="button" className={styles.btn} onClick={() => { unequip(slot.id); setExpandedIndex(null); }}>
                                            Снять
                                        </button>
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <div key={slot.id} className={styles.item}>
                                {item ? (
                                    <ItemCard
                                        item={item}
                                        mode="compact"
                                        clickable
                                        onClick={() => setExpandedIndex(`equip-${index}`)}
                                    >
                                        <span className={styles.itemDesc}>
                                            {item.weight} кг
                                            {entry?.condition !== undefined ? ` · сост. ${entry.condition}%` : ''}
                                            {entry?.magCurrent !== undefined && entry?.magSize !== undefined
                                                ? ` · ${entry.magCurrent}/${entry.magSize}`
                                                : ''}
                                        </span>
                                    </ItemCard>
                                ) : (
                                    <div className={styles.item}>
                                        <span className={styles.empty}>Пусто</span>
                                    </div>
                                )}
                                <div className={styles.itemActions}>
                                    {item && (
                                        <button type="button" className={styles.btn} onClick={() => unequip(slot.id)}>
                                            Снять
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {totalPages > 1 && (
                <div className={`${pagerStyles.pager} ${pagerStyles.card}`}>
                    <button
                        type="button"
                        className={`${pagerStyles.chanBtn}${prevDisabled ? ` ${pagerStyles.disabled}` : ''}`}
                        disabled={prevDisabled}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                        ‹ Назад
                    </button>
                    <span className={pagerStyles.pageCount}>стр. {clampedPage} из {totalPages}</span>
                    <button
                        type="button"
                        className={`${pagerStyles.chanBtn}${nextDisabled ? ` ${pagerStyles.disabled}` : ''}`}
                        disabled={nextDisabled}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                        Вперёд ›
                    </button>
                </div>
            )}
        </div>
    );
}
