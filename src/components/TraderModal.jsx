import { useState, useMemo } from "react";
import { usePlayer } from "@/store/playerStore";
import { ITEM_BY_ID } from "@/data/items";
import { formatMoney } from "@/utils/format";
import Modal from "./Modal";
import ItemCard from "./ItemCard";
import pagerStyles from "@/styles/components/chatpanel.module.scss";
import styles from "@/styles/components/trader.module.scss";
import panelStyles from "@/styles/components/pagepanel.module.scss";

// Базовые предметы для торговли (магазин).
const TRADER_STOCK = [
    { id: "knife-rust", price: 50 },
    { id: "pistol-makar", price: 200 },
    { id: "jacket-civil", price: 150 },
    { id: "hood-filter", price: 100 },
    { id: "backpack-canvas", price: 120 },
    { id: "ammo-9x18", price: 30 },
    { id: "water-bottle", price: 20 },
    { id: "bread-ration", price: 25 },
    { id: "medkit-basic", price: 80 },
];

// Цены покупки/продажи.
const SELL_PRICE = 10; // цена за единицу при продаже

// Варианты количества для покупки.
const BUY_QTYS = [1, 5, 10, 50];
// Варианты количества для продажи.
const SELL_QTYS = [1, 5, 10, "all"];

// 10b: карточка «Купить» — inline-форма «Кол-во: [поле] [пресеты] [Купить · N ₽]» вместо
// выпадающего списка количества (баг: .qtyList-поповер вылезал за край карточки на 390px).
// Значение живёт в поле: клик по пресету заполняет поле, кнопка покупает значение поля —
// решение владельца (референс UnsafeArea, блок shop-item-purchase-details). Продажа не тронута.
function ShopBuyCard({ item, price, onBuy }) {
    const [qty, setQty] = useState(1);

    function pickQty(q) {
        // 18c: пресет ПРИБАВЛЯЕТ к текущему значению (5 → ×10 → 15 → ×1 → 16), не заменяет; clamp ≥1 (changeQty/totalCost 44/53) сохранён
        setQty((p) => Math.max(1, (Number(p) || 0) + q));
    }

    function changeQty(e) {
        const n = Math.max(1, Math.floor(Number(e.target.value)) || 1);
        setQty(n);
    }

    function buy() {
        const n = Math.max(1, Math.floor(Number(qty)) || 1);
        onBuy(item.id, n);
    }

    const totalCost = price * Math.max(1, Math.floor(Number(qty)) || 1);
    const priceLineText = `Цена: ${formatMoney(price)} ₽ · Итого: ${formatMoney(totalCost)} ₽`;

    return (
        <div className={styles.item}>
            <ItemCard item={item} mode="compact" />
            <div className={styles.shopItemPurchaseDetails}>
                <span className={styles.qtyLabel}>Кол-во:</span>
                <input
                    type="number"
                    min="1"
                    step="1"
                    className={styles.qtyField}
                    value={qty}
                    onChange={changeQty}
                    aria-label="Количество"
                />
                <div className={styles.qtyPicks}>
                    {BUY_QTYS.map((q) => (
                        <button
                            key={q}
                            type="button"
                            className={`${styles.qtyPick} ${qty === q ? styles.selected : ""}`}
                            onClick={() => pickQty(q)}
                        >
                            {q}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className={styles.buyBtn}
                    onClick={buy}
                    disabled={!Number.isFinite(qty) || qty < 1}
                >
                    Купить
                    <span className={styles.buyPrice}>
                        {" "}
                        · {formatMoney(totalCost)} ₽
                    </span>
                </button>
            </div>
            <span className={styles.priceLine}>{priceLineText}</span>
        </div>
    );
}

export default function TraderModal({ onClose, onBack, page = false }) {
    const { state, update } = usePlayer();
    const [tab, setTab] = useState("buy"); // 'buy' | 'sell'
    const [expandedItem, setExpandedItem] = useState(null);
    const [selectedQty, setSelectedQty] = useState(1);
    const [listPage, setListPage] = useState(1); // 12d: пагинация по 10, сброс при смене вкладки — в обработчике таба

    // Предметы игрока в инвентаре (для вкладки «Продать»).
    // Показываем все предметы из инвентаря (не только хардкод-лист).
    const playerInventory = useMemo(() => {
        return state.inventory.filter((stack) => {
            const item = ITEM_BY_ID[stack.itemId];
            return item;
        });
    }, [state.inventory]);

    // 12d: пагинация по 10 (паттерн ChatPanel: полный массив в памяти, в DOM — срез страницы).
    // Сброс страницы — в обработчике смены вкладки (setPage(1) в onClick таба), без эффектов.
    const tabArr = useMemo(
        () => (tab === "buy" ? TRADER_STOCK : playerInventory),
        [tab, playerInventory],
    );
    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(tabArr.length / 10)),
        [tabArr],
    );
    const clampedPage = Math.min(Math.max(listPage, 1), totalPages);
    const visibleItems = useMemo(
        () => tabArr.slice((clampedPage - 1) * 10, clampedPage * 10),
        [tabArr, clampedPage],
    );
    const prevDisabled = clampedPage <= 1;
    const nextDisabled = clampedPage >= totalPages;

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

            let sellQty = qty === "all" ? inv[idx].qty : qty * packSize;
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
        const totalAmmo = state.inventory.reduce(
            (sum, s) => (s.itemId === itemId ? sum + s.qty : sum),
            0,
        );
        return Math.ceil(totalAmmo / (item.packSize || 1));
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
        <Modal
            onClose={onClose}
            onBack={onBack}
            page={page}
            pageNav={false}
            contentClassName={
                page
                    ? `${panelStyles.pagePanel}`
                    : `${styles.content} modal-standard`
            }
        >
            <h2 className={styles.title}>Торговец</h2>

            <div className={styles.balance}>
                Баланс: <strong>{formatMoney(state.blackRubles)} ₽</strong>
            </div>

            <div className={styles.tabs}>
                <button
                    type="button"
                    className={`${styles.tab} ${tab === "buy" ? styles.activeTab : ""}`}
                    onClick={() => {
                        setTab("buy");
                        setListPage(1);
                        setExpandedItem(null);
                    }}
                >
                    Купить
                </button>
                <button
                    type="button"
                    className={`${styles.tab} ${tab === "sell" ? styles.activeTab : ""}`}
                    onClick={() => {
                        setTab("sell");
                        setListPage(1);
                        setExpandedItem(null);
                    }}
                >
                    Продать
                </button>
            </div>

            <div className={styles.items}>
                {tab === "buy" ? (
                    // === Вкладка «Купить» — товары магазина ===
                    visibleItems.map(({ id: itemId, price }) => {
                        const item = ITEM_BY_ID[itemId];
                        if (!item) return null;

                        return (
                            <ShopBuyCard
                                key={itemId}
                                item={item}
                                price={price}
                                onBuy={handleBuy}
                            />
                        );
                    })
                ) : // === Вкладка «Продать» — только предметы игрока ===
                visibleItems.length === 0 ? (
                    <p className={styles.empty}>Нет предметов для продажи</p>
                ) : (
                    visibleItems.map((stack) => {
                        const itemId = stack.itemId;
                        const item = ITEM_BY_ID[itemId];
                        if (!item) return null;

                        const qtyInInventory = getQtyInInventory(itemId);
                        const isExpanded = expandedItem === itemId;

                        return (
                            <div
                                key={itemId}
                                className={`${styles.item} ${isExpanded ? styles.expanded : ""}`}
                            >
                                <ItemCard
                                    item={item}
                                    mode="compact"
                                    clickable
                                    onClick={() => handleSellClick(itemId)}
                                >
                                    <span className={styles.itemQty}>
                                        В инвентаре: ×{qtyInInventory} пач.
                                    </span>
                                </ItemCard>
                                <div
                                    className={`${styles.itemActions} ${styles.itemActionsSell}`}
                                >
                                    <div className={styles.actionWrapper}>
                                        <button
                                            type="button"
                                            className={`${styles.btn} ${isExpanded ? styles.hidden : ""} ${qtyInInventory <= 0 && !isExpanded ? styles.disabled : ""}`}
                                            disabled={
                                                qtyInInventory <= 0 &&
                                                !isExpanded
                                            }
                                            onClick={() =>
                                                handleSellClick(itemId)
                                            }
                                        >
                                            {isExpanded
                                                ? `×${selectedQty}`
                                                : `Продать (+${formatMoney(SELL_PRICE)} ₽)`}
                                        </button>
                                        <div
                                            className={`${styles.qtyList} ${isExpanded ? styles.visible : ""}`}
                                        >
                                            {SELL_QTYS.map((q) => (
                                                <button
                                                    key={q}
                                                    type="button"
                                                    className={`${styles.qtyBtn} ${selectedQty === q ? styles.selected : ""} ${q === "all" ? styles.allBtn : ""}`}
                                                    onClick={() => {
                                                        setSelectedQty(q);
                                                        handleSell(itemId, q);
                                                    }}
                                                    disabled={
                                                        q !== "all" &&
                                                        qtyInInventory <= 0
                                                    }
                                                >
                                                    {q === "all"
                                                        ? "Все"
                                                        : `${q}`}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
            {totalPages > 1 && (
                <div className={`${pagerStyles.pager} ${pagerStyles.card}`}>
                    <button
                        type="button"
                        className={`${pagerStyles.chanBtn}${prevDisabled ? ` ${pagerStyles.disabled}` : ""}`}
                        disabled={prevDisabled}
                        onClick={() => setListPage((p) => Math.max(1, p - 1))}
                    >
                        ‹ Назад
                    </button>
                    <span className={pagerStyles.pageCount}>
                        стр. {clampedPage} из {totalPages}
                    </span>
                    <button
                        type="button"
                        className={`${pagerStyles.chanBtn}${nextDisabled ? ` ${pagerStyles.disabled}` : ""}`}
                        disabled={nextDisabled}
                        onClick={() =>
                            setListPage((p) => Math.min(totalPages, p + 1))
                        }
                    >
                        Вперёд ›
                    </button>
                </div>
            )}
        </Modal>
    );
}
