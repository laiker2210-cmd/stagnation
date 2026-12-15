import { usePlayer } from '@/store/playerStore';
import { deriveVitals } from '@/data/indicators';
import VitalBar from './VitalBar';
import styles from '@/styles/components/topbar.module.scss';

// Верхняя панель (раздел 1.1): шесть показателей и иконка сердца → здоровье.
export default function TopBar({ onOpenHealth }) {
    const { state } = usePlayer();
    const vitals = deriveVitals(state.appliedStats, state.vitals);
    const items = [
        vitals.health,
        vitals.radiation,
        vitals.hunger,
        vitals.thirst,
        vitals.biohazard,
        vitals.stamina,
    ];

    return (
        <header className={styles.topbar}>
            <div className={styles.vitals}>
                {items.map((item) => (
                    <VitalBar key={item.label} item={item} />
                ))}
            </div>
            <button
                type="button"
                className={styles.heart}
                onClick={onOpenHealth}
                aria-label="Здоровье и показатели"
                title="Здоровье и показатели"
            >
                ♥
            </button>
        </header>
    );
}
