import { useEffect, useRef, useState } from 'react';
import { STATIONS } from '@/data/stations';
import { STATION_POINTS } from '@/data/pda';
import { STR_OUTSKIRTS_PREFIX } from '@/data/constants';
import { stub } from '@/utils';
import SectorMap from './SectorMap'
import ChatPanel from './ChatPanel';
import { FactionTradersIcon, FactionHqIcon, GroupHqIcon, OutskirtsIcon, TunnelIcon } from './icons/NavIcons';
import styles from '@/styles/components/centerpanel.module.scss';

// Задержка между переходами сектор→сектор.
const STEP_MS = 500;

// Центр экрана (раздел 1.1): название локации, игровое время, изображение станции
// или карта секторов в окрестностях.
// Клик по изображению станции ведёт в бар, если на станции есть бар.
export default function CenterPanel({ timeLabel, location, mapPosition, avatar, onMove, onExit, onOpenBar, mutants, onMutantEncounter, moving, onOpenTrader, onNavigateStation }) {
    const station = STATIONS.find((s) => s.name === location) || null
const chatVisible = Boolean(station && ['station', 'outskirts', 'tunnel'].includes(station.type))
    const [failed, setFailed] = useState(false);
    const [pendingRoute, setPendingRoute] = useState(null);
    const [walking, setWalking] = useState(false);
    const walkTimerRef = useRef(null);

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
                <div className={`${styles.head}`}>
                    <span className={styles.sector}>{sectorLabel}</span>
                    <span className={styles.time}>{timeLabel}</span>
                </div>
                <div className={`${styles.image}`} role="region" aria-label={`Карта окрестностей ${location}`}>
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
                <div className={`${styles.eventPanel}`}>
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
                            onClick={() => onMutantEncounter(mutantEncounter)}
                        >
                            ⚠ Мутанты! ({mutantEncounter.length}) — нажмите для взаимодействия
                        </button>
                    )}
                </div>
                {chatVisible && <ChatPanel />}
            </section>
        );
    }

    const showImage = Boolean(station && station.image) && !failed;
    const hasBar = Boolean(station && station.hasBar);

    return (
        <section className={styles.center}>
            <div className={`${styles.head}`}>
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
            <div className={`${styles.stationActions}`}>
                <div className={styles.specials}>
                    <button type="button" className={styles.special} onClick={onOpenTrader}>
                        {STATION_POINTS[0].label}
                    </button>
                    <button type="button" className={styles.special} onClick={() => stub(STATION_POINTS[1].label)}>
                        {STATION_POINTS[1].label}
                    </button>
                    <button type="button" className={styles.special} onClick={() => stub(STATION_POINTS[2].label)}>
                        {STATION_POINTS[2].label}
                    </button>
                </div>
                <div className={styles.points}>
                    {STATION_POINTS.slice(3).map((p) => (
                        <button
                            key={p.id}
                            type="button"
                            className={styles.pointIcon}
                            title={p.label}
                            onClick={() => {
                                if (p.id === 'outskirts') {
                                    onNavigateStation(STR_OUTSKIRTS_PREFIX + ' ' + station.name);
                                    return;
                                }
                                if (p.id === 'tunnel') {
                                    stub(p.label);
                                    return;
                                }
                                stub(p.label);
                            }}
                        >
                            {p.id === 'faction-traders' && <FactionTradersIcon className={styles.pointSvg} />}
                            {p.id === 'faction-hq' && <FactionHqIcon className={styles.pointSvg} />}
                            {p.id === 'group-hq' && <GroupHqIcon className={styles.pointSvg} />}
                            {p.id === 'outskirts' && <OutskirtsIcon className={styles.pointSvg} />}
                            {p.id === 'tunnel' && <TunnelIcon className={styles.pointSvg} />}
                        </button>
                    ))}
                </div>
            </div>
            {chatVisible && <ChatPanel />}
        </section>
    );
}
