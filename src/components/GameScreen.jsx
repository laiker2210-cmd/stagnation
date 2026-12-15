import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import TopBar from './TopBar';
import CenterPanel from './CenterPanel';
import BottomPanel from './BottomPanel';
import NavPanel from './NavPanel';
import ProfileModal from './ProfileModal';
import CharacterModal from './CharacterModal';
import SkillsModal from './SkillsModal';
import ClassModal from './ClassModal';
import HealthModal from './HealthModal';
import AvatarModal from './AvatarModal';
import DebugPanel from './DebugPanel';
import BackpackPanel from './BackpackPanel';
import TraderModal from './TraderModal';
import Modal from './Modal';
import { usePlayer } from '@/store/playerStore';
import { STATIONS } from '@/data/stations';
import { stepVitals, applyTick, REGEN_INTERVAL_MS, REGEN_STAMINA, REGEN_HEALTH, HUNGER_PER_TICK, THIRST_PER_TICK } from '@/data/indicators';
import { stub } from '@/utils';
import { STR_BAR, STR_EXIT, STR_PDA_PLACEHOLDER, STR_MENU_PLACEHOLDER } from '@/data/constants';
import styles from '@/styles/components/game.module.scss';

export default function GameScreen() {
    const { state, update } = usePlayer();
    const [now, setNow] = useState(() => Date.now());

    // Вкладки игрового экрана. По умолчанию открыта локация.
    const [screen, setScreen] = useState('location');

    // Индикатор движения (кратковременная пульсация аватара).
    const [moving, setMoving] = useState(false);

    // Стек модальных окон: последний элемент — открытое окно.
    const [modalStack, setModalStack] = useState([]);
    const top = modalStack[modalStack.length - 1] ?? null;

    // Мутанты на карте (текущая локация).
    const mutants = state.mutants ?? [];

    const openModal = (name) => setModalStack((s) => [...s, name]);
    const back = () => setModalStack((s) => s.slice(0, -1));
    const closeAll = () => setModalStack([]);

    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);

    const mskTime = useMemo(() => (
        new Intl.DateTimeFormat('ru-RU', {
            timeZone: 'Europe/Moscow',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
        }).format(now)
    ), [now]);
    const timeLabel = mskTime;

    // Актуальное время для логов (без пересоздания таймеров каждую секунду).
    const timeRef = useRef(timeLabel);
    useEffect(() => { timeRef.current = timeLabel; }, [timeLabel]);

    const openScreen = useCallback((id) => {
        switch (id) {
            case 'location':
                setScreen('location');
                break;
            case 'avatar':
                openModal('profile');
                break;
            case 'pda':
                setScreen('pda');
                break;
            case 'backpack':
                openModal('backpack');
                break;
            case 'menu':
                setScreen('menu');
                break;
            default:
                setScreen(id);
        }
    }, []);

    // Генерируем мутантов при входе в окрестности.
    useEffect(() => {
        const station = STATIONS.find((s) => s.name === state.location);
        if (station?.type === 'outskirts') {
            // Если мутанты ещё не загружены, генерируем новые.
            if (!state.mutants?.length) {
                update({ mutants: station.map?.mutantSpawns ?? [] });
            }
        } else {
            update({ mutants: [] });
        }
    }, [state.location, state.mutants?.length, update]);

    // Атака мутанта — теперь обрабатывается в CenterPanel
    const handleMutantEncounter = useCallback(() => {
        // Можно добавить логику при обнаружении мутантов
    }, []);

    const handleExit = useCallback(() => stub(STR_EXIT), []);

    const navigate = useCallback((loc) => {
        const prevLocation = state.location;
        const next = STATIONS.find((s) => s.name === loc);

        if (next?.type === 'outskirts') {
            const entry = next.map?.entries?.find((e) => e.from === prevLocation);
            update({ location: loc, mapPosition: entry?.at ?? next.map?.start ?? null });
            return;
        }

        update({ location: loc, mapPosition: null });
    }, [state.location, update]);

    const movePlayer = useCallback((row, col) => {
        setMoving(true);
        setTimeout(() => setMoving(false), 600);
        update((prev) => {
            const before = prev.vitals?.stamina ?? 0;
            const vitals = stepVitals(prev.vitals);
            return {
                mapPosition: { row, col },
                vitals,
                log: [{ t: timeRef.current, msg: `Шаг ${row + 1}:${col + 1} — выносливость ${before}→${vitals.stamina}` }, ...(prev.log || [])].slice(0, 200),
            };
        });
    }, [update]);

    // Раз в 2 минуты (только пока игрок в игре): регенерация + голод/жажда.
    useEffect(() => {
        const t = setInterval(() => {
            update((prev) => {
                const vitals = applyTick(prev.vitals, prev.appliedStats);
                const msg = `Тик: вын. +${REGEN_STAMINA}, здр. +${REGEN_HEALTH}, голод −${HUNGER_PER_TICK}, жажда −${THIRST_PER_TICK}`;
                return {
                    vitals,
                    log: [{ t: timeRef.current, msg }, ...(prev.log || [])].slice(0, 200),
                };
            });
        }, REGEN_INTERVAL_MS);
        return () => clearInterval(t);
    }, [update]);

    return (
        <div className={styles.game}>
            <TopBar onOpenHealth={() => openModal('health')} />
            <main className={styles.body}>
                <CenterPanel
                    timeLabel={timeLabel}
                    location={state.location}
                    mapPosition={state.mapPosition}
                    avatar={state.avatar}
                    onMove={movePlayer}
                    onExit={navigate}
                    onOpenBar={() => stub(STR_BAR)}
                    mutants={mutants}
                    onMutantEncounter={handleMutantEncounter}
                    moving={moving}
                />
                {screen === 'location' && (
                    <BottomPanel location={state.location} onNavigate={navigate} onOpenTrader={() => openModal('trader')} />
                )}
                {screen === 'pda' && (
                    <section className={styles.placeholder}>
                        <h2>PDA</h2>
                        <p>{STR_PDA_PLACEHOLDER}</p>
                    </section>
                )}
                {screen === 'menu' && (
                    <section className={styles.placeholder}>
                        <h2>Меню</h2>
                        <p>{STR_MENU_PLACEHOLDER}</p>
                    </section>
                )}
            </main>
            <NavPanel onOpenScreen={openScreen} activeScreen={screen} />
            <DebugPanel />

            {top === 'profile' && (
                <ProfileModal
                    onClose={closeAll}
                    onBack={modalStack.length > 1 ? back : undefined}
                    onOpenCharacter={() => openModal('character')}
                    onOpenSkills={() => openModal('skills')}
                    onOpenClass={() => openModal('class')}
                    onOpenAvatar={() => openModal('avatar')}
                    onExit={handleExit}
                />
            )}
            {top === 'character' && <CharacterModal onClose={closeAll} onBack={back} />}
            {top === 'skills' && <SkillsModal onClose={closeAll} onBack={back} />}
            {top === 'class' && <ClassModal onClose={closeAll} onBack={back} />}
            {top === 'avatar' && <AvatarModal onClose={closeAll} onBack={back} />}
            {top === 'health' && <HealthModal onClose={closeAll} />}
            {top === 'backpack' && (
                <Modal onClose={closeAll} onBack={modalStack.length > 1 ? back : undefined} contentClassName="modal-standard">
                    <BackpackPanel />
                </Modal>
            )}
            {top === 'trader' && <TraderModal onClose={closeAll} onBack={back} />}
        </div>
    );
}
