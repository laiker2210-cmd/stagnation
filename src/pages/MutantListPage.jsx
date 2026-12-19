import { useNavigate } from 'react-router-dom'
import { usePlayer } from '@/store/playerStore'
import MutantListModal from '@/components/MutantListModal'

// /mutants — тонкая обёртка над MutantListModal. «Напасть» → navigate(`/combat/${mutantId}`)
// (стало маршрутом, а не локальной модалкой §2.2). Список — мутанты текущего сектора.
export default function MutantListPage() {
    const { state } = usePlayer()
    const navigate = useNavigate()

    const currentCell = state.mapPosition
    const mutants = (state.mutants ?? []).filter(
        (m) => currentCell && m.row === currentCell.row && m.col === currentCell.col && !m.defeated,
    )

    return (
        <MutantListModal
            page
            mutants={mutants.length ? mutants : (state.mutants ?? [])}
            onClose={() => navigate(-1)}
            onAttack={(target) => navigate(`/combat/${target.mutantId}`)}
        />
    )
}