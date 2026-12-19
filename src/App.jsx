import { useMemo } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import AshBackground from '@/components/AshBackground'
import RequireAuth from '@/components/RequireAuth'
import GuestOnly from '@/components/GuestOnly'
import GameLayout from '@/components/GameLayout'
import { PlayerProvider } from '@/store/playerStore'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import LocationPage from '@/pages/LocationPage'
import MapPage from '@/pages/MapPage'
import ProfilePage from '@/pages/ProfilePage'
import AvatarPage from '@/pages/AvatarPage'
import CharacterPage from '@/pages/CharacterPage'
import SkillsPage from '@/pages/SkillsPage'
import ClassPage from '@/pages/ClassPage'
import HealthPage from '@/pages/HealthPage'
import BackpackPage from '@/pages/BackpackPage'
import TradePage from '@/pages/TradePage'
import CombatPage from '@/pages/CombatPage'
import MutantListPage from '@/pages/MutantListPage'
import PdaPage from '@/pages/PdaPage'
import MenuPage from '@/pages/MenuPage'
import StationPage from '@/pages/StationPage'
import DebugPage from '@/pages/DebugPage'

// Роутер (§2.1). inGame удалён: «в игре» = URL равен игровому маршруту §2.2.
// 19f: страница входа = LoginPage (роут "/"); блоки входа (Quote/Title/LoginFrame/Footer/вкладки→MainModal) живут в LoginPage (публичный экран,
// итерация 2) — на игровых маршрутах их нет. PlayerProvider ОДИН — на уровне игровых
// маршрутов (оборачивает GameLayout); сам GameLayout НЕ создаёт вложенный провайдер
// (итерация 2, P0: двойной провайдер ломал ререндер — update() мутировал внешний стейт,
// а страницы подписывались на внутренний, UI застывал до F5).
const GAME_PATHS = [
    '/game', '/map', '/profile', '/character', '/skills', '/class', '/health', '/backpack',
    '/trade', '/combat', '/mutants', '/pda', '/menu', '/station', '/debug',
]

export default function App() {
    const location = useLocation()
    const inGame = GAME_PATHS.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`))

    const debugElement = useMemo(
        () => (import.meta.env.PROD ? <Navigate to="/game" replace /> : <DebugPage />),
        [],
    )

    const gameShell = useMemo(
        () => (
            <RequireAuth>
                <PlayerProvider>
                    <GameLayout />
                </PlayerProvider>
            </RequireAuth>
        ),
        [],
    )

    return (
        <>
            <AshBackground />
            {inGame ? (
                <Routes>
                    <Route element={gameShell}>
                        <Route path="/game" element={<LocationPage />} />
                        <Route path="/map" element={<MapPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/profile/avatar" element={<AvatarPage />} />
                        <Route path="/character" element={<CharacterPage />} />
                        <Route path="/skills" element={<SkillsPage />} />
                        <Route path="/class" element={<ClassPage />} />
                        <Route path="/health" element={<HealthPage />} />
                        <Route path="/backpack" element={<BackpackPage />} />
                        <Route path="/trade" element={<TradePage />} />
                        <Route path="/combat/:mutantId" element={<CombatPage />} />
                        <Route path="/mutants" element={<MutantListPage />} />
                        <Route path="/pda" element={<PdaPage />} />
                        <Route path="/menu" element={<MenuPage />} />
                        <Route path="/station" element={<StationPage />} />
                        <Route path="/debug" element={debugElement} />
                    </Route>
                </Routes>
            ) : (
                <Routes>
                    <Route path="/" element={<GuestOnly><LoginPage /></GuestOnly>} />
                    <Route path="/login" element={<Navigate to="/" replace />} />
                    <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
                </Routes>
            )}
        </>
    )
}