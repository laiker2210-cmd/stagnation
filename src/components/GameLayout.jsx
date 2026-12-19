import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { usePlayer } from '@/store/playerStore'
import { STATIONS } from '@/data/stations'
import { stepVitals, applyTick, REGEN_INTERVAL_MS, REGEN_STAMINA, REGEN_HEALTH, HUNGER_PER_TICK, THIRST_PER_TICK } from '@/data/indicators'
import { stub } from '@/utils'
import { STR_BAR } from '@/data/constants'
import TopBar from './TopBar'
import NavPanel from './NavPanel'
import DebugPanel from './DebugPanel'
import HealthModal from './HealthModal'
import Footer from './Footer'
import { GameContext } from '@/context/GameContext'
import styles from '@/styles/components/game.module.scss'

// Каркас игрового экрана (итерация 3c — по эталону LAYOUT.md).
// AshBackground — глобальный фон App-уровня (не здесь).
// TopBar — фиксированная шапка колонки.
// .body — РАБОЧАЯ ОБЛАСТЬ (flex:1, overflow-y:auto), скроллится ТОЛЬКО она.
//   Внутри: <Outlet/> → контент маршрутов, затем Footer (скроллится вместе с контентом).
//   Компенсация: padding-bottom рабочей области ≥ 90px (последняя строка контента/футера
//   при доскролле видна ВЫШЕ нижнего меню высотой 72px).
// BottomPanel — статичный блок колонки, рендерится ТОЛЬКО на станции.
// Чат-слот — статичный блок колонки между .body и меню.
// NavPanel — единственный fixed-слой внизу (bottom:0, z-index:1000), всегда поверх контента.
// DebugPanel — поверх всего (как раньше).
export default function GameLayout() {
    const { state, update } = usePlayer()
    const navigate = useNavigate()
    const [now, setNow] = useState(() => Date.now())
    const [moving, setMoving] = useState(false)
    const [healthOpen, setHealthOpen] = useState(false)

    const timeLabel = useMemo(
        () =>
            new Intl.DateTimeFormat('ru-RU', {
                timeZone: 'Europe/Moscow',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            }).format(now),
        [now],
    )

    const timeRef = useRef(timeLabel)
    useEffect(() => {
        timeRef.current = timeLabel
    }, [timeLabel])

    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(t)
    }, [])

    const mutants = useMemo(() => state.mutants ?? [], [state.mutants])

    useEffect(() => {
        const station = STATIONS.find((s) => s.name === state.location)
        if (station?.type === 'outskirts') {
            if (!state.mutants?.length) {
                update({ mutants: station.map?.mutantSpawns ?? [] })
            }
        } else {
            update({ mutants: [] })
        }
    }, [state.location, state.mutants?.length, update])

    const movePlayer = useCallback(
        (row, col) => {
            setMoving(true)
            setTimeout(() => setMoving(false), 600)
            update((prev) => {
                const before = prev.vitals?.stamina ?? 0
                const vitals = stepVitals(prev.vitals)
                return {
                    mapPosition: { row, col },
                    vitals,
                    log: [{ t: timeRef.current, msg: `Шаг ${row + 1}:${col + 1} — выносливость ${before}→${vitals.stamina}` }, ...(prev.log || [])].slice(0, 200),
                }
            })
        },
        [update],
    )

    const changeLocation = useCallback(
        (loc) => {
            update((prev) => {
                const prevLocation = prev.location
                const next = STATIONS.find((s) => s.name === loc)
                if (next?.type === 'outskirts') {
                    const entry = next.map?.entries?.find((e) => e.from === prevLocation)
                    return { location: loc, mapPosition: entry?.at ?? next.map?.start ?? null }
                }
                return { location: loc, mapPosition: null }
            })
            navigate('/game')
        },
        [update, navigate],
    )

    useEffect(() => {
        const t = setInterval(() => {
            update((prev) => {
                const vitals = applyTick(prev.vitals, prev.appliedStats)
                const msg = `Тик: вын. +${REGEN_STAMINA}, здр. +${REGEN_HEALTH}, голод −${HUNGER_PER_TICK}, жажда −${THIRST_PER_TICK}`
                return {
                    vitals,
                    log: [{ t: timeRef.current, msg }, ...(prev.log || [])].slice(0, 200),
                }
            })
        }, REGEN_INTERVAL_MS)
        return () => clearInterval(t)
    }, [update])

    const gameActions = useMemo(
        () => ({
            movePlayer,
            changeLocation,
            onOpenBar: () => stub(STR_BAR),
            onOpenTrader: () => navigate('/trade'),
            onNavigateStation: changeLocation,
            mutants,
            timeLabel,
            moving,
        }),
        [movePlayer, changeLocation, mutants, timeLabel, moving, navigate],
    )

    return (
        <GameContext.Provider value={gameActions}>
            <div className={styles.game}>
                <TopBar onOpenHealth={() => setHealthOpen((open) => !open)} />
                <main className={styles.body}>
                    <Outlet />
                    {healthOpen && <HealthModal page onClose={() => setHealthOpen(false)} />}
                </main>
                <Footer />
                <div className={styles.spacer72} aria-hidden="true" />
                <NavPanel />
                <DebugPanel />
            </div>
        </GameContext.Provider>
    )
}