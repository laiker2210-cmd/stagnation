import { useState, useEffect, useRef } from 'react';
import {
    characteristics,
    emptyStats,
    START_POINTS,
    MAX_PER_STAT,
} from '@/data/characteristics';
import { MAX_PURCHASED_POINTS } from '@/data/constants';
import { formatMoney } from '@/utils/format';
import { usePlayer } from '@/store/playerStore';
import Modal from './Modal';
import styles from '@/styles/components/character.module.scss';

// Цена покупки очка: 20 000 + (n − 1) × 10 000 (n — порядковый номер покупки).
function purchaseCost(purchased) {
    return 20000 + purchased * 10000;
}

// Характеристики персонажа (раздел 3): ручное распределение очков, применить/сбросить/купить.
export default function CharacterModal({ onClose, onBack, page = false }) {
    const { state, update } = usePlayer();
    const [stats, setStats] = useState(() => ({ ...state.appliedStats }));
    const [message, setMessage] = useState('');
    const lastStoreRef = useRef(state.appliedStats);

    // Синхронизация локального стейта с store при изменении appliedStats.
    useEffect(() => {
        const store = state.appliedStats;
        const prevStore = lastStoreRef.current;
        const storeKeys = Object.keys(store);
        const prevKeys = Object.keys(prevStore);
        if (storeKeys.length !== prevKeys.length ||
            storeKeys.some((k) => (store[k] ?? 0) !== (prevStore[k] ?? 0))) {
            lastStoreRef.current = store;
            setStats({ ...store });
        }
    }, [state.appliedStats]);

    const budget = START_POINTS + state.purchasedPoints;
    const spent = Object.values(stats).reduce((a, b) => a + b, 0);
    const left = budget - spent;
    const cost = purchaseCost(state.purchasedPoints);
    const canBuyMore = state.purchasedPoints < MAX_PURCHASED_POINTS;
    const canAfford = state.blackRubles >= cost;

    const change = (id, delta) => {
        setMessage('');
        setStats((prev) => {
            const next = prev[id] + delta;
            if (next < 0 || next > MAX_PER_STAT) return prev;
            if (delta > 0 && left <= 0) return prev;
            return { ...prev, [id]: next };
        });
    };

    const resetStats = () => {
        setStats(emptyStats());
        setMessage('Характеристики сброшены в 0');
    };

    const applyStats = () => {
        update({ appliedStats: { ...stats } });
        setMessage('Характеристики применены');
    };

    const buyPoint = () => {
        if (!canBuyMore || !canAfford) return;
        update({
            purchasedPoints: state.purchasedPoints + 1,
            blackRubles: state.blackRubles - cost,
        });
        setMessage(`Очко куплено за ${formatMoney(cost)} ₽`);
    };

    return (
        <Modal onClose={onClose} onBack={onBack} page={page} contentClassName={`${styles.content} modal-standard`}>
            <h2 className={styles.title}>Характеристики</h2>
            <div className={styles.counter}>
                Свободные очки: <strong>{left}</strong> / {budget}
            </div>
            <p className={styles.purchaseInfo}>
                Докуплено очков: {state.purchasedPoints} / {MAX_PURCHASED_POINTS}
            </p>

            <div className={styles.stats}>
                {characteristics.map((c) => (
                    <div className={styles.stat} key={c.id}>
                        <div className={styles.statHead}>
                            <span className={styles.statName}>{c.name}</span>
                            <div className={styles.controls}>
                                <button
                                    type="button"
                                    className={styles.btn}
                                    onClick={() => change(c.id, -1)}
                                    disabled={stats[c.id] === 0}
                                >
                                    −
                                </button>
                                <span className={styles.statValue}>{stats[c.id]}</span>
                                <button
                                    type="button"
                                    className={styles.btn}
                                    onClick={() => change(c.id, 1)}
                                    disabled={stats[c.id] >= MAX_PER_STAT || left <= 0}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        <p className={styles.statDesc}>{c.description}</p>
                    </div>
                ))}
            </div>

            {message && <p className={styles.message}>{message}</p>}

            <div className={styles.actions}>
                <button type="button" className={styles.action} onClick={applyStats}>
                    Применить
                </button>
                <button type="button" className={styles.action} onClick={resetStats}>
                    Сбросить
                </button>
            </div>

            <button
                type="button"
                className={styles.buy}
                onClick={buyPoint}
                disabled={!canBuyMore || !canAfford}
            >
                {canBuyMore
                    ? `Купить очко — ${formatMoney(cost)} ₽`
                    : 'Куплено максимум (25)'}
            </button>
            {canBuyMore && !canAfford && (
                <p className={styles.hint}>
                    Недостаточно чёрных рублей (нужно {formatMoney(cost)} ₽).
                </p>
            )}
        </Modal>
    );
}
