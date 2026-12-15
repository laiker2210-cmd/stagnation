import { useEffect, useRef, useState } from 'react';
import { STATIONS } from '@/data/stations';
import SectorMap from './SectorMap';
import MutantListModal from './MutantListModal';
import CombatModal from './CombatModal';
import styles from '@/styles/components/centerpanel.module.scss';

// Задержка между переходами сектор→сектор.
const STEP_MS = 500;

// Центр экрана (раздел 1.1): название локации, игровое время, изображение станции
// или карта секторов в окрестностях.
// Клик по изображению станции ведёт в бар, если на станции есть бар.
export default function CenterPanel({ timeLabel, location, mapPosition, avatar, onMove, onExit, onOpenBar, mutants, onMutantEncounter, moving }) {
    const station = STATIONS.find((s) => s.name === location) || null;
    const [failed, setFailed] = useState(false);
    const [pendingRoute, setPendingRoute] = useState(null);
    const [walking, setWalking] = useState(false);
    const walkTimerRef = useRef(null);

    // Модальные окна
    const [showMutantList, setShowMutantList] = useState(false);
    const [combatTarget, setCombatTarget] = useState(null);

    // Очистка таймера перемещения при размонтировании.
    useEffect(() => () => {
        if (walkTimerRef.current) clearInterval(walkTimerRef.current);
    }, []);

    // Проверяем мутантов при перемещении — вычисляем во время рендера
    let mutantEncounter = null;
    if (station && station.type === 'outskirts' && mapPosition) {
        const activeMutants = (mutants ?? []).filter(
            (m) => m.row === mapPosition.row && m.col === mapPosition.col && !m.defeated
        );
        if (activeMutants.length > 0) {
            mutantEncounter = activeMutants;
            if (onMutantEncounter) onMutantEncounter(activeMutants);
        }
    }

    // Окрестности показывают карту секторов вместо картинки станции.
    if (station && station.type === 'outskirts') {
        const pos = mapPosition ?? station.map?.start;
        const sectorLabel = pos ? `Текущий сектор: ${pos.row + 1}:${pos.col + 1}` : 'Текущий сектор: —';
        const transitions = station.map?.transitions ?? [];
        const activeTransition = transitions.find((t) => pos && t.at.row === pos.row && t.at.col === pos.col) ?? null;
        const energyCost = pendingRoute?.length ?? 0;

        // Клик по дальнему сектору: показать/скрыть маршрут (повторный клик по цели снимает).
        const selectRoute = (route) => {
            setPendingRoute((prev) => {
                const prevTarget = prev?.[prev.length - 1];
                const nextTarget = route[route.length - 1];
                return prevTarget && prevTarget.row === nextTarget.row && prevTarget.col === nextTarget.col ? null : route;
            });
        };

        // Пошаговое перемещение: каждый переход сектор→сектор занимает STEP_MS.
        const walk = (route) => {
            if (!route?.length || walking) return;
            setPendingRoute(null);
            setWalking(true);
            let i = 0;
            walkTimerRef.current = setInterval(() => {
                const step = route[i];
                onMove(step.row, step.col);
                i += 1;
                if (i >= route.length) {
                    clearInterval(walkTimerRef.current);
                    walkTimerRef.current = null;
                    setWalking(false);
                }
            }, STEP_MS);
        };

        const move = (row, col) => walk([{ row, col }]);

        const confirm = () => walk(pendingRoute);

        return (
            <section className={styles.center}>
                <div className={styles.head}>
                    <span className={styles.sector}>{sectorLabel}</span>
                    <span className={styles.time}>{timeLabel}</span>
                </div>
                <div className={styles.image} role="region" aria-label={`Карта окрестностей ${location}`}>
                    <SectorMap
                        key={station.id}
                        map={station.map}
                        position={mapPosition}
                        avatar={avatar}
                        mapImage={station.image}
                        pendingRoute={pendingRoute}
                        disabled={walking}
                        onMove={move}
                        onSelectRoute={selectRoute}
                        mutants={mutants}
                        moving={moving}
                    />
                </div>
                <div className={styles.eventPanel}>
                    {pendingRoute?.length > 0 && (
                        <button type="button" className={styles.confirm} onClick={confirm}>
                            Секторов: {pendingRoute.length} · Энергия: {energyCost}
                            <span className={styles.confirmSub}>нажмите, чтобы идти</span>
                        </button>
                    )}
                    {activeTransition && !pendingRoute?.length && (
                        <button type="button" className={styles.stationBtn} onClick={() => onExit(activeTransition.to)}>
                            {activeTransition.label ?? `Перейти: ${activeTransition.to}`}
                        </button>
                    )}
                    {mutantEncounter && mutantEncounter.length > 0 && (
                        <button
                            type="button"
                            className={styles.mutantEvent}
                            onClick={() => setShowMutantList(true)}
                        >
                            ⚠ Мутанты! ({mutantEncounter.length}) — нажмите для взаимодействия
                        </button>
                    )}
                </div>

                {/* Модальное окно списка мутантов */}
                {showMutantList && mutantEncounter && (
                    <MutantListModal
                        mutants={mutantEncounter}
                        onClose={() => setShowMutantList(false)}
                        onAttack={(target) => {
                            setShowMutantList(false);
                            setCombatTarget(target);
                        }}
                    />
                )}

                {/* Модальное окно боя */}
                {combatTarget && (
                    <CombatModal
                        onClose={() => setCombatTarget(null)}
                        target={combatTarget}
                    />
                )}
            </section>
        );
    }

    const showImage = Boolean(station && station.image) && !failed;
    const hasBar = Boolean(station && station.hasBar);

    return (
        <section className={styles.center}>
            <div className={styles.head}>
                <h1 className={styles.location}>{location}</h1>
                <span className={styles.time}>{timeLabel}</span>
            </div>

            <div
                className={`${styles.image} ${hasBar ? styles.clickable : ''}`}
                role="img"
                aria-label={`Изображение станции ${location}`}
                onClick={hasBar ? onOpenBar : undefined}
            >
                {hasBar && (
                    <span
                        className={styles.barBadge}
                        role="img"
                        aria-label="Бар"
                        title="Бар"
                    >
                        🍺
                    </span>
                )}

                {showImage ? (
                    <img
                        src={station.image}
                        alt={`Станция ${location}`}
                        className={styles.imageImg}
                        onError={() => setFailed(true)}
                    />
                ) : (
                    <>
                        <span className={styles.imageLabel}>{location}</span>
                        <span className={styles.hint}>
                            {hasBar ? 'нажмите — открыть бар' : 'изображение станции'}
                        </span>
                    </>
                )}
            </div>
        </section>
    );
}
