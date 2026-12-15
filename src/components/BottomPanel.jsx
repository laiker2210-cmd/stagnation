import { STATION_POINTS } from '@/data/pda';
import { STATIONS } from '@/data/stations';
import { stub } from '@/utils';
import { STR_OUTSKIRTS_PREFIX } from '@/data/constants';
import styles from '@/styles/components/bottompanel.module.scss';

// Нижняя панель станции (раздел 1.1): Торговец, НПС, Камера хранения (только
// на станции) и список пунктов: фракционные торговцы, штабы, переходы.
// Пункт «переход в окрестности» ведёт в окрестности и обратно.
export default function BottomPanel({ location, onNavigate, onOpenTrader }) {
    const current = STATIONS.find((s) => s.name === location) || null;
    const isStation = Boolean(current && current.type !== 'outskirts');

    const specials = STATION_POINTS.slice(0, 3); // Торговец, НПС, Камера хранения
    const points = STATION_POINTS.slice(3); // остальные пункты станции

    const handlePoint = (p) => {
        if (p.id === 'outskirts') {
            // Переход в окрестности текущей станции.
            onNavigate(STR_OUTSKIRTS_PREFIX + ' ' + current.name);
            return;
        }
        stub(p.label);
    };

    // В окрестностях нижняя панель пуста: спец-пункты и переходы доступны только на станции.
    if (!isStation) {
        return null;
    }

    return (
        <section className={styles.bottom}>
            <div className={styles.specials}>
                <button
                    type="button"
                    className={`${styles.special} ${styles.left}`}
                    onClick={onOpenTrader}
                >
                    {specials[0].label}
                </button>
                {specials.slice(1).map((s, i) => (
                    <button
                        key={s.id}
                        type="button"
                        className={`${styles.special} ${i === 1 ? styles.right : ''}`}
                        onClick={() => stub(s.label)}
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <div className={styles.points}>
                {points.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        className={styles.point}
                        onClick={() => handlePoint(p)}
                    >
                        {p.label}
                    </button>
                ))}
            </div>
        </section>
    );
}
