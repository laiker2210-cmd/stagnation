import { useEffect, useState } from 'react';
import { classes, CLASS_LEVELS, CLASS_COSTS } from '@/data/classes';
import { CLASS_CHANGE_COOLDOWN_MS } from '@/data/constants';
import { usePlayer } from '@/store/playerStore';
import Modal from './Modal';
import styles from '@/styles/components/class.module.scss';

function formatCooldown(ms) {
    const total = Math.ceil(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Классы (раздел 7): выбор класса с подтверждением и повышение уровня за ЖС.
// Смена класса бесплатна, но доступна не чаще раза в 24 часа.
export default function ClassModal({ onClose, onBack, page = false }) {
    const { state, update } = usePlayer();
    // Класс, выбранный в списке, но ещё не подтверждённый.
    const [pending, setPending] = useState(state.selectedClass);
    const [now, setNow] = useState(() => Date.now());

    // Тик каждую секунду для обновления обратного отсчёта.
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);

    const cooldownLeft = state.lastClassChangeAt
        ? CLASS_CHANGE_COOLDOWN_MS - (now - state.lastClassChangeAt)
        : 0;
    const onCooldown = cooldownLeft > 0;

    const confirm = () => {
        if (!pending) return;
        // Смена класса фиксирует timestamp только если класс реально меняется.
        const isChange = pending !== state.selectedClass;
        update({
            selectedClass: pending,
            ...(isChange ? { lastClassChangeAt: Date.now() } : {}),
        });
    };

    const upgrade = () => {
        const id = state.selectedClass;
        if (!id) return;
        const level = state.classLevels[id] ?? 1;
        if (level >= CLASS_LEVELS.length) return;
        const cost = CLASS_COSTS[level - 1];
        if (state.classTokens < cost) return;
        update({
            classLevels: { ...state.classLevels, [id]: level + 1 },
            classTokens: state.classTokens - cost,
        });
    };

    return (
        <Modal onClose={onClose} onBack={onBack} page={page} contentClassName={`${styles.content} modal-standard`}>
            <h2 className={styles.title}>Класс</h2>

            <div className={styles.balance}>
                Жетоны класса (ЖС): <strong>{state.classTokens}</strong>
            </div>
            <p className={styles.note}>Уровни класса: {CLASS_LEVELS.join(' → ')}</p>

            <div className={styles.classes}>
                {classes.map((cls) => {
                    const level = state.classLevels[cls.id] ?? 1;
                    const isSelected = state.selectedClass === cls.id;
                    const isPending = pending === cls.id;
                    const isMax = level >= CLASS_LEVELS.length;
                    const cost = isMax ? null : CLASS_COSTS[level - 1];
                    const canUpgrade = isSelected && !isMax && state.classTokens >= cost;

                    return (
                        <div
                            key={cls.id}
                            className={`${styles.cls} ${isPending ? styles.active : ''}`}
                        >
                            <button
                                type="button"
                                className={styles.select}
                                onClick={() => setPending(cls.id)}
                            >
                                <span className={styles.clsName}>{cls.name}</span>
                                <span className={styles.clsMeta}>
                                    {CLASS_LEVELS[level - 1]} · профиль: {cls.mainStat}
                                </span>
                                {isSelected && <span className={styles.check}>текущий</span>}
                                {isPending && !isSelected && (
                                    <span className={styles.check}>выбран</span>
                                )}
                            </button>
                            <p className={styles.clsDesc}>{cls.description}</p>

                            {isSelected && (
                                <div className={styles.upgrade}>
                                    {isMax ? (
                                        <span className={styles.max}>Максимальный уровень</span>
                                    ) : (
                                        <>
                                            <span className={styles.cost}>
                                                Переход на «{CLASS_LEVELS[level]}»: {cost} ЖС
                                            </span>
                                            <button
                                                type="button"
                                                className={styles.upgradeBtn}
                                                onClick={upgrade}
                                                disabled={!canUpgrade}
                                            >
                                                Повысить уровень
                                            </button>
                                            {!canUpgrade && state.classTokens < cost && (
                                                <span className={styles.lack}>Недостаточно ЖС</span>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className={styles.confirmRow}>
                <button
                    type="button"
                    className={styles.confirmBtn}
                    onClick={confirm}
                    disabled={!pending || pending === state.selectedClass || onCooldown}
                >
                    Подтвердить
                </button>
                {onCooldown && (
                    <span className={styles.cooldown}>
                        Смена класса доступна через {formatCooldown(cooldownLeft)}
                    </span>
                )}
                {!onCooldown && pending && pending !== state.selectedClass && (
                    <span className={styles.cooldownHint}>
                        Смена класса бесплатна (раз в 24 ч)
                    </span>
                )}
            </div>
        </Modal>
    );
}