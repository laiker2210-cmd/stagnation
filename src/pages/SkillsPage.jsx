import { useNavigate } from 'react-router-dom'
import SkillsModal from '@/components/SkillsModal'

// /skills — тонкая обёртка над SkillsModal. Логика не менялась.
export default function SkillsPage() {
    const navigate = useNavigate()

    return (
        <SkillsModal page onClose={() => navigate(-1)} onBack={() => navigate(-1)} />
    )
}