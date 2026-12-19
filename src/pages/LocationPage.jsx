import { useNavigate } from 'react-router-dom'
import { usePlayer } from '@/store/playerStore'
import { useGame } from '@/context/GameContext'
import CenterPanel from '@/components/CenterPanel'

// /game — экран локации (index игрового дерева §2.2): текущий «экран location» как раньше,
// только теперь это страница внутри <Outlet/> GameLayout, а не стек модалок.
export default function LocationPage() {
    const { state } = usePlayer()
    const game = useGame()
    const navigate = useNavigate()

    return (
        <CenterPanel
            timeLabel={game.timeLabel}
            location={state.location}
            mapPosition={state.mapPosition}
            avatar={state.avatar}
            onMove={game.movePlayer}
            onExit={game.changeLocation}
            onOpenBar={game.onOpenBar}
            mutants={game.mutants}
            onMutantEncounter={() => navigate('/mutants')}
            moving={game.moving}
            onOpenTrader={game.onOpenTrader}
            onNavigateStation={game.onNavigateStation}
        />
    )
}