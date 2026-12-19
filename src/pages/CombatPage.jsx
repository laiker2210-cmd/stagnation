import { useParams, useNavigate } from 'react-router-dom'
import { usePlayer } from '@/store/playerStore'
import CombatModal from '@/components/CombatModal'

// /combat/:mutantId — тонкая обёртка над CombatModal. Логика боя (кубик rollHit/rollLoot/rollDodge,
// кулдауны, лут, «Сбежать») НЕ переписывалась — клиентский кубик остаётся до этапа (б).
// «Сбежать» внутри CombatModal закрывает бой; здесь onClose → navigate(-1).
export default function CombatPage() {
    const { mutantId } = useParams()
    const { state } = usePlayer()
    const navigate = useNavigate()

    const target = (state.mutants ?? []).find((m) => m.mutantId === mutantId) || null

    return (
        <>
            <CombatModal page target={target} onClose={() => navigate(-1)} />
        </>
    )
}