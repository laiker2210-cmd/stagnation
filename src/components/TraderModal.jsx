import { useState, useMemo } from 'react';
import { usePlayer } from '@/store/playerStore';
import { ITEM_BY_ID, getShortDescription } from '@/data/items';
import Modal from './Modal';
import ItemCard from './ItemCard';
import styles from '@/styles/components/trader.module.scss';

// Базовые предметы для торговли (магазин).
const TRADER_STOCK = [
    { id: 'knife-rust', price: 50 },
    { id: 'pistol-makar', price: 200 },
    { id: 'jacket-civil', price: 150 },
    { id: 'hood-filter', price: 100 },
    { id: 'backpack-canvas', price: 120 },
    { id: 'ammo-9x18', price: 30 },
    { id: 'water-bottle', price: 20 },
    { id: 'bread-ration', price: 25 },
    { id: 'medkit-basic', price: 80 },
];

// Цены покупки/продажи.
const SELL_PRICE = 10; // цена за единицу при продаже

// Варианты количества для покупки.
const BUY_QTYS = [1, 5, 10, 50];
// Варианты количества для продажи.
const SELL_QTYS = [1, 5, 10, 'all'];

export default function TraderModal({ onClose, onBack }) {
    const { state, update } = usePlayer();
    const [tab, setTab] = useState('buy'); // 'buy' | 'sell'
    const [expandedItem, setExpandedItem] = useState(null);
    const [selectedQty, setSelectedQty] = useState(1);

    // Предметы игрока в инвентаре (для вкладки «Продать»).
    // Показываем все предметы из инвентаря (не только хардкод-лист).
    const playerInventory = useMemo(() => {
        return state.inventory.filter((stack) => {
            const item = ITEM_BY_ID[stack.itemId];
            return item;
        });
    }, [state.inventory]);

    function handleBuy(itemId, qty) {
        const item = ITEM_BY_ID[itemId];
        if (!item) return;

        const packSize = item.packSize || 1;
        const bulletsQty = qty * packSize;

        update((prev) => {
            const inv = [...prev.inventory];
            const idx = inv.findIndex((x) => x.itemId === itemId);
            if (idx >= 0) {
                inv[idx] = { ...inv[idx], qty: inv[idx].qty + bulletsQty };
            } else {
                inv.push({ itemId, qty: bulletsQty });
            }
            return { inventory: inv };
        });
    }

    function handleSell(itemId, qty) {
        const item = ITEM_BY_ID[itemId];
        if (!item) return;

        const packSize = item.packSize || 1;

        update((prev) => {
            const inv = [...prev.inventory];
            const idx = inv.findIndex((x) => x.itemId === itemId);
            if (idx < 0) return {};

            let sellQty = qty === 'all' ? inv[idx].qty : qty * packSize;
            if (sellQty > inv[idx].qty) sellQty = inv[idx].qty;
            if (sellQty <= 0) return {};

            if (sellQty >= inv[idx].qty) {
                inv.splice(idx, 1);
            } else {
                inv[idx] = { ...inv[idx], qty: inv[idx].qty - sellQty };
            }

            return {
                inventory: inv,
                blackRubles: prev.blackRubles + sellQty * SELL_PRICE,
            };
        });
    }

    function getQtyInInventory(itemId) {
        const item = ITEM_BY_ID[itemId];
        if (!item) return 0;
        const totalAmmo = state.inventory.reduce((sum, s) => s.itemId === itemId ? sum + s.qty : sum, 0);
        return Math.ceil(totalAmmo / (item.packSize || 1));
    }

    function handleBuyClick(itemId) {
        if (expandedItem === itemId) {
            handleBuy(itemId, selectedQty);
            setExpandedItem(null);
            setSelectedQty(1);
        } else {
            setExpandedItem(itemId);
            setSelectedQty(1);
        }
    }

    function handleSellClick(itemId) {
        if (expandedItem === itemId) {
            handleSell(itemId, selectedQty);
            setExpandedItem(null);
            setSelectedQty(1);
        } else {
            setExpandedItem(itemId);
            setSelectedQty(1);
        }
    }

    return (
        <Modal onClose={onClose} onBack={onBack} contentClassName={`${styles.content} modal-standard`}>
            <h2 className={styles.title}>Торговец</h2>

            <div className={styles.balance}>
                Баланс: <strong>{state.blackRubles} ₽</strong>
            </div>

            <div className={styles.tabs}>
                <button
                    type="button"
                    className={`${styles.tab} ${tab === 'buy' ? styles.activeTab : ''}`}
                    onClick={() => { setTab('buy'); setExpandedItem(null); }}
                >
                    Купить
                </button>
                <button
                    type="button"
                    className={`${styles.tab} ${tab === 'sell' ? styles.activeTab : ''}`}
                    onClick={() => { setTab('sell'); setExpandedItem(null); }}
                >
                    Продать
                </button>
            </div>

            <div className={styles.items}>
                {tab === 'buy' ? (
                    // === Вкладка «Купить» — товары магазина ===
                    TRADER_STOCK.map(({ id: itemId, price }) => {
                        const item = ITEM_BY_ID[itemId];
                        if (!item) return null;

                        const isExpanded = expandedItem === itemId;
                        const totalCost = price * selectedQty;

                        return (
                            <div key={itemId} className={`${styles.item} ${isExpanded ? styles.expanded : ''}`}>
                                <ItemCard
                                    item={item}
                                    mode="compact"
                                    clickable
                                    onClick={() => handleBuyClick(itemId)}
                                >
                                    <span className={styles.itemDesc}>{getShortDescription(item)}</span>
                                </ItemCard>
                                <div className={styles.itemActions}>
                                    <div className={styles.actionWrapper}>
                                        <button
                                            type="button"
                                            className={`${styles.btn} ${isExpanded ? styles.hidden : ''}`}
                                            onClick={() => handleBuyClick(itemId)}
                                            style={isExpanded ? { pointerEvents: 'none', visibility: 'hidden' } : undefined}
                                        >
                                            {isExpanded ? `×${selectedQty}` : `${totalCost} ₽`}
                                        </button>
                                        <div className={`${styles.qtyList} ${isExpanded ? styles.visible : ''}`}>
                                            {BUY_QTYS.map((q) => (
                                                <button
                                                    key={q}
                                                    type="button"
                                                    className={`${styles.qtyBtn} ${selectedQty === q ? styles.selected : ''}`}
                                                    onClick={() => {
                                                        setSelectedQty(q);
                                                        handleBuy(itemId, q);
                                                    }}
                                                >
                                                    ×{q}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    // === Вкладка «Продать» — только предметы игрока ===
                    playerInventory.length === 0 ? (
                        <p className={styles.empty}>Нет предметов для продажи</p>
                    ) : (
                        playerInventory.map((stack) => {
                            const itemId = stack.itemId;
                            const item = ITEM_BY_ID[itemId];
                            if (!item) return null;

                            const qtyInInventory = getQtyInInventory(itemId);
                            const isExpanded = expandedItem === itemId;

                            return (
                                <div key={itemId} className={`${styles.item} ${isExpanded ? styles.expanded : ''}`}>
                                    <ItemCard
                                        item={item}
                                        mode="compact"
                                        clickable
                                        onClick={() => handleSellClick(itemId)}
                                    >
                                        <span className={styles.itemQty}>В инвентаре: ×{qtyInInventory} пач.</span>
                                    </ItemCard>
                                    <div className={styles.itemActions}>
                                        <div className={styles.actionWrapper}>
                                            <button
                                                type="button"
                                                className={`${styles.btn} ${isExpanded ? styles.hidden : ''} ${qtyInInventory <= 0 && !isExpanded ? styles.disabled : ''}`}
                                                disabled={qtyInInventory <= 0 && !isExpanded}
                                                onClick={() => handleSellClick(itemId)}
                                            >
                                                {isExpanded ? `×${selectedQty}` : `Продать (+${SELL_PRICE} ₽)`}
                                            </button>
                                            <div className={`${styles.qtyList} ${isExpanded ? styles.visible : ''}`}>
                                                {SELL_QTYS.map((q) => (
                                                    <button
                                                        key={q}
                                                        type="button"
                                                        className={`${styles.qtyBtn} ${selectedQty === q ? styles.selected : ''} ${q === 'all' ? styles.allBtn : ''}`}
                                                        onClick={() => {
                                                            setSelectedQty(q);
                                                            handleSell(itemId, q);
                                                        }}
                                                        disabled={q !== 'all' && qtyInInventory <= 0}
                                                    >
                                                        {q === 'all' ? 'Все' : `×${q}`}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )
                )}
            </div>
        </Modal>
    );
}
