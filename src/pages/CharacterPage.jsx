import { useNavigate } from 'react-router-dom'
import CharacterModal from '@/components/CharacterModal'

// /character — тонкая обёртка над CharacterModal. Логика покупки статов не менялась.
export default function CharacterPage() {
    const navigate = useNavigate()

    return (
        <CharacterModal page onClose={() => navigate(-1)} onBack={() => navigate(-1)} />
    )
}