import { useNavigate } from 'react-router-dom'
import { usePlayer } from '@/store/playerStore'
import { useGame } from '@/context/GameContext'
import CenterPanel from '@/components/CenterPanel'

// /map — карта/маршрут из CenterPanel. Переиспользует CenterPanel (карта секторов в
// окрестностях рендерится внутри), логика не менялась.
export default function MapPage() {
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
        />
    )
}